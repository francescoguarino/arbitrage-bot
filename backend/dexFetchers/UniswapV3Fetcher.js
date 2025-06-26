const { ethers } = require('ethers');
const QUOTER_ABI = [
  'function quoteExactInputSingle(address,address,uint24,uint256,uint160) external returns (uint256)'
];
const QUOTER_ADDRESS = '0xb27308f9F90D607463bb33eA1BeBb41C27CE5AB6'; // Uniswap v3 Quoter

class UniswapV3Fetcher {
  constructor(provider) {
    this.provider = provider;
    this.quoter = new ethers.Contract(QUOTER_ADDRESS, QUOTER_ABI, provider);
  }

  async getPriceSell(tokenIn, tokenOut, fee) {
    try {
      const amountIn = ethers.utils.parseUnits('1', tokenIn.decimals);
      const quoted = await this.quoter.callStatic.quoteExactInputSingle(
        tokenIn.address,
        tokenOut.address,
        fee,
        amountIn,
        0
      );
      return Number(ethers.utils.formatUnits(quoted, tokenOut.decimals));
    } catch (e) {
      console.error(`[UniswapV3Fetcher] Errore per ${tokenIn.symbol}/${tokenOut.symbol} fee ${fee}:`, e.message);
      return null;
    }
  }

  async getPriceBuy(tokenIn, tokenOut, fee) {
    // Per semplicità, usiamo lo stesso metodo di getPriceSell (approssimazione)
    return this.getPriceSell(tokenIn, tokenOut, fee);
  }
}

module.exports = UniswapV3Fetcher; 