const { ethers } = require('ethers');
const pairs = require('../config/pairs.json');
const config = require('../config/arbitrageConfig.json');
const { getBestQuote } = require('./quoteOrchestrator');
const { getEstimatedGasCostBreakdown, getFlashLoanFee, getDynamicGasPriceGwei } = require('../utils/gasAndFee');

// Configura il provider (modifica RPC_URL se serve)
const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);

async function runArbitrageScan() {
  const minProfitETH = config.minProfitETH || 0.01;
  const dynamicGasPrice = await getDynamicGasPriceGwei(provider);
  const gasBreakdown = getEstimatedGasCostBreakdown(dynamicGasPrice);

  for (const pair of pairs) {
    try {
      const amountIn = ethers.utils.parseUnits(pair.amountIn, pair.decimalsA);
      const { amountOut, route, allQuotes } = await getBestQuote(pair.tokenA, pair.tokenB, amountIn.toString(), provider);
      // Calcolo profitto lordo (in tokenB)
      const amountOutFloat = parseFloat(ethers.utils.formatUnits(amountOut, pair.decimalsB));
      const amountInFloat = parseFloat(pair.amountIn);
      const grossProfit = amountOutFloat - amountInFloat;
      // Calcolo costi (tutto in ETH)
      const flashLoanFee = getFlashLoanFee(amountInFloat);
      const netProfit = grossProfit - gasBreakdown.eth - flashLoanFee;
      if (netProfit >= minProfitETH) {
        console.log(`🔥 Opportunità trovata su ${pair.symbol} via ${route}:`);
        console.log(`  Profitto netto: ${netProfit.toFixed(6)} ETH (lordo: ${grossProfit.toFixed(6)} - gas: ${gasBreakdown.eth.toFixed(6)} - flashLoanFee: ${flashLoanFee.toFixed(6)})`);
        console.log(`  amountIn: ${amountInFloat}, amountOut: ${amountOutFloat}`);
        console.log(`  Dettaglio DEX:`, allQuotes);
      }
    } catch (e) {
      console.error(`Errore su coppia ${pair.symbol}:`, e.message);
    }
  }
}

runArbitrageScan(); 