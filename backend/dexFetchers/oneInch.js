const axios = require("axios");

/**
 * Ottiene una quotazione da 1inch (API pubblica)
 * @param {string} tokenIn - Indirizzo token di input
 * @param {string} tokenOut - Indirizzo token di output
 * @param {string} amountIn - Quantità di tokenIn (in wei)
 * @returns {Promise<{amountOut: string, route: string}|null>}
 */
async function getQuote(tokenIn, tokenOut, amountIn) {
  const url = `https://api.1inch.io/v5.0/1/quote`;
  try {
    const res = await axios.get(url, {
      params: {
        fromTokenAddress: tokenIn,
        toTokenAddress: tokenOut,
        amount: amountIn
      }
    });
    const amountOut = res.data?.toTokenAmount;
    if (!amountOut) throw new Error("No valid quote from 1inch API");
    return {
      amountOut,
      route: "1inchAPI"
    };
  } catch (e) {
    console.error(`[1inchFetcher] Errore API: ${e.message}`);
    return null;
  }
}

module.exports = { getQuote }; 