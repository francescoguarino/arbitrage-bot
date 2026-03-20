# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-03-20

### Added
- Initial release
- Multi-DEX arbitrage detection (Uniswap V2, V3, SushiSwap, 1inch)
- Real-time price monitoring
- Gas cost calculation
- SQLite database for opportunity storage
- Express REST API backend
- React frontend UI
- Environment variable configuration
- Comprehensive documentation
- License and security policy

### Features
- Continuous polling for arbitrage opportunities
- Flash loan support (framework ready)
- Historical opportunity tracking
- Configurable profit thresholds
- Real-time gas price integration

### Under Development
- Aave flash loan integration
- Transaction simulation engine
- Additional DEX support (Balancer, Curve)
- Web3 wallet integration for live execution
- Advanced trading strategies
- Real-time notifications (Telegram, Discord)

### Security
- API key protection via environment variables
- Database isolation
- Input validation
- Error handling

---

## Versioning

We use [Semantic Versioning](https://semver.org/):
- **MAJOR**: Breaking changes
- **MINOR**: New features (backwards compatible)
- **PATCH**: Bug fixes

## Release Process

1. Update version in package.json
2. Update CHANGELOG
3. Create git tag
4. Push to repository
5. Create GitHub release

---

For upgrade instructions, see [README.md](README.md#upgrade)
