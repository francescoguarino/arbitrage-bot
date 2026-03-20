/* eslint-disable */
// This file contains code examples and is for reference only

/**
 * FRONTEND SETUP EXAMPLES
 */

// Example API calls
const fetchOpportunities = async () => {
  try {
    const response = await fetch('/api/opportunities');
    const data = await response.json();
    console.log(data);
  } catch (error) {
    console.error('Error fetching opportunities:', error);
  }
};

/**
 * BACKEND SETUP EXAMPLES
 */

// Example config usage
const config = require('./config');
const { RPC_URL, POLLING_INTERVAL } = config;

// Example environment loading
require('dotenv').config();
console.log(`Connected to RPC: ${process.env.RPC_URL}`);

/**
 * COMMON ISSUES & SOLUTIONS
 */

// Issue: "Cannot find module 'dotenv'"
// Solution: npm install dotenv

// Issue: "RPC_URL is not configured"
// Solution: Create .env file with RPC_URL=your_key

// Issue: "Port 5000 already in use"
// Solution: Kill process: lsof -i :5000 | grep LISTEN | awk '{print $2}' | xargs kill
// Or change port in config

// Issue: "Database locked"
// Solution: rm arb_data.db (and restart)

// Issue: "No opportunities found"
// Solution: Lower MIN_PROFIT_ETH or increase POLLING_INTERVAL

/**
 * DEVELOPMENT COMMANDS
 */

// Install all
// npm install && cd backend && npm install && cd ../frontend && npm install

// Start development
// npm run dev

// Run tests
// npm test

// Check security vulnerabilities
// npm audit

// Update dependencies
// npm update

/**
 * PRODUCTION CHECKLIST
 */

/*
Before deploying to production:

[ ] Remove console.log() statements
[ ] Set NODE_ENV=production
[ ] Configure RPC_URL properly
[ ] Remove .env file (use environment variables)
[ ] Build frontend: npm run build
[ ] Test on testnet first
[ ] Setup monitoring/logging
[ ] Enable HTTPS/SSL
[ ] Setup rate limiting
[ ] Configure firewall
[ ] Backup database
[ ] Document all changes
[ ] Test recovery procedures
*/

module.exports = {};
