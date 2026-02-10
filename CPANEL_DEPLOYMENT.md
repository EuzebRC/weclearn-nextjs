# cPanel Node.js Deployment Guide for Weclearn Next.js App

This guide walks you through deploying the Weclearn Next.js application on cPanel using the Node.js Application Manager (which you can see in your cPanel screenshots).

## Prerequisites

- cPanel account with Node.js support enabled
- Domain: `weclearn.wecall.rw` (already added to cPanel)
- SSH access to your hosting server (recommended)
- Git installed on the server (recommended for easier deployments)

---

## Step 1: Prepare Your Application for Deployment

### 1.1 Build the Application Locally (Already Done)
```bash
npm run build
```
This creates the `.next` folder with optimized production files.

### 1.2 Create `.env.production` File

In the **root** of your project, ensure `.env.production` exists with:

```env
# NextAuth Configuration
NEXTAUTH_URL=https://weclearn.wecall.rw
NEXTAUTH_SECRET=your-secret-key-here-generate-with: openssl rand -base64 32

# Database
DATABASE_URL=file:./data.db

# API URLs
NEXT_PUBLIC_API_URL=https://weclearn.wecall.rw

# Optional: Add other environment variables as needed
```

**To generate a secure NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
# or on Windows PowerShell:
[Convert]::ToBase64String((1..32 | ForEach-Object { [byte](Get-Random -Maximum 256) }))
```

---

## Step 2: Upload Application to cPanel

### Option A: Using cPanel File Manager (Simple but Slower)

1. Go to **cPanel > File Manager**
2. Navigate to the public folder where you want to deploy (typically `public_html` or a subdomain folder)
3. Upload all project files **except**:
   - `node_modules/` (will install fresh on server)
   - `.next/` (will rebuild on server)
   - `.git/` (optional, but can save space)

### Option B: Using SSH + Git (Recommended – Faster)

1. **SSH into your server:**
   ```bash
   ssh username@wecall.rw
   ```

2. **Navigate to the public folder for your subdomain:**
   ```bash
   cd ~/public_html/weclearn
   # or appropriate subdomain path
   ```

3. **Clone or upload your repository:**
   ```bash
   # If using Git:
   git clone https://github.com/YourUsername/weclearn-nextjs.git .
   
   # Or if uploading a zip:
   unzip weclearn-nextjs.zip
   ```

4. **Ensure `.env.production` is in place:**
   ```bash
   cp .env.production.example .env.production
   # Then edit to add real credentials
   nano .env.production
   ```

---

## Step 3: Create Node.js Application in cPanel

### 3.1 Access Node.js Application Manager

1. Log into **cPanel**
2. Find and click **Node.js Application Manager** (or **Node.js Applications**)
3. Click **+ CREATE APPLICATION**

### 3.2 Fill in the Application Form

| Field | Value |
|-------|-------|
| **Node.js version** | `18.x` or `20.x` (choose latest available) |
| **Application mode** | `production` |
| **Application root** | `/home/username/public_html/weclearn` (path to your project root) |
| **Application URL** | `weclearn.wecall.rw` |
| **Application startup file** | `server.js` or `npm start` (see note below) |

**Note:** cPanel typically expects a startup file. We'll use `server.js` which wraps `npm start`.

### 3.3 Create Server Startup File

Create a file named `server.js` in your project root:

```javascript
// server.js
const { spawn } = require('child_process');

const app = spawn('npm', ['start'], {
  cwd: __dirname,
  stdio: 'inherit',
  shell: true
});

app.on('error', (err) => {
  console.error('Failed to start application:', err);
  process.exit(1);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  app.kill();
  process.exit(0);
});
```

---

## Step 4: Install Dependencies on Server

After creating the app in cPanel, you need to install npm dependencies:

### 4.1 Via cPanel Console

1. In **Node.js Application Manager**, click your app
2. Click **Terminal** or **Run JavaScript**
3. Run:
   ```bash
   cd /home/username/public_html/weclearn
   npm install
   npm run build
   ```

### 4.2 Via SSH (Recommended)

```bash
ssh username@wecall.rw
cd ~/public_html/weclearn
npm install --production
npm run build
```

---

## Step 5: Configure Reverse Proxy (Apache/Nginx)

cPanel typically handles this automatically, but verify:

### 5.1 Check cPanel Configuration

After creating the Node.js app in cPanel, it should:
- Automatically generate a reverse proxy config
- Listen on an internal port (e.g., `3000`)
- Route `weclearn.wecall.rw` traffic to your Node app

### 5.2 Manual Reverse Proxy (If Needed)

Create or update `.htaccess` in your project root:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # Don't rewrite if it's an actual file
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d

  # Proxy everything to Node.js app
  RewriteRule ^(.*)$ http://localhost:3000/$1 [P,L]
</IfModule>

<IfModule mod_proxy.c>
  ProxyRequests On
  ProxyPreserveHost On
  ProxyPass / http://localhost:3000/
  ProxyPassReverse / http://localhost:3000/
</IfModule>
```

---

## Step 6: Enable SSL Certificate

1. Go to **cPanel > AutoSSL** or **SSL/TLS Manager**
2. Ensure `weclearn.wecall.rw` has an SSL certificate installed (free Let's Encrypt available)
3. Force HTTPS redirect in cPanel or in your `next.config.ts`:

```typescript
// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ... existing config ...
  
  async redirects() {
    return [
      {
        source: '/:path*',
        destination: 'https://weclearn.wecall.rw/:path*',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
```

---

## Step 7: Start the Application

### 7.1 Via cPanel

1. Go to **Node.js Application Manager**
2. Find your app (`weclearn.wecall.rw`)
3. Click **Restart** or **Start**

### 7.2 Via SSH (If Manual)

```bash
ssh username@wecall.rw
cd ~/public_html/weclearn
npm start
```

---

## Step 8: Monitor and Verify

### 8.1 Check Application Status

1. In **cPanel > Node.js Application Manager**, verify your app shows status: **Running** ✓
2. Visit `https://weclearn.wecall.rw` in your browser
3. Check for any errors in cPanel's error logs

### 8.2 View Logs

**In cPanel:**
- Node.js Application Manager → Click app → **View Logs**

**Via SSH:**
```bash
cd ~/public_html/weclearn
tail -f ~/.pm2/logs/weclearn-error.log
tail -f ~/.pm2/logs/weclearn-out.log
```

---

## Step 9: Database Setup (SQLite or Supabase)

### 9.1 For SQLite

1. SSH to server
2. Ensure `data/` folder exists:
   ```bash
   mkdir -p ~/public_html/weclearn/data
   chmod 755 ~/public_html/weclearn/data
   ```
3. The app will auto-create `data.db` on first run

### 9.2 For Supabase (Optional)

1. Update `.env.production` with your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```
2. Restart the app

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| **502 Bad Gateway** | Node app not running. Check cPanel app status and logs. |
| **Cannot find module** | Run `npm install --production` on server. |
| **Port already in use** | cPanel should auto-assign. Verify in Node.js App Manager. |
| **ENV variables not loading** | Restart app after updating `.env.production`. |
| **Database file not found** | Check folder permissions: `chmod 755 data/` |
| **SSL certificate not found** | Use cPanel AutoSSL or manually install from Let's Encrypt. |

---

## Updating Your Application

### 9.1 Via SSH (Recommended)

```bash
ssh username@wecall.rw
cd ~/public_html/weclearn

# Pull latest code
git pull origin main

# Install any new dependencies
npm install --production

# Rebuild
npm run build

# Restart via cPanel or PM2
pm2 restart weclearn
```

### 9.2 Via cPanel Console

1. Upload new files via File Manager
2. In Node.js Application Manager, click your app
3. Click **Restart**

---

## Performance Tips

1. **Enable Compression:** cPanel/Apache handles this automatically
2. **Cache Headers:** Configure in `next.config.ts`
3. **Monitor Resource Usage:** Use cPanel > Resource Usage
4. **Set Memory Limits:** Node.js default is fine for most apps; adjust if needed:
   ```bash
   export NODE_OPTIONS="--max-old-space-size=512"
   ```

---

## Rollback Procedure

If something goes wrong:

```bash
ssh username@wecall.rw
cd ~/public_html/weclearn

# Restore from Git
git reset --hard HEAD~1

# Or restore from backup
cp -r ~/backups/weclearn-backup/* ~/public_html/weclearn/

# Rebuild and restart
npm install --production
npm run build
pm2 restart weclearn
```

---

## Additional Resources

- [cPanel Node.js Manager Docs](https://cpanel.net/products/nodejs-application-manager/)
- [Next.js Deployment Guide](https://nextjs.org/docs/deployment)
- [PM2 Documentation](https://pm2.keymetrics.io/)

---

**Your Deployment is Complete!** 🎉

Your Weclearn application should now be running at `https://weclearn.wecall.rw`

For questions or issues, refer to the Troubleshooting section above or contact your hosting provider.
