# Arbitrage Bot - Uniswap V2/V3 Arbitrage Finder 🚀

A professional automated cryptocurrency arbitrage bot that identifies and analyzes profitable arbitrage opportunities across multiple DEXes (Uniswap V2, Uniswap V3, SushiSwap, 1inch) on Ethereum mainnet.

> **⚠️ Disclaimer:** This is an educational project. Use at your own risk. Always test thoroughly on testnet before mainnet deployment.

## Features ✨

- **Multi-DEX Scanning**: Monitors Uniswap V2, Uniswap V3, SushiSwap, and 1inch
- **Real-time Price Monitoring**: Continuously polls for price mismatches
- **Flash Loan Integration**: Potential profitability even with small capital
- **Gas Cost Analysis**: Calculates actual gas costs in both ETH and USD
- **Persistent Database**: Stores all opportunities for historical analysis
- **REST API**: Express backend for fetching opportunities and stats
- **React Frontend**: Beautiful UI for monitoring opportunities
- **Configurable Thresholds**: Adjust minimum profit, gas prices, and more

## Tech Stack 🛠️

**Backend:**
- Node.js + Express
- ethers.js - Ethereum interaction
- Uniswap SDK
- SQLite - Local database
- dotenv - Environment configuration

**Frontend:**
- React 18
- Tailwind CSS
- Axios

## Prerequisites 📋

- Node.js >= 14.x
- npm >= 6.x
- Infura API key (free at https://infura.io/)
- Git

## Installation 🔧

1. **Clone the repository**
   ```bash
   git clone https://github.com/francescoguarino/arbitrage-bot.git
   cd arbitrage-bot
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your Infura API key:
   ```
   RPC_URL=https://mainnet.infura.io/v3/YOUR_INFURA_API_KEY_HERE
   ```

3. **Install root dependencies**
   ```bash
   npm install
   ```

4. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   cd ..
   ```

5. **Install frontend dependencies**
   ```bash
   cd frontend
   npm install
   cd ..
   ```

## Configuration ⚙️

Edit the `.env` file to configure:

| Variable | Default | Description |
|----------|---------|-------------|
| `RPC_URL` | - | Your Infura mainnet RPC URL |
| `POLLING_INTERVAL` | 7000 | Milliseconds between price checks |
| `GAS_USED` | 300000 | Estimated gas for swap transaction |
| `GAS_PRICE_GWEI` | 30 | Current gas price in Gwei |
| `MIN_PROFIT_ETH` | 0.001 | Minimum profitable profit in ETH |
| `FLASH_LOAN_FEE_PCT` | 0.0009 | Flash loan fee percentage (0.09%) |
| `ETH_USD_PRICE` | 3500 | Current ETH price in USD |

## Usage 🚀

### Development Mode

**Terminal 1 - Start Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Start Frontend:**
```bash
cd frontend
npm start
```

The frontend will open at `http://localhost:3000`  
The backend API runs at `http://localhost:5000`

### Production Build

```bash
# Build frontend
cd frontend
npm run build

# Backend deployment
cd backend
NODE_ENV=production npm start
```

## Project Structure 📁

```
arbitrage-bot/
├── backend/
│   ├── config.js                 # Configuration loader (uses .env)
│   ├── server.js                 # Express server setup
│   ├── db.js                      # SQLite database management
│   ├── index.cjs                  # Main entry point
│   ├── services/
│   │   ├── arbitrageRunner.js    # Core arbitrage detection
│   │   ├── priceCollector.js     # Price fetching
│   │   ├── quoteOrchestrator.js  # Quote aggregation
│   │   └── PriceService.js       # Price calculations
│   ├── dexFetchers/
│   │   ├── UniswapV3Fetcher.js   # Uniswap V3 integration
│   │   ├── SushiswapFetcher.js   # SushiSwap integration
│   │   └── oneInch.js             # 1inch API integration
│   ├── models/
│   │   ├── Token.js              # Token model
│   │   └── Pair.js               # Trading pair model
│   ├── utils/
│   │   ├── ammMath.js            # AMM calculations
│   │   ├── gasAndFee.js          # Gas and fee calculations
│   │   └── helpers.js            # Utility functions
│   └── abis/
│       ├── UniswapV2Factory.json
│       └── UniswapV2Pair.json
├── frontend/
│   ├── src/
│   │   ├── App.js                # Main React component
│   │   ├── index.js              # React entry point
│   │   └── App.css               # Styling
│   └── package.json
├── .env.example                   # Environment template
├── .gitignore                      # Git ignore rules
├── package.json                    # Root package configuration
└── README.md                       # This file
```

## API Endpoints 📡

- `GET /api/opportunities` - Latest opportunities found
- `GET /api/opportunities/history` - Historical opportunities
- `POST /api/execute` - Execute arbitrage (development only)

## Database Schema 🗄️

Opportunities are stored with:
- Token pair information (tokenA, tokenB, decimals)
- Best buy/sell DEX with prices
- Profit calculations (gross, net, gas costs)
- Timestamp and error logs

## Risks & Considerations ⚠️

- **Gas Costs**: High gas prices can eliminate profitability
- **MEV**: Miners/validators can extract value from pending transactions
- **Liquidity**: Slippage may exceed expected profit
- **Price Latency**: Price feeds may lag real market prices
- **Smart Contract Risk**: Audit recommended before mainnet use
- **Capital Requirements**: Flash loans have fees (0.09% for Aave)

## Improvements & Future Work 🔮

- [ ] Add Aave flash loan support
- [ ] Integrate real-time transaction simulation
- [ ] Add Balancer, Curve DEX support
- [ ] Web3 wallet integration for live execution
- [ ] Advanced filtering and strategy parameters
- [ ] Telegram/Discord notifications
- [ ] Performance monitoring dashboard

## Security Notes 🔒

- **Never commit `.env` file** - Use only `.env.example`
- **Never hardcode API keys** - Always use environment variables
- **Test on Goerli testnet first** - Before mainnet
- **Use a separate wallet** for bot transactions
- **Start with small amounts** to test
- **Monitor gas prices** carefully

## Troubleshooting 🐛

### "RPC_URL not configured"
→ Check `.env` file has valid Infura API key

### "No opportunities found"
→ Adjust `MIN_PROFIT_ETH` lower or increase `POLLING_INTERVAL`

### "Database locked"
→ Stop all bot instances and remove `*.db` file

### High gas costs
→ Update `GAS_PRICE_GWEI` in `.env` or run during low-gas periods

## Contributing 🤝

Pull requests are welcome! For major changes, please open an issue first.

## License 📄

MIT License - see [LICENSE](LICENSE) file for details

## Disclaimer ⚖️

This software is provided "as is" without warranty of any kind. Use at your own risk. The author is not responsible for any financial losses or damages resulting from the use of this software. Always do your own research and test thoroughly.

## Author

Created by Franceso Guarino 

guarinofrancesco42@gmail.com

## Support 💬

For issues, questions, or suggestions:
- Open an issue on GitHub
- Check existing documentation
- Review code comments

---

**Made with ❤️ for the DeFi community**
