const fs = require('fs');
const path = require('path');
const { ethers, BigNumber } = require('ethers');
const { getBestQuote } = require('./quoteOrchestrator');
const { getEstimatedGasCostBreakdown, getFlashLoanFee, getDynamicGasPriceGwei } = require('../utils/gasAndFee');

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
    const minProfitETH = config.minProfitETH || 0.01;
    const dynamicGasPrice = await getDynamicGasPriceGwei(this.provider);
    const gasBreakdown = getEstimatedGasCostBreakdown(dynamicGasPrice);

    for (const pair of pairs) {
      try {
        const amountIn = ethers.utils.parseUnits(pair.amountIn, pair.decimalsA);
        const { allQuotes } = await getBestQuote(pair.tokenA, pair.tokenB, amountIn.toString(), this.provider);
        console.log(`[DEBUG] ${pair.symbol} allQuotes:`, allQuotes);
        // Filtra solo quote valide
        const validQuotes = allQuotes.filter(q => q && q.amountOut && !isNaN(q.amountOut) && parseFloat(q.amountOut) > 0);
        let buyDex = '-', buyPrice = '-', sellDex = '-', sellPrice = '-';
        if (validQuotes.length > 0) {
          let minQ = validQuotes[0], maxQ = validQuotes[0];
          for (const q of validQuotes) {
            if (parseFloat(q.amountOut) > parseFloat(maxQ.amountOut)) maxQ = q;
            if (parseFloat(q.amountOut) < parseFloat(minQ.amountOut)) minQ = q;
          }
          buyPrice = ethers.utils.formatUnits(minQ.amountOut, pair.decimalsB);
          sellPrice = ethers.utils.formatUnits(maxQ.amountOut, pair.decimalsB);
          buyDex = minQ.dex || minQ.route;
          sellDex = maxQ.dex || maxQ.route;
        }
        // Profitto lordo
        const grossProfit = (sellPrice !== '-' && buyPrice !== '-') ? (parseFloat(sellPrice) - parseFloat(buyPrice)) : 0;
        // Costi
        const flashLoanFee = getFlashLoanFee(parseFloat(pair.amountIn));
        const netProfit = grossProfit - gasBreakdown.eth - flashLoanFee;
        results.push({
          pair: pair.symbol,
          tokenA: pair.tokenA,
          tokenB: pair.tokenB,
          decimalsA: pair.decimalsA,
          decimalsB: pair.decimalsB,
          buyDex,
          buyPrice,
          sellDex,
          sellPrice,
          grossProfit,
          gasCostEth: gasBreakdown.eth,
          gasCostUsd: gasBreakdown.usd,
          flashLoanFee,
          netProfit,
          allQuotes,
          isProfitable: netProfit >= minProfitETH,
          timestamp: now
        });
      } catch (e) {
        results.push({
          pair: pair.symbol,
          tokenA: pair.tokenA,
          tokenB: pair.tokenB,
          decimalsA: pair.decimalsA,
          decimalsB: pair.decimalsB,
          error: e.message,
          isProfitable: false,
          timestamp: now
        });
      }
    }
    // Ordina per profitto netto decrescente
    return results.sort((a, b) => b.netProfit - a.netProfit || 0);
  }
}

module.exports = ArbitrageV2Service; 