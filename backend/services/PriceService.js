class PriceService {
  constructor(fetchers, feeTiers) {
    this.fetchers = fetchers;
    this.feeTiers = feeTiers;
  }

  async getBestPriceSell(pair) {
    for (const fetcher of this.fetchers) {
      for (const fee of this.feeTiers) {
        const price = await fetcher.getPriceSell(pair.tokenIn, pair.tokenOut, fee);
        if (price) {
          return { dex: fetcher.constructor.name, pair: pair.toString(), fee, price };
        }
      }
    }
    return { dex: null, pair: pair.toString(), fee: null, price: null };
  }

  async getBestPriceBuy(pair) {
    for (const fetcher of this.fetchers) {
      for (const fee of this.feeTiers) {
        const price = await fetcher.getPriceBuy(pair.tokenIn, pair.tokenOut, fee);
        if (price) {
          return { dex: fetcher.constructor.name, pair: pair.toString(), fee, price };
        }
      }
    }
    return { dex: null, pair: pair.toString(), fee: null, price: null };
  }
}

module.exports = PriceService; 