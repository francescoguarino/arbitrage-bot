# Deployment Guide

This guide covers deploying the arbitrage bot to production environments.

## Prerequisites

- Node.js 14+
- npm 6+
- Linux/Unix server (recommended) or Docker
- Infura account with API key
- Basic command line knowledge

## Deployment Options

### Option 1: Local Server Deployment

#### 1. Prepare the Server

```bash
# Create app directory
mkdir -p /opt/arbitrage-bot
cd /opt/arbitrage-bot

# Clone repository
git clone https://github.com/francescoguarino/arbitrage-bot.git .

# Install dependencies
npm install
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
```

#### 2. Configure Environment

```bash
# Create .env file with production settings
cp .env.example .env
nano .env  # Edit with your settings
```

Production .env example:
```
RPC_URL=https://mainnet.infura.io/v3/YOUR_PRODUCTION_KEY
POLLING_INTERVAL=7000
MIN_PROFIT_ETH=0.005
NODE_ENV=production
```

#### 3. Build Frontend

```bash
cd frontend
npm run build
cd ..
```

#### 4. Setup Process Manager (PM2)

```bash
# Install PM2 globally
npm install -g pm2

# Create ecosystem config
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [
    {
      name: 'arbitrage-bot-backend',
      script: './backend/index.cjs',
      watch: false,
      env: {
        NODE_ENV: 'production'
      },
      error_file: './logs/err.log',
      out_file: './logs/out.log'
    }
  ]
};
EOF

# Start with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

#### 5. Setup Nginx Reverse Proxy

```bash
sudo apt install nginx
```

Create `/etc/nginx/sites-available/arbitrage-bot`:

```nginx
upstream backend {
    server localhost:5000;
}

server {
    listen 80;
    server_name your-domain.com;

    client_max_body_size 10M;

    location /api/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location / {
        root /opt/arbitrage-bot/frontend/build;
        try_files $uri /index.html;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/arbitrage-bot /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Option 2: Docker Deployment

#### 1. Create Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/

# Install dependencies
RUN npm ci
RUN cd backend && npm ci && cd ..
RUN cd frontend && npm ci && cd ..

# Copy source
COPY . .

# Build frontend
RUN cd frontend && npm run build && cd ..

# Expose ports
EXPOSE 5000 3000

# Start backend
CMD ["node", "backend/index.cjs"]
```

#### 2. Create .dockerignore

```
node_modules
npm-debug.log
.git
.gitignore
README.md
CONTRIBUTING.md
.env
*.db
```

#### 3. Build and Run

```bash
# Build image
docker build -t arbitrage-bot:latest .

# Run container
docker run -d \
  --name arbitrage-bot \
  -e RPC_URL='your_infura_key' \
  -e NODE_ENV=production \
  -p 5000:5000 \
  -p 3000:3000 \
  arbitrage-bot:latest
```

### Option 3: Cloud Deployment (Heroku/Railway/Render)

#### Heroku Example

```bash
# Create Heroku app
heroku create arbitrage-bot

# Set environment variables
heroku config:set RPC_URL=your_infura_key

# Deploy
git push heroku main
```

## Monitoring

### Log Management

```bash
# View PM2 logs
pm2 logs arbitrage-bot-backend

# View recent errors
pm2 logs arbitrage-bot-backend --err

# Clear logs
pm2 flush
```

### Health Checks

```bash
# Check backend status
curl http://localhost:5000/health

# Check frontend
curl http://localhost:3000
```

### Performance Monitoring

```bash
# PM2 monitoring
pm2 monit

# System resources
top
ps aux | grep node
```

## Backup & Recovery

### Database Backup

```bash
# Regular backup script
0 2 * * * cp /opt/arbitrage-bot/arb_data.db /backups/arb_data.$(date +\%Y\%m\%d).db

# Keep 30 days of backups
find /backups -mtime +30 -delete
```

### Environment Backup

```bash
# Store securely (not in git!)
cp .env /secure/backup/.env.production.backup
```

## Security Hardening

### 1. Firewall

```bash
sudo ufw enable
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
```

### 2. SSL Certificate

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot certonly --nginx -d your-domain.com
```

Update Nginx config to use SSL.

### 3. Rate Limiting

In Nginx config:
```nginx
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
limit_req zone=api_limit burst=20;
```

## Troubleshooting

### Bot not finding opportunities
- Check Infura API key is valid
- Verify polling interval isn't too high
- Check minimum profit threshold

### High memory usage
- Reduce database retention
- Optimize polling interval
- Monitor with `pm2 monit`

### Slow frontend
- Clear browser cache
- Check network latency
- Optimize API responses

## Maintenance

### Regular Tasks

- [ ] Monitor logs daily
- [ ] Check API key limits
- [ ] Update dependencies weekly
- [ ] Backup database daily
- [ ] Review performance metrics

### Updating

```bash
# Pull latest changes
git pull origin main

# Install new dependencies
npm install

# Restart application
pm2 restart arbitrage-bot-backend
```

## Support

For issues:
1. Check logs: `pm2 logs`
2. Review documentation
3. Open GitHub issue
4. Contact maintainers

---

**Last Updated:** 2026-03-20
