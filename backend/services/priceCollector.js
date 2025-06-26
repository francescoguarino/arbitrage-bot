console.log('PriceCollector caricato');

const path = require('path');
const fs = require('fs');
const UniswapV3Fetcher = require('../dexFetchers/UniswapV3Fetcher.js');

const dexes = JSON.parse(fs.readFileSync(path.join(__dirname, '../config/dexes.json')));
const pairs = JSON.parse(fs.readFileSync(path.join(__dirname, '../config/pairs.json')));

const fetchers = {
  uniswapV3: UniswapV3Fetcher,
};

const priceCache = {};

async function fetchPriceFromDex(dex, pair) {
  const fetcher = fetchers[dex.fetcher];
  if (fetcher) {
    try {
      return await fetcher(pair);
    } catch (e) {
      return null;
    }
  }
  return null;
}

async function updatePrices() {
  console.log('updatePrices chiamato');
  for (const dex of dexes) {
    for (const pair of pairs) {
      const key = `${dex.name}_${pair.tokenA}_${pair.tokenB}`;
      try {
        const price = await fetchPriceFromDex(dex, pair);
        priceCache[key] = {
          dex: dex.name,
          tokenA: pair.tokenA,
          tokenB: pair.tokenB,
          price,
          updatedAt: new Date().toISOString()
        };
        console.log(`[${dex.name}] ${pair.tokenA}/${pair.tokenB} price:`, price);
      } catch (e) {
        console.error(`[${dex.name}] Errore fetch:`, e);
      }
    }
  }
}

setInterval(updatePrices, 5000);
updatePrices();

module.exports = {
  fetchers,
  getPrices: () => priceCache
}; 