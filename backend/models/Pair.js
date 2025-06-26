class Pair {
  constructor(tokenIn, tokenOut) {
    this.tokenIn = tokenIn;
    this.tokenOut = tokenOut;
  }

  toString() {
    return `${this.tokenIn.symbol}/${this.tokenOut.symbol}`;
  }
}

module.exports = Pair; 