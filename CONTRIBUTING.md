# Contributing to Arbitrage Bot

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing.

## Code of Conduct

- Be respectful and professional
- No harassment or discrimination
- Focus on constructive feedback
- Help others learn and grow

## How to Contribute

### 1. Report Bugs

**Before creating a bug report, check existing issues.**

When creating a bug report, include:
- Clear title and description
- Reproduction steps
- Expected behavior vs actual behavior
- Screenshots if applicable
- Your environment (OS, Node version, etc.)

### 2. Suggest Enhancements

- Use a clear, descriptive title
- Provide detailed description
- List specific use cases
- Explain benefits of the enhancement

### 3. Submit Code Changes

#### Setup Development Environment

```bash
# Clone your fork
git clone https://github.com/francescoguarino/arbitrage-bot.git
cd arbitrage-bot

# Create feature branch
git checkout -b feature/your-feature-name

# Install dependencies
npm install
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
```

#### Development Workflow

1. **Create a feature branch:**
   ```bash
   git checkout -b feature/amazing-feature
   ```

2. **Make changes and commit:**
   ```bash
   git add .
   git commit -m "feat: add amazing feature"
   ```

3. **Follow commit conventions:**
   - `feat:` - New feature
   - `fix:` - Bug fix
   - `docs:` - Documentation
   - `style:` - Formatting
   - `refactor:` - Code restructuring
   - `test:` - Tests
   - `chore:` - Maintenance

4. **Test your changes:**
   - Test locally with `npm run dev`
   - Verify no breaking changes
   - Check performance impact

5. **Push to your fork:**
   ```bash
   git push origin feature/amazing-feature
   ```

6. **Create Pull Request:**
   - Provide clear description
   - Reference related issues
   - Include examples/screenshots if relevant

#### Code Style

- Use ESLint for JavaScript
- Use meaningful variable names
- Add comments for complex logic
- Keep functions focused and small
- Write self-documenting code

#### Testing

- Add tests for new features
- Ensure all tests pass
- Test on testnet before suggesting mainnet changes
- Check for regressions

## Pull Request Process

1. **Update documentation** with any new features
2. **Add/update tests** as needed
3. **Update CHANGELOG** with changes
4. **Ensure no sensitive data** in commits
5. **Request review** from maintainers
6. **Address feedback** promptly

## Pull Request Checklist

- [ ] My changes follow the code style
- [ ] I've tested my changes locally
- [ ] I've updated documentation
- [ ] No hardcoded secrets/API keys
- [ ] Tests pass (if applicable)
- [ ] No console.log() statements left
- [ ] Commit messages are clear

## Reporting Security Issues

**Do not** open a public issue for security vulnerabilities.

Instead:
1. Email: guarinofrancesco42@gmail.com
2. Include detailed description
3. Provide proof-of-concept if possible
4. Allow time for fix before disclosure

## Getting Help

- Read the [README.md](README.md)
- Check existing issues and discussions
- Review code comments
- Ask questions in issues

## Recognition

Contributors will be recognized in:
- README.md contributors section
- Commit history
- Release notes

## Questions?

Feel free to open an issue with the `question` label.

---

Thank you for contributing! 🚀
