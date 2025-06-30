const { ethers } = require("ethers");
// Importa i fetcher (Uniswap, Sushiswap, KyberSwap)
const uniswapFetcher = require("../dexFetchers/UniswapV3Fetcher");
const sushiswapFetcher = require("../dexFetchers/SushiswapFetcher");
const kyberFetcher = require("../dexFetchers/kyber");

/**
 * Chiama tutti i DEX disponibili e restituisce il migliore per amountOut
 * @param {string} tokenIn address
 * @param {string} tokenOut address
 * @param {string} amountIn quantità in tokenIn (stringa, es: "1000000")
 * @param {ethers.providers.Provider} provider
 * @returns {Promise<{amountOut: string, route: string, allQuotes: Array}>}
 */
async function getBestQuote(tokenIn, tokenOut, amountIn, provider) {
  const results = await Promise.allSettled([
    uniswapFetcher.getQuote(tokenIn, tokenOut, amountIn, provider),
    sushiswapFetcher.getQuote(tokenIn, tokenOut, amountIn, provider),
    kyberFetcher.getQuote(tokenIn, tokenOut, amountIn)
  ]);
  // Filtro solo i risultati fulfilled
  const quotes = results
    .map((r, i) => ({
      ...r.value,
      dex: ["UniswapV3", "Sushiswap", "KyberSwap"][i]
    }))
    .filter(q => q && q.amountOut && !isNaN(q.amountOut));
  if (quotes.length === 0) throw new Error("Nessun DEX ha restituito un prezzo valido");
  // Trova il migliore (max amountOut)
  const best = quotes.reduce((a, b) => (BigInt(b.amountOut) > BigInt(a.amountOut) ? b : a));
  return {
    amountOut: best.amountOut,
    route: best.route || best.dex,
    allQuotes: quotes
  };
}

module.exports = { getBestQuote }; 