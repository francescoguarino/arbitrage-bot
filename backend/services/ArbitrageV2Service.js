const fs = require('fs');
const path = require('path');
const { ethers, BigNumber } = require('ethers');
const { getBestQuote } = require('./quoteOrchestrator');
const { getEstimatedGasCostBreakdown, getFlashLoanFee, getDynamicGasPriceGwei } = require('../utils/gasAndFee');
const { salvaOpportunita } = require('../db');

const UNISWAP_FACTORY = ethers.utils.getAddress('0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f');
const SUSHISWAP_FACTORY = ethers.utils.getAddress('0xc0aee478e3658e2610c5f7a4a2e1777ce9e4f2ac');

const FACTORY_ABI = require('../abis/UniswapV2Factory.json');
const PAIR_ABI = require('../abis/UniswapV2Pair.json');

const pairsPath = path.join(__dirname, '../config/pairs.json');
const pairs = JSON.parse(fs.readFileSync(pairsPath));

const configPath = path.join(__dirname, '../config/arbitrageConfig.json');
const config = JSON.parse(fs.readFileSync(configPath));

// Parametro: prezzo ETH/USD per normalizzazione costi (puoi aggiornarlo dinamicamente in futuro)
const ETH_USD_PRICE = config.ethUsdPrice || 3400; // esempio: 1 ETH = 3400 USD
const PROFIT_PERCENT_THRESHOLD = config.profitPercentThreshold || 0.1; // 0.1%
const MIN_PROFIT_ETH = config.minProfitETH || 0.01;

class ArbitrageV2Service {
  constructor(provider) {
    this.provider = provider;
    this.uniswapFactory = new ethers.Contract(UNISWAP_FACTORY, FACTORY_ABI, provider);
    this.sushiswapFactory = new ethers.Contract(SUSHISWAP_FACTORY, FACTORY_ABI, provider);
  }

  async getPairAddress(factory, tokenA, tokenB) {
    return await factory.getPair(tokenA, tokenB);
  }

  async getReserves(pairAddress) {
    if (!pairAddress || pairAddress === ethers.constants.AddressZero) return null;
    const pair = new ethers.Contract(pairAddress, PAIR_ABI, this.provider);
    const reserves = await pair.getReserves();
    return reserves;
  }

  // Funzione di normalizzazione costi nella valuta della coppia
  normalizeCost(type, symbol, tokenA, tokenB) {
    // Se la coppia è DAI/* o USDC/*, uso USD
    if (
      symbol.startsWith('DAI/') || symbol.startsWith('USDC/') ||
      tokenA.toLowerCase() === '0x6b175474e89094c44da98b954eedeac495271d0f' || // DAI
      tokenA.toLowerCase() === '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48' || // USDC
      tokenA.toLowerCase() === '0x0000000000000000000000000000000000000000' || // WETH
      tokenB.toLowerCase() === '0x0000000000000000000000000000000000000000'
    ) {
      return type === 'gas' ? require('../utils/gasAndFee').getEstimatedGasCostUSD() : undefined;
    }
    // Se la coppia è */WETH, uso ETH
    if (
      symbol.endsWith('/WETH') || tokenB.toLowerCase() === '0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2'
    ) {
      return type === 'gas' ? require('../utils/gasAndFee').getEstimatedGasCostETH() : undefined;
    }
    // Default: USD
    return type === 'gas' ? require('../utils/gasAndFee').getEstimatedGasCostUSD() : undefined;
  }

