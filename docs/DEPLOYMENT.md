# Deployment Guide

Production deployment guide for Electron Auto Update system.

## Table of Contents

- [Overview](#overview)
- [Backend Deployment](#backend-deployment)
- [Database Setup](#database-setup)
- [MinIO Setup](#minio-setup)
- [Frontend Distribution](#frontend-distribution)
- [CI/CD Pipeline](#cicd-pipeline)
- [Monitoring](#monitoring)

## Overview

### Production Architecture

```
┌─────────────────────────────────────────────┐
│          Client Machines (Windows)          │
│     Electron App with Auto Update           │
└─────────────┬───────────────────────────────┘
              │ HTTPS
              │
┌─────────────▼───────────────────────────────┐
│            Load Balancer / CDN              │
│              (CloudFlare/AWS)               │
└─────────────┬───────────────────────────────┘
              │
    ┌─────────┴─────────┐
    │                   │
┌───▼──────────┐   ┌────▼──────────┐
│   NestJS     │   │    MinIO      │
│   Backend    │   │  (S3 Storage) │
│              │   │               │
│   ┌────────┐ │   └───────────────┘
│   │  DB    │ │
│   │Postgres│ │
│   └────────┘ │
└──────────────┘
```

## Backend Deployment

### Option 1: VPS (Ubuntu 22.04)

#### 1. Setup Server

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2
sudo npm install -g pm2

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Install Nginx
sudo apt install -y nginx
```

#### 2. Deploy Backend

```bash
# Create app directory
sudo mkdir -p /var/www/autoupdate-backend
sudo chown $USER:$USER /var/www/autoupdate-backend

# Clone and build
cd /var/www/autoupdate-backend
git clone <your-repo> .
cd backend
npm install
npm run build

# Create production .env
nano .env
```

Production `.env`:

```env
NODE_ENV=production
PORT=3000

# PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=autoupdate_user
DB_PASSWORD=<strong-password>
DB_DATABASE=autoupdate_prod

# MinIO
MINIO_ENDPOINT=minio.yourdomain.com
MINIO_PORT=443
MINIO_USE_SSL=true
MINIO_ACCESS_KEY=<access-key>
MINIO_SECRET_KEY=<secret-key>
MINIO_BUCKET=app-updates

# CORS
CORS_ORIGIN=https://yourdomain.com
```

#### 3. Setup PM2

```bash
# Start application
pm2 start dist/main.js --name autoupdate-backend

# Save PM2 configuration
pm2 save

# Setup auto-start
pm2 startup
```

#### 4. Configure Nginx

```bash
sudo nano /etc/nginx/sites-available/autoupdate-backend
```

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    client_max_body_size 500M;
}
```

Enable site:

```bash
sudo ln -s /etc/nginx/sites-available/autoupdate-backend /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 5. Setup SSL with Let's Encrypt

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d api.yourdomain.com
```

### Option 2: Docker Deployment

#### Docker Compose

Create `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DB_HOST=postgres
      - MINIO_ENDPOINT=minio
    depends_on:
      - postgres
      - minio
    restart: unless-stopped

  postgres:
    image: postgres:14
    environment:
      - POSTGRES_USER=autoupdate_user
      - POSTGRES_PASSWORD=${DB_PASSWORD}
      - POSTGRES_DB=autoupdate_prod
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

  minio:
    image: minio/minio
    command: server /data --console-address ":9001"
    ports:
      - "9000:9000"
      - "9001:9001"
    environment:
      - MINIO_ROOT_USER=${MINIO_ACCESS_KEY}
      - MINIO_ROOT_PASSWORD=${MINIO_SECRET_KEY}
    volumes:
      - minio_data:/data
    restart: unless-stopped

volumes:
  postgres_data:
  minio_data:
```

Backend `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY dist ./dist

EXPOSE 3000

CMD ["node", "dist/main"]
```

Deploy:

```bash
docker-compose -f docker-compose.prod.yml up -d
```

## Database Setup

### Production PostgreSQL Configuration

```bash
# Connect to PostgreSQL
sudo -u postgres psql

# Create user
CREATE USER autoupdate_user WITH ENCRYPTED PASSWORD 'strong-password';

# Create database
CREATE DATABASE autoupdate_prod OWNER autoupdate_user;

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE autoupdate_prod TO autoupdate_user;
```

### Database Backup

Setup automated backups:

```bash
# Create backup script
sudo nano /usr/local/bin/backup-postgres.sh
```

```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/postgres"
DB_NAME="autoupdate_prod"

mkdir -p $BACKUP_DIR

pg_dump -U autoupdate_user $DB_NAME | gzip > $BACKUP_DIR/backup_$DATE.sql.gz

# Keep only last 30 days
find $BACKUP_DIR -type f -mtime +30 -delete
```

```bash
# Make executable
sudo chmod +x /usr/local/bin/backup-postgres.sh

# Add to crontab (daily at 2 AM)
sudo crontab -e
0 2 * * * /usr/local/bin/backup-postgres.sh
```

## MinIO Setup

### Production MinIO

#### Option 1: Standalone MinIO Server

```bash
# Download MinIO
wget https://dl.min.io/server/minio/release/linux-amd64/minio
chmod +x minio
sudo mv minio /usr/local/bin/

# Create MinIO user
sudo useradd -r minio-user -s /sbin/nologin

# Create data directory
sudo mkdir -p /mnt/minio/data
sudo chown minio-user:minio-user /mnt/minio/data

# Create systemd service
sudo nano /etc/systemd/system/minio.service
```

```ini
[Unit]
Description=MinIO
After=network.target

[Service]
User=minio-user
Group=minio-user
Environment="MINIO_ROOT_USER=admin"
Environment="MINIO_ROOT_PASSWORD=strong-password"
ExecStart=/usr/local/bin/minio server /mnt/minio/data --console-address ":9001"
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
# Start MinIO
sudo systemctl enable minio
sudo systemctl start minio
```

#### Option 2: AWS S3

Use AWS S3 instead of MinIO:

```typescript
// Backend MinIO service configuration
const minioClient = new Minio.Client({
  endPoint: 's3.amazonaws.com',
  useSSL: true,
  accessKey: process.env.AWS_ACCESS_KEY_ID,
  secretKey: process.env.AWS_SECRET_ACCESS_KEY,
});
```

### MinIO Backup

```bash
# Install mc (MinIO Client)
wget https://dl.min.io/client/mc/release/linux-amd64/mc
chmod +x mc
sudo mv mc /usr/local/bin/

# Configure mc
mc alias set local http://localhost:9000 admin strong-password

# Backup bucket
mc mirror local/app-updates /backups/minio/
```

## Frontend Distribution

### Build Production Installer

```bash
cd frontend

# Update version
# Edit package.json and app.config.ts

# Build
npm run build

# Create installer
npm run dist:win
```

Output: `dist/ElectronAutoUpdateApp-Setup-{version}.exe`

### Code Signing (Recommended)

1. Get code signing certificate
2. Configure in `electron-builder.yml`:

```yaml
win:
  certificateFile: ./certs/certificate.p12
  certificatePassword: ${CSC_KEY_PASSWORD}
  signingHashAlgorithms:
    - sha256
  publisherName: Your Company Name
```

### Upload to Update Server

```bash
cd backend
npm run upload -- \
  --file ../frontend/dist/ElectronAutoUpdateApp-Setup-1.0.1.exe \
  --version 1.0.1 \
  --platform windows \
  --mandatory \
  --release-notes "Security update - please install immediately" \
  --server https://api.yourdomain.com
```

## CI/CD Pipeline

### GitHub Actions Example

`.github/workflows/release.yml`:

```yaml
name: Build and Release

on:
  push:
    tags:
      - 'v*'

jobs:
  build-frontend:
    runs-on: windows-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: 18
      
      - name: Install dependencies
        working-directory: ./frontend
        run: npm ci
      
      - name: Build
        working-directory: ./frontend
        run: |
          npm run build
          npm run dist:win
      
      - name: Upload to Update Server
        working-directory: ./backend
        env:
          UPDATE_SERVER_URL: ${{ secrets.UPDATE_SERVER_URL }}
        run: |
          npm run upload -- \
            --file ../frontend/dist/*.exe \
            --version ${{ github.ref_name }} \
            --platform windows \
            --server $UPDATE_SERVER_URL

  deploy-backend:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script: |
            cd /var/www/autoupdate-backend/backend
            git pull
            npm install
            npm run build
            pm2 restart autoupdate-backend
```

## Monitoring

### Application Monitoring

#### Setup PM2 Monitoring

```bash
pm2 install pm2-logrotate

# View logs
pm2 logs autoupdate-backend

# Monitor
pm2 monit
```

#### Setup Prometheus + Grafana

```yaml
# docker-compose.monitoring.yml
version: '3.8'

services:
  prometheus:
    image: prom/prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
  
  grafana:
    image: grafana/grafana
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
```

### Health Checks

Add health endpoint in backend:

```typescript
// backend/src/app.controller.ts
@Get('health')
healthCheck() {
  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  };
}
```

### Log Aggregation

Use Loki or ELK stack for centralized logging.

## Security Checklist

- [ ] Use HTTPS for all communications
- [ ] Setup firewall rules
- [ ] Enable rate limiting
- [ ] Setup database connection pooling
- [ ] Regular security updates
- [ ] Setup backup and disaster recovery
- [ ] Enable monitoring and alerting
- [ ] Code sign installers
- [ ] Validate file checksums
- [ ] Use environment variables for secrets
- [ ] Regular penetration testing

## Performance Optimization

1. **CDN for installers**: Use CloudFlare/AWS CloudFront
2. **Database indexing**: Index version and platform columns
3. **Caching**: Implement Redis for version queries
4. **Compression**: Enable gzip in Nginx
5. **Connection pooling**: Configure PostgreSQL max connections

## Disaster Recovery

### Backup Strategy

1. **Database**: Daily automated backups
2. **MinIO**: Replicate to S3
3. **Configuration**: Version control
4. **Monitoring**: Alerts for failures

### Recovery Procedures

1. Restore database from backup
2. Sync MinIO data
3. Redeploy backend
4. Verify health checks
5. Test update flow

## Maintenance

### Regular Tasks

- Weekly: Check logs for errors
- Monthly: Update dependencies
- Quarterly: Security audit
- Yearly: Infrastructure review

### Updating Backend

```bash
cd /var/www/autoupdate-backend/backend
git pull
npm install
npm run build
pm2 restart autoupdate-backend
```

### Database Migrations

```bash
# Run migrations
npm run migration:run

# Revert if needed
npm run migration:revert
```

## Support

- Monitor error rates
- Setup alerting for critical issues
- Maintain changelog
- Provide rollback procedures

---

**Production Ready! 🚀**
