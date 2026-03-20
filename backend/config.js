require('dotenv').config();

module.exports = {
  RPC_URL: process.env.RPC_URL || 'https://mainnet.infura.io/v3/', // Ingresa tu chiave Infura in .env
  FEE_TIERS: [parseInt(process.env.FEE_TIERS) || 3000],
  POLLING_INTERVAL: parseInt(process.env.POLLING_INTERVAL) || 7000,
  GAS_USED: parseInt(process.env.GAS_USED) || 300000,
  GAS_PRICE_GWEI: parseInt(process.env.GAS_PRICE_GWEI) || 30,
  ETH_USD_PRICE: parseFloat(process.env.ETH_USD_PRICE) || 3500,
  FLASH_LOAN_FEE_PCT: parseFloat(process.env.FLASH_LOAN_FEE_PCT) || 0.0009,
  MIN_PROFIT_ETH: parseFloat(process.env.MIN_PROFIT_ETH) || 0.001,
}; 