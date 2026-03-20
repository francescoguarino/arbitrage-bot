require('dotenv').config();
console.log('PriceCollector caricato');

const path = require('path');
const fs = require('fs');
const { ethers } = require('ethers');
const UniswapV3Fetcher = require('../dexFetchers/UniswapV3Fetcher.js');
const SushiswapFetcher = require('../dexFetchers/SushiswapFetcher.js');
const Pair = require('../models/Pair.js');
const Token = require('../models/Token.js');

const dexes = JSON.parse(fs.readFileSync(path.join(__dirname, '../config/dexes.json')));
const pairs = JSON.parse(fs.readFileSync(path.join(__dirname, '../config/pairs.json')));

if (!process.env.RPC_URL) {
  throw new Error('RPC_URL not configured in environment variables. Please set it in .env file.');
}

// Inizializza provider ethers da variabile d'ambiente
const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);

// Inizializza fetcher reali
const uniswapFetcher = new UniswapV3Fetcher(provider);
const sushiswapFetcher = new SushiswapFetcher(provider);

const priceCache = {};

async function getArbForPair(pairConfig) {
  // Crea oggetti Token e Pair
  const tokenA = new Token(pairConfig.tokenA.address, pairConfig.tokenA.decimals, pairConfig.tokenA.symbol);
  const tokenB = new Token(pairConfig.tokenB.address, pairConfig.tokenB.decimals, pairConfig.tokenB.symbol);
  const pair = new Pair(tokenA, tokenB);
  const amount = 1; // 1 token di base
  const fee = pairConfig.fee || 3000; // Default fee Uniswap v3

  // Compra su Uniswap, vendi su Sushiswap
  let uniBuy = null, sushiSell = null;
  try {
    uniBuy = await uniswapFetcher.getPriceBuy(tokenA, tokenB, fee);
  } catch (e) { console.error('Errore Uniswap getPriceBuy:', e.message); }
  try {
    sushiSell = await sushiswapFetcher.getPriceSell(tokenB, tokenA, amount);
  } catch (e) { console.error('Errore Sushiswap getPriceSell:', e.message); }

  let profit = null;
  if (uniBuy !== null && sushiSell !== null) {
    profit = sushiSell - uniBuy;
  }

  return {
    pair: `${tokenA.symbol}/${tokenB.symbol}`,
    buyOn: 'Uniswap',
    sellOn: 'Sushiswap',
    buyPrice: uniBuy,
    sellPrice: sushiSell,
    profit
  };
}

async function updateArbOpportunities() {
  for (const pairConfig of pairs) {
    const arb = await getArbForPair(pairConfig);
    priceCache[`arb_${pairConfig.tokenA.symbol}_${pairConfig.tokenB.symbol}`] = arb;
    console.log(`[ARB] ${arb.pair}: profitto stimato = ${arb.profit}`);
  }
}

setInterval(updateArbOpportunities, 5000);
updateArbOpportunities();

module.exports = {
  getArbs: () => priceCache
}; 