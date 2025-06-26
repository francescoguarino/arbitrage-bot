const express = require('express');
const cors = require('cors');
const { ethers } = require('ethers');
const config = require('./config.js');
const Token = require('./models/Token.js');
const Pair = require('./models/Pair.js');
const UniswapV3Fetcher = require('./dexFetchers/UniswapV3Fetcher.js');
const PriceService = require('./services/PriceService.js');

// Definizione costante dei token
const TOKENS = {
  USDT: new Token('0xdAC17F958D2ee523a2206206994597C13D831ec7', 6, 'USDT'),
  USDC: new Token('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', 6, 'USDC'),
  DAI:  new Token('0x6B175474E89094C44Da98b954EedeAC495271d0F', 18, 'DAI'),
  WBTC: new Token('0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599', 8, 'WBTC'),
  WETH: new Token('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', 18, 'WETH'),
};

// Definizione costante delle coppie da analizzare
const PAIRS = [
  new Pair(TOKENS.WETH, TOKENS.USDC),
  new Pair(TOKENS.WBTC, TOKENS.USDC),
  new Pair(TOKENS.WBTC, TOKENS.WETH),
  new Pair(TOKENS.WETH, TOKENS.USDT),
  new Pair(TOKENS.DAI, TOKENS.USDC),
];

const provider = new ethers.providers.JsonRpcProvider(config.RPC_URL);
const fetchers = [new UniswapV3Fetcher(provider)];
const priceService = new PriceService(fetchers, config.FEE_TIERS);

let priceCache = [];

async function updatePrices() {
  const results = [];
  for (const pair of PAIRS) {
    const priceInfo = await priceService.getBestPriceSell(pair);
    results.push(priceInfo);
  }
  priceCache = results;
  console.log('Prezzi aggiornati:', new Date().toLocaleTimeString());
}

// Aggiorna i prezzi ogni 12 secondi
updatePrices();
setInterval(updatePrices, 12000);

const app = express();
app.use(cors());
const PORT = 3001;

app.get('/api/prices', (req, res) => {
  res.json(priceCache);
});

app.listen(PORT, () => {
  console.log(`Server avviato su http://localhost:${PORT}`);
}); 