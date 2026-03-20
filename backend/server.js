require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { ethers } = require('ethers');
const ArbitrageV2Service = require('./services/ArbitrageV2Service');
const path = require('path');
const fs = require('fs');

const configPath = path.join(__dirname, './config/arbitrageConfig.json');
const config = JSON.parse(fs.readFileSync(configPath));

if (!process.env.RPC_URL) {
  throw new Error('RPC_URL not configured in environment variables. Please set it in .env file.');
}

const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);
const arbService = new ArbitrageV2Service(provider);

let arbCache = [];

async function updateArbs() {
  try {
    const results = await arbService.getOpportunities();
    arbCache = results;
    console.log(`[${new Date().toLocaleTimeString()}] Opportunità aggiornate. Totale: ${results.length}`);
    for (const opp of results) {
      if (opp.netProfit > 0) {
        console.log(`✅ ${opp.pair} | ${opp.direction} | Profitto netto: ${opp.netProfit}`);
      }
    }
  } catch (e) {
    console.error('Errore updateArbs:', e);
  }
}

setInterval(updateArbs, config.pollingInterval || 7000);
updateArbs();

const app = express();
app.use(cors());
const PORT = 3001;

app.get('/api/arbs', (req, res) => {
  res.json(arbCache);
});

app.listen(PORT, () => {
  console.log(`Server avviato su http://localhost:${PORT}`);
}); 