const { ethers } = require('ethers');
const pairs = require('../config/pairs.json');
const config = require('../config/arbitrageConfig.json');
const { getBestQuote } = require('./quoteOrchestrator');
const { getEstimatedGasCostBreakdown, getFlashLoanFee, getDynamicGasPriceGwei } = require('../utils/gasAndFee');

// Configura il provider (modifica RPC_URL se serve)
const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);

async function runArbitrageScan() {
  const minProfitETH = config.minProfitETH || 0.01;
  const ETH_USD_PRICE = config.ethUsdPrice || 3400; // prezzo spot ETH/USDT
  const dynamicGasPrice = await getDynamicGasPriceGwei(provider);
  const gasBreakdown = getEstimatedGasCostBreakdown(dynamicGasPrice);

  for (const pair of pairs) {
    try {
      const amountIn = ethers.utils.parseUnits(pair.amountIn, pair.decimalsA);
      const { amountOut, route, allQuotes } = await getBestQuote(pair.tokenA, pair.tokenB, amountIn.toString(), provider);
      // Calcolo profitto lordo (in tokenB)
      const amountOutFloat = parseFloat(ethers.utils.formatUnits(amountOut, pair.decimalsB));
      const amountInFloat = parseFloat(pair.amountIn);
      let grossProfitUSDT = 0;
      if (pair.symbol.endsWith('/USDT')) {
        grossProfitUSDT = amountOutFloat - amountInFloat;
      } else {
        // Qui puoi aggiungere una funzione per ottenere il prezzo del tokenB in USDT
        // Per ora assumiamo che amountOutFloat e amountInFloat siano già in USDT (da migliorare per altre coppie)
        grossProfitUSDT = amountOutFloat - amountInFloat;
      }
      // Calcolo costi (tutto in ETH, poi converto in USDT)
      const flashLoanFee = getFlashLoanFee(amountInFloat);
      const gasCostEth = gasBreakdown.eth;
      const feeTotaleETH = gasCostEth + flashLoanFee;
      const feeTotaleUSDT = feeTotaleETH * ETH_USD_PRICE;
      // Profitto netto in USDT
      // Profiotto netto in ETH 
      const netProfitUSDT = grossProfitUSDT - feeTotaleUSDT;
      if (netProfitUSDT >= (minProfitETH * ETH_USD_PRICE)) {
        console.log(`🔥 Opportunità trovata su ${pair.symbol} via ${route}:`);
        console.log(`  Profitto netto: ${netProfitUSDT.toFixed(6)} USDT (lordo: ${grossProfitUSDT.toFixed(6)} - fee: ${feeTotaleUSDT.toFixed(6)})`);
        console.log(`  amountIn: ${amountInFloat}, amountOut: ${amountOutFloat}`);
        console.log(`  Dettaglio DEX:`, allQuotes);
      }
    } catch (e) {
      console.error(`Errore su coppia ${pair.symbol}:`, e.message);
    }
  }
}

runArbitrageScan(); 