  async getOpportunities() {
    const results = [];
    const now = new Date().toISOString();
    const minProfitETH = config.minProfitETH || 0.001;
    const dynamicGasPrice = await getDynamicGasPriceGwei(this.provider);
    const gasBreakdown = getEstimatedGasCostBreakdown(dynamicGasPrice);

    function formatNumber(num, decimals = 8) {
      if (isNaN(num) || !isFinite(num)) return '-';
      return parseFloat(num).toFixed(decimals);
    }

    for (const pair of pairs) {
      try {
        // Calcolo per 1 intero di tokenA (es: 1 ETH)
        const amountInA = ethers.utils.parseUnits('1', pair.decimalsA);
        // Calcolo per 1 intero di tokenB (es: 1 USDT)
        const amountInB = ethers.utils.parseUnits('1', pair.decimalsB);
        // Ottieni quotazioni per entrambe le direzioni da tutti i DEX
        const quotesAB = await Promise.all([
          require('./quoteOrchestrator').getBestQuote(pair.tokenA, pair.tokenB, amountInA.toString(), this.provider),
          require('./quoteOrchestrator').getBestQuote(pair.tokenB, pair.tokenA, amountInB.toString(), this.provider)
        ]);
        // quotesAB[0].allQuotes: tokenA -> tokenB (vendo 1 tokenA, ricevo X tokenB)
        // quotesAB[1].allQuotes: tokenB -> tokenA (vendo 1 tokenB, ricevo X tokenA)
        const allQuotesAB = quotesAB[0].allQuotes;
        const allQuotesBA = quotesAB[1].allQuotes;
        for (const buyQ of allQuotesBA) { // Compro tokenA usando tokenB (quindi vendo 1 tokenB)
          for (const sellQ of allQuotesAB) { // Vendo 1 tokenA per tokenB
            if (!buyQ || !sellQ) continue;
            // Prezzo acquisto: quanto tokenB serve per ottenere 1 tokenA (inverso di quanto tokenA ottengo vendendo 1 tokenB)
            const buyPrice = 1 / parseFloat(ethers.utils.formatUnits(buyQ.amountOut, pair.decimalsA));
            // Prezzo vendita: quanto tokenB ottengo vendendo 1 tokenA
            const sellPrice = parseFloat(ethers.utils.formatUnits(sellQ.amountOut, pair.decimalsB));
            // Scarta valori assurdi o incoerenti
            if (buyPrice <= 0 || sellPrice <= 0 || !isFinite(buyPrice) || !isFinite(sellPrice)) continue;
            // Profitto lordo: differenza tra prezzo di vendita e prezzo di acquisto (per 1 tokenA)
            const grossProfit = sellPrice - buyPrice;
            const flashLoanFee = getFlashLoanFee(1); // sempre per 1 tokenA
            const netProfit = grossProfit - gasBreakdown.eth - flashLoanFee;
            const opp = {
              pair: pair.symbol,
              tokenA: pair.tokenA,
              tokenB: pair.tokenB,
              decimalsA: pair.decimalsA,
              decimalsB: pair.decimalsB,
              buyDex: buyQ.dex || buyQ.route,
              buyPrice: parseFloat(formatNumber(buyPrice)),
              sellDex: sellQ.dex || sellQ.route,
              sellPrice: parseFloat(formatNumber(sellPrice)),
              grossProfit: parseFloat(formatNumber(grossProfit)),
              gasCostEth: parseFloat(formatNumber(gasBreakdown.eth, 6)),
              gasCostUsd: parseFloat(formatNumber(gasBreakdown.usd, 2)),
              flashLoanFee: parseFloat(formatNumber(flashLoanFee, 6)),
              netProfit: parseFloat(formatNumber(netProfit)),
              isProfitable: netProfit >= minProfitETH,
              timestamp: now
            };
            results.push(opp);
            salvaOpportunita(opp);
          }
        }
      } catch (e) {
        const opp = {
          pair: pair.symbol,
          tokenA: pair.tokenA,
          tokenB: pair.tokenB,
          decimalsA: pair.decimalsA,
          decimalsB: pair.decimalsB,
          error: e.message,
          isProfitable: false,
          timestamp: now
        };
        results.push(opp);
        salvaOpportunita(opp);
      }
    }
    // Filtro attivabile/disattivabile da config
    const showOnlyProfitable = config.showOnlyProfitable || false;
    const minNetProfit = config.minNetProfit !== undefined ? config.minNetProfit : 0.0001;
    let filteredResults = results;
    if (showOnlyProfitable) {
      filteredResults = results.filter(r => r.netProfit !== undefined && r.netProfit > minNetProfit && r.isProfitable);
    }
    // Ordina per profitto netto decrescente
    return filteredResults.sort((a, b) => b.netProfit - a.netProfit || 0);
  }
}

module.exports = ArbitrageV2Service; 