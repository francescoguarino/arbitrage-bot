const { ethers } = require('ethers');
const QUOTER_ABI = [
  'function quoteExactInputSingle(address,address,uint24,uint256,uint160) external returns (uint256)'
];
const QUOTER_ADDRESS = '0xb27308f9F90D607463bb33eA1BeBb41C27CE5AB6'; // Uniswap v3 Quoter

// ABI minimale per UniswapV3 Router (solo exactInputSingle)
const ROUTER_ABI = [
  'function exactInputSingle((address tokenIn,address tokenOut,uint24 fee,address recipient,uint256 amountIn,uint256 amountOutMinimum,uint160 sqrtPriceLimitX96)) external payable returns (uint256)'
];
const ROUTER_ADDRESS = '0xe592427a0aece92de3edee1f18e0157c05861564'; // Uniswap V3 Router

// Fee di default: 0.3%
const DEFAULT_FEE = 3000;

class UniswapV3Fetcher {
  constructor(provider) {
    this.provider = provider;
    this.quoter = new ethers.Contract(QUOTER_ADDRESS, QUOTER_ABI, provider);
    this.router = new ethers.Contract(ROUTER_ADDRESS, ROUTER_ABI, provider);
    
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

  // Costruisce la transazione di swap per stima gas
  async buildSwapTx(tokenIn, tokenOut, amountIn, to) {
    // Parametri per exactInputSingle
    const params = {
      tokenIn,
      tokenOut,
      fee: DEFAULT_FEE,
      recipient: to,
      amountIn,
      amountOutMinimum: 0,
      sqrtPriceLimitX96: 0
    };
    // Costruisce la txRequest
    const iface = new ethers.utils.Interface(ROUTER_ABI);
    const data = iface.encodeFunctionData('exactInputSingle', [params]);
    return {
      to: ROUTER_ADDRESS,
      data,
      value: 0
    };
  }
}

async function getQuote(tokenIn, tokenOut, amountIn, provider) {
  const quoter = new ethers.Contract(QUOTER_ADDRESS, QUOTER_ABI, provider);
  try {
    // amountIn deve essere stringa o BigNumber
    const quoted = await quoter.callStatic.quoteExactInputSingle(
      tokenIn,
      tokenOut,
      DEFAULT_FEE,
      amountIn,
      0
    );
    return {
      amountOut: quoted.toString(),
      route: "UniswapV3"
    };
  } catch (e) {
    throw new Error(`[UniswapV3Fetcher] ${e.message}`);
  }
}

module.exports = { getQuote, buildSwapTx: async (...args) => (new UniswapV3Fetcher(args[3])).buildSwapTx(args[0], args[1], args[2], args[4]) }; 