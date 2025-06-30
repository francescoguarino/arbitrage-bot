const { ethers } = require('ethers');

// ABI minimale per il Router Sushiswap (solo funzioni che ci servono)
const ROUTER_ABI = [
  'function getAmountsOut(uint amountIn, address[] calldata path) external view returns (uint[] memory amounts)',
  'function getAmountsIn(uint amountOut, address[] calldata path) external view returns (uint[] memory amounts)'
];
const ROUTER_ADDRESS = '0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F'; // Sushiswap Router v2
const FEE = 0.003; // 0.3% fee tipica Sushiswap v2

class SushiswapFetcher {
  constructor(provider) {
    this.provider = provider;
    this.router = new ethers.Contract(ROUTER_ADDRESS, ROUTER_ABI, provider);
  }

  // Ottieni quanto ricevi vendendo amountIn di tokenIn per tokenOut
  async getPriceSell(tokenIn, tokenOut, amountInHuman) {
    try {
      const amountIn = ethers.utils.parseUnits(amountInHuman.toString(), tokenIn.decimals);
      const path = [tokenIn.address, tokenOut.address];
      const amounts = await this.router.getAmountsOut(amountIn, path);
      const amountOut = amounts[1];
      // Applichiamo la fee
      const amountOutAfterFee = amountOut.mul(ethers.BigNumber.from((1 - FEE) * 1e6)).div(ethers.BigNumber.from(1e6));
      return Number(ethers.utils.formatUnits(amountOutAfterFee, tokenOut.decimals));
    } catch (e) {
      console.error(`[SushiswapFetcher] Errore getPriceSell per ${tokenIn.symbol}/${tokenOut.symbol}:`, e.message);
      return null;
    }
  }

  // Ottieni quanto devi spendere per ricevere amountOut di tokenOut
  async getPriceBuy(tokenIn, tokenOut, amountOutHuman) {
    try {
      const amountOut = ethers.utils.parseUnits(amountOutHuman.toString(), tokenOut.decimals);
      const path = [tokenIn.address, tokenOut.address];
      const amounts = await this.router.getAmountsIn(amountOut, path);
      const amountIn = amounts[0];
      // Applichiamo la fee
      const amountInAfterFee = amountIn.div(ethers.BigNumber.from((1 - FEE) * 1e6)).mul(ethers.BigNumber.from(1e6));
      return Number(ethers.utils.formatUnits(amountInAfterFee, tokenIn.decimals));
    } catch (e) {
      console.error(`[SushiswapFetcher] Errore getPriceBuy per ${tokenIn.symbol}/${tokenOut.symbol}:`, e.message);
      return null;
    }
  }

  // Calcola lo slippage dato un prezzo teorico e uno effettivo
  calculateSlippage(expected, actual) {
    if (!expected || !actual) return null;
    return ((expected - actual) / expected) * 100;
  }
}

async function getQuote(tokenIn, tokenOut, amountIn, provider) {
  const router = new ethers.Contract(ROUTER_ADDRESS, ROUTER_ABI, provider);
  try {
    const path = [tokenIn, tokenOut];
    const amounts = await router.getAmountsOut(amountIn, path);
    const amountOut = amounts[1];
    // Applichiamo la fee (già inclusa in getAmountsOut, ma lasciamo per coerenza)
    return {
      amountOut: amountOut.toString(),
      route: "Sushiswap"
    };
  } catch (e) {
    throw new Error(`[SushiswapFetcher] ${e.message}`);
  }
}

module.exports = { getQuote }; 