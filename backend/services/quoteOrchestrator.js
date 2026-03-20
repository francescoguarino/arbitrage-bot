const { ethers } = require("ethers");
// Importa i fetcher (Uniswap, Sushiswap)
const uniswapFetcher = require("../dexFetchers/UniswapV3Fetcher");
const sushiswapFetcher = require("../dexFetchers/SushiswapFetcher");
const fs = require('fs');
const path = require('path');

// Config per ETH/USD
const configPath = path.join(__dirname, '../config/arbitrageConfig.json');
const config = JSON.parse(fs.readFileSync(configPath));
const ETH_USD_PRICE = config.ethUsdPrice || 3400;

/**
 * Restituisce il prezzo attuale del gas (in wei e gwei)
 * @param {ethers.providers.Provider} provider
 * @returns {Promise<{gasPriceWei: string, gasPriceGwei: string}>}
 */
async function getCurrentGasPrice(provider) {
  const gasPrice = await provider.getGasPrice();
  return {
    gasPriceWei: gasPrice.toString(),
    gasPriceGwei: ethers.utils.formatUnits(gasPrice, "gwei")
  };
}

/**
 * Chiama tutti i DEX disponibili e restituisce il migliore per amountOut
 * @param {string} tokenIn address
 * @param {string} tokenOut address
 * @param {string} amountIn quantità in tokenIn (stringa, es: "1000000")
 * @param {ethers.providers.Provider} provider
 * @param {string} to Indirizzo destinatario per la stima gas (opzionale, default: tokenIn)
 * @returns {Promise<{amountOut: string, route: string, allQuotes: Array}>}
 */
async function getBestQuote(tokenIn, tokenOut, amountIn, provider, to) {
  const results = await Promise.allSettled([
    uniswapFetcher.getQuote(tokenIn, tokenOut, amountIn, provider),
    sushiswapFetcher.getQuote(tokenIn, tokenOut, amountIn, provider)
  ]);
  // Filtro solo i risultati fulfilled
  const quotes = results
    .map((r, i) => ({
      ...r.value,
      dex: ["UniswapV3", "Sushiswap"][i]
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

module.exports = { getBestQuote, getCurrentGasPrice }; 