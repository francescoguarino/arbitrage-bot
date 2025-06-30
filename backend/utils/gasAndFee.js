const fs = require('fs');
const path = require('path');
const { ethers } = require('ethers');

const configPath = path.join(__dirname, '../config/arbitrageConfig.json');
const config = JSON.parse(fs.readFileSync(configPath));

function getEstimatedGasCostETH() {
  const gasUsed = config.gasUsed || 300000;
  const gasPriceGwei = config.gasPriceGwei || 30;
  const gasPrice = ethers.utils.parseUnits(gasPriceGwei.toString(), 'gwei'); // in wei
  const gasCostWei = gasPrice.mul(gasUsed);
  return parseFloat(ethers.utils.formatEther(gasCostWei)); // in ETH
}

function getEstimatedGasCostUSD() {
  const ethUsdPrice = config.ethUsdPrice || 3500;
  return getEstimatedGasCostETH() * ethUsdPrice;
}

function getFlashLoanFee(amount) {
  return amount * config.flashLoanFeePct;
}

function getEstimatedGasCostBreakdown(gasPriceGweiOverride) {
  const gasUsed = config.gasUsed || 300000;
  const gasPriceGwei = gasPriceGweiOverride !== undefined ? gasPriceGweiOverride : (config.gasPriceGwei || 30);
  const gasPrice = ethers.utils.parseUnits(gasPriceGwei.toString(), 'gwei'); // in wei
  const gasCostWei = gasPrice.mul(gasUsed);
  const gasCostEth = parseFloat(ethers.utils.formatEther(gasCostWei));
  const ethUsdPrice = config.ethUsdPrice || 3500;
  const gasCostUsd = gasCostEth * ethUsdPrice;
  return { eth: gasCostEth, usd: gasCostUsd };
}

// Funzione asincrona per stimare dinamicamente il gas price
async function getDynamicGasPriceGwei(provider) {
  const gasPrice = await provider.getGasPrice();
  return parseFloat(ethers.utils.formatUnits(gasPrice, 'gwei'));
}

module.exports = { getEstimatedGasCostETH, getEstimatedGasCostUSD, getFlashLoanFee, getEstimatedGasCostBreakdown, getDynamicGasPriceGwei }; 