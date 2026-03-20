require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { ethers } = require('ethers');

const UNISWAP_FACTORY = ethers.utils.getAddress('0x5C69bEe701ef814a2B6a3EDD4B1652CB9cc5aA6f');
const SUSHISWAP_FACTORY = ethers.utils.getAddress('0xc0aee478e3658e2610c5f7a4a2e1777ce9e4f2ac');
const FACTORY_ABI = require('./abis/UniswapV2Factory.json');
const PAIR_ABI = require('./abis/UniswapV2Pair.json');

const tokens = JSON.parse(fs.readFileSync(path.join(__dirname, 'config/tokens.json')));
const pairsPath = path.join(__dirname, 'config/pairs.json');

if (!process.env.RPC_URL) {
  throw new Error('RPC_URL not configured in environment variables. Please set it in .env file.');
}

const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);

const MIN_RESERVE = 1; // 1 unità "umana"
const BATCH_SIZE = 8;

function getPairKey(addrA, addrB) {
  // Ordina per evitare doppioni (A/B e B/A)
  return [addrA.toLowerCase(), addrB.toLowerCase()].sort().join('-');
}

async function getPairAddress(factory, tokenA, tokenB) {
  try {
    return await factory.getPair(tokenA, tokenB);
  } catch (e) {
    console.error(`Errore getPair: ${tokenA} ${tokenB}:`, e.message);
    return null;
  }
}

async function getReserves(pairAddress) {
  if (!pairAddress || pairAddress === ethers.constants.AddressZero) return null;
  const pair = new ethers.Contract(pairAddress, PAIR_ABI, provider);
  try {
    const reserves = await pair.getReserves();
    return reserves;
  } catch (e) {
    console.error(`Errore getReserves: ${pairAddress}:`, e.message);
    return null;
  }
}

(async () => {
  const uniswapFactory = new ethers.Contract(UNISWAP_FACTORY, FACTORY_ABI, provider);
  const sushiswapFactory = new ethers.Contract(SUSHISWAP_FACTORY, FACTORY_ABI, provider);
  const validPairs = [];
  const seenPairs = new Set();
  let checked = 0, found = 0;
  const combos = [];
  for (let i = 0; i < tokens.length; i++) {
    for (let j = 0; j < tokens.length; j++) {
      if (i === j) continue;
      let tokenA = { ...tokens[i], address: ethers.utils.getAddress(tokens[i].address) };
      let tokenB = { ...tokens[j], address: ethers.utils.getAddress(tokens[j].address) };
      const key = getPairKey(tokenA.address, tokenB.address);
      if (seenPairs.has(key)) continue;
      seenPairs.add(key);
      combos.push([tokenA, tokenB]);
    }
  }
  // Batch processing
  for (let k = 0; k < combos.length; k += BATCH_SIZE) {
    const batch = combos.slice(k, k + BATCH_SIZE);
    await Promise.allSettled(batch.map(async ([tokenA, tokenB]) => {
      checked++;
      let uniPair, sushiPair;
      try {
        uniPair = await getPairAddress(uniswapFactory, tokenA.address, tokenB.address);
        sushiPair = await getPairAddress(sushiswapFactory, tokenA.address, tokenB.address);
      } catch (e) {
        console.error(`Errore getPair batch: ${tokenA.symbol}/${tokenB.symbol}:`, e.message);
        return;
      }
      if (!uniPair || !sushiPair || uniPair === ethers.constants.AddressZero || sushiPair === ethers.constants.AddressZero) return;
      let uniRes, sushiRes;
      try {
        uniRes = await getReserves(uniPair);
        sushiRes = await getReserves(sushiPair);
      } catch (e) {
        console.error(`Errore getReserves batch: ${tokenA.symbol}/${tokenB.symbol}:`, e.message);
        return;
      }
      if (!uniRes || !sushiRes) return;
      const uniResA = parseFloat(ethers.utils.formatUnits(uniRes[0], tokenA.decimals));
      const uniResB = parseFloat(ethers.utils.formatUnits(uniRes[1], tokenB.decimals));
      const sushiResA = parseFloat(ethers.utils.formatUnits(sushiRes[0], tokenA.decimals));
      const sushiResB = parseFloat(ethers.utils.formatUnits(sushiRes[1], tokenB.decimals));
      if (
        uniResA < MIN_RESERVE || uniResB < MIN_RESERVE ||
        sushiResA < MIN_RESERVE || sushiResB < MIN_RESERVE
      ) return;
      validPairs.push({
        symbol: `${tokenA.symbol}/${tokenB.symbol}`,
        tokenA: tokenA.address,
        tokenB: tokenB.address,
        decimalsA: tokenA.decimals,
        decimalsB: tokenB.decimals,
        amountIn: tokenA.decimals === 18 ? "1" : "1000"
      });
      found++;
      console.log(`✅ Coppia valida: ${tokenA.symbol}/${tokenB.symbol}`);
    }));
  }
  fs.writeFileSync(pairsPath, JSON.stringify(validPairs, null, 2));
  console.log(`\nTotale coppie controllate: ${checked}`);
  console.log(`Coppie valide trovate: ${found}`);
  console.log(`pairs.json aggiornato!`);
})(); 