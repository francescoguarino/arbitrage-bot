const { BigNumber } = require("ethers");

function getAmountOut(amountIn, reserveIn, reserveOut) {
  const amountInWithFee = BigNumber.from(amountIn).mul(997);
  const numerator = amountInWithFee.mul(BigNumber.from(reserveOut));
  const denominator = BigNumber.from(reserveIn).mul(1000).add(amountInWithFee);
  return numerator.div(denominator);
}

function getAmountIn(amountOut, reserveIn, reserveOut) {
  const numerator = BigNumber.from(reserveIn).mul(amountOut).mul(1000);
  const denominator = BigNumber.from(reserveOut).sub(amountOut).mul(997);
  return numerator.div(denominator).add(1);
}

module.exports = { getAmountOut, getAmountIn }; 