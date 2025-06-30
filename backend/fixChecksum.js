const fs = require('fs');
const path = require('path');
const { ethers } = require('ethers');

const tokensPath = path.join(__dirname, 'config/tokens.json');
let tokens = JSON.parse(fs.readFileSync(tokensPath));

tokens = tokens.map(t => ({
  ...t,
  address: ethers.utils.getAddress(t.address.toLowerCase())
}));

fs.writeFileSync(tokensPath, JSON.stringify(tokens, null, 2));
console.log('tokens.json normalizzato con checksum EIP-55!'); 