const Database = require('better-sqlite3');
const db = new Database('arb_data.db');

// Crea la tabella se non esiste
// I tipi sono scelti per compatibilità e semplicità
const createTable = `
CREATE TABLE IF NOT EXISTS opportunities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pair TEXT,
  tokenA TEXT,
  tokenB TEXT,
  decimalsA INTEGER,
  decimalsB INTEGER,
  buyDex TEXT,
  buyPrice REAL,
  sellDex TEXT,
  sellPrice REAL,
  grossProfit REAL,
  gasCostEth REAL,
  gasCostUsd REAL,
  flashLoanFee REAL,
  netProfit REAL,
  isProfitable INTEGER,
  timestamp TEXT,
  error TEXT
);
`;
db.prepare(createTable).run();

function salvaOpportunita(opp) {
  // Salva solo se netProfit > 0 (come la stampa a console)
  if (!opp.netProfit || opp.netProfit <= 0) return;
  db.prepare(`
    INSERT INTO opportunities (
      pair, tokenA, tokenB, decimalsA, decimalsB, buyDex, buyPrice, sellDex, sellPrice, grossProfit, gasCostEth, gasCostUsd, flashLoanFee, netProfit, isProfitable, timestamp, error
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    opp.pair,
    opp.tokenA,
    opp.tokenB,
    opp.decimalsA,
    opp.decimalsB,
    opp.buyDex,
    opp.buyPrice,
    opp.sellDex,
    opp.sellPrice,
    opp.grossProfit,
    opp.gasCostEth,
    opp.gasCostUsd,
    opp.flashLoanFee,
    opp.netProfit,
    opp.isProfitable ? 1 : 0,
    opp.timestamp,
    opp.error || null
  );
}

module.exports = { salvaOpportunita }; 