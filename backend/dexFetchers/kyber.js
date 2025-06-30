const axios = require("axios");

async function getQuote(tokenIn, tokenOut, amountIn) {
  const url = `https://aggregator-api.kyberswap.com/ethereum/api/v1/routes`;
  const res = await axios.get(url, {
    params: {
      tokenIn,
      tokenOut,
      amountIn,
      saveGas: true
    }
  });
  const bestRoute = res.data.data.routeSummary;
  return {
    amountOut: bestRoute.amountOut,
    route: "KyberSwap"
  };
}

module.exports = { getQuote }; 