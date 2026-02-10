# QUICK START: Deploy to cPanel in 5 Steps

## STEP 1: Prepare Your Environment File

Create `.env.production` in your project root with real values:

```bash
# Generate a secure key first (run this locally):
openssl rand -base64 32
# Copy the output and paste it below
```

Then create/update `.env.production`:
```env
NEXTAUTH_URL=https://weclearn.wecall.rw
NEXTAUTH_SECRET=your-generated-secret-key-here
DATABASE_URL=file:./data.db
NEXT_PUBLIC_API_URL=https://weclearn.wecall.rw
NODE_ENV=production
```

---

## STEP 2: Build Locally

Run this command locally to verify everything works:

```bash
npm install
npm run build
npm start
```

Visit `http://localhost:3000` to verify it runs. Press `Ctrl+C` to stop.

---

## STEP 3: Upload to cPanel

### Option A: SSH Upload (Recommended - Fast)

```bash
# SSH into your server
ssh your-username@wecall.rw

# Create the app directory if needed
mkdir -p ~/public_html/weclearn
cd ~/public_html/weclearn

# Copy your local project files here
# (You can use rsync, sftp, or your preferred method)

# Then run on the server:
npm install --production
npm run build
```

### Option B: cPanel File Manager (Slower)

1. Log into cPanel
2. Go to **File Manager**
3. Navigate to `public_html` folder
4. Create folder `weclearn` if it doesn't exist
5. Upload all files **except** `node_modules/` and `.next/` directories
6. SSH into server and run:
   ```bash
   cd ~/public_html/weclearn
   npm install --production
   npm run build
   ```

---

## STEP 4: Create App in cPanel Node.js Manager

1. **Log into cPanel**
2. **Find & Click: Node.js Application Manager**
3. **Click: + CREATE APPLICATION**
4. **Fill in the form:**

   | Field | Value |
   |-------|-------|
   | Node.js version | `18.x` or `20.x` (latest available) |
   | Application mode | `production` |
   | Application root | `/home/your-username/public_html/weclearn` |
   | Application URL | `weclearn.wecall.rw` |
   | Application startup file | `server.js` |

5. **Click CREATE**

cPanel will show you the app is created.

---

## STEP 5: Start & Test

1. **In cPanel Node.js Manager:**
   - Click your app `weclearn.wecall.rw`
   - Click **Start** or **Restart**
   - Wait 5-10 seconds

2. **Open your browser:**
   - Visit: `https://weclearn.wecall.rw`
   - You should see your Weclearn homepage!

3. **If it doesn't work:**
   - Check **View Logs** in cPanel
   - Ensure `.env.production` is configured correctly
   - Verify SSL certificate is installed (cPanel AutoSSL)
   - Check that port mapping is correct

---

## Troubleshooting Quick Fix

**502 Bad Gateway Error?**
1. SSH to server: `ssh username@wecall.rw`
2. Check app status: `cd ~/public_html/weclearn && npm start`
3. Look for error messages
4. Common fixes:
   - `rm -rf node_modules && npm install --production`
   - `rm -rf .next && npm run build`
   - Check `.env.production` file exists and is readable

**Port already in use?**
- cPanel auto-assigns ports, this is usually not your issue
- Check cPanel Node.js Manager for the assigned port

**Cannot find module?**
- SSH and run: `npm install --production`

---

## Update Your App Later

```bash
ssh username@wecall.rw
cd ~/public_html/weclearn

# Pull latest code (if using Git)
git pull origin main

# Rebuild
npm run build

# Restart via cPanel or:
pm2 restart weclearn
```

---

## File Reference

- **`CPANEL_DEPLOYMENT.md`** - Full detailed guide
- **`server.js`** - Node.js startup script for cPanel
- **`.env.production.example`** - Environment template
- **`cpanel-deploy.sh`** - Bash deployment helper (Linux/Mac)
- **`cpanel-deploy.bat`** - Batch deployment helper (Windows)

---

**You're ready to deploy!** 🚀

Questions? Check the full guide: `CPANEL_DEPLOYMENT.md`
