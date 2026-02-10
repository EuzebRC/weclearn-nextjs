# cPanel Node.js Manager Visual Guide

This document shows you exactly what you'll see and do in cPanel to deploy the app.

---

## Screenshot 1: Node.js Application Manager Home

**Location:** cPanel > Search "Node.js" > Click "Node.js Application Manager"

```
┌─────────────────────────────────────────────────────┐
│  Node.js Applications                               │
├─────────────────────────────────────────────────────┤
│  WEB APPLICATIONS          + CREATE APPLICATION     │
│                                                      │
│  NO APPLICATIONS FOUND                               │
│                                                      │
│  [When you create an app, it will show here]         │
└─────────────────────────────────────────────────────┘
```

**Action:** Click the blue **+ CREATE APPLICATION** button

---

## Screenshot 2: CREATE APPLICATION Form

**Fill out the form with these values:**

```
┌────────────────────────────────────────────────────────────┐
│ CREATE APPLICATION                          [CANCEL] [CREATE]
├────────────────────────────────────────────────────────────┤
│                                                              │
│ Node.js version                                              │
│ ┌──────────────────────────────┐                            │
│ │ 18.x ▼          [Latest: 20.x]│                           │
│ └──────────────────────────────┘                            │
│ ℹ Choose 18.x or 20.x (both are stable)                    │
│                                                              │
│ Application mode                                             │
│ ┌──────────────────────────────┐                            │
│ │ production ▼                  │                           │
│ └──────────────────────────────┘                            │
│                                                              │
│ Application root                                             │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ /home/your-username/public_html/weclearn              │ │
│ └────────────────────────────────────────────────────────┘ │
│ ℹ This is where you uploaded your project files            │
│                                                              │
│ Application URL                                              │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ weclearn.wecall.rw                                     │ │
│ └────────────────────────────────────────────────────────┘ │
│ ℹ Must be a registered domain/subdomain in cPanel          │
│                                                              │
│ Application startup file                                     │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ server.js                                              │ │
│ └────────────────────────────────────────────────────────┘ │
│ ℹ Point to your startup script (we created this)           │
│                                                              │
│ ℹ Once created, you can restart from the app detail page  │
│                                                              │
└────────────────────────────────────────────────────────────┘
```

**Important Notes:**
- **Application root path:** Must be exactly where you uploaded the files
  - To find: SSH to server and run `pwd` to get full path
  - Or look at your username in cPanel > Account Information
  
- **Application URL:** Must be a domain/subdomain already added to cPanel
  - Ask hosting if `weclearn.wecall.rw` is already configured
  - If not, add it in cPanel > Addon Domains

- **Application startup file:** We created `server.js` in your project root
  - cPanel will look for this file

---

## Screenshot 3: After Creation - Application Details

```
┌────────────────────────────────────────────────────────────┐
│ Node.js Applications                                        │
├────────────────────────────────────────────────────────────┤
│                                                              │
│ App: weclearn.wecall.rw                                    │
│ Status: ● RUNNING (or "STOPPED" if not started yet)       │
│                                                              │
│ Application root: /home/username/public_html/weclearn      │
│ Application URL:  weclearn.wecall.rw                       │
│ Node.js Version:  18.x                                     │
│ Startup file:     server.js                                │
│ Port:             12345 (auto-assigned, internal use)     │
│                                                              │
│ Actions:                                                    │
│ [Start] [Restart] [Stop] [Delete] [View Logs] [Terminal]   │
│                                                              │
└────────────────────────────────────────────────────────────┘
```

**What you can do here:**

| Action | What it does |
|--------|-------------|
| **Start** | Starts your Node.js app (click after uploading files) |
| **Restart** | Stops and restarts your app (use after code updates) |
| **Stop** | Stops your running app |
| **View Logs** | Shows application output and errors |
| **Terminal** | SSH-like terminal to run npm commands |
| **Delete** | Completely removes the app config (not files) |

---

## Screenshot 4: View Logs (Troubleshooting)

```
┌────────────────────────────────────────────────────────────┐
│ Logs for: weclearn.wecall.rw                              │
├────────────────────────────────────────────────────────────┤
│ [Last 50 lines]                                             │
│                                                              │
│ 2024-02-10 12:34:56 [info] Starting Weclearn...            │
│ 2024-02-10 12:34:57 [info] Connected to database           │
│ 2024-02-10 12:34:58 [info] Next.js server started          │
│ 2024-02-10 12:34:59 [info] Listening on port 12345         │
│                                                              │
│ [If error, you'll see the error message here]              │
│                                                              │
│ [Auto-refresh] [Download logs]                             │
│                                                              │
└────────────────────────────────────────────────────────────┘
```

---

## Common Flow

### First Time Setup:

```
1. Upload files to cPanel (via SSH or File Manager)
2. Go to Node.js Application Manager
3. Click "+ CREATE APPLICATION"
4. Fill out the form (see Screenshot 2)
5. Click "CREATE"
6. Click "Start" button
7. Wait 5-10 seconds
8. Visit https://weclearn.wecall.rw in your browser
9. If error, click "View Logs" to see what went wrong
```

### After Code Updates:

```
1. SSH to server and upload updated files
2. Go to Node.js Application Manager
3. Click your app (weclearn.wecall.rw)
4. Click "Restart"
5. Wait a few seconds
6. Refresh your browser
```

---

## Environment Variables in cPanel

**Where does cPanel read `.env.production`?**

cPanel looks in your **Application root** directory for `.env.production`. Make sure:

1. File exists: `~/public_html/weclearn/.env.production`
2. File is readable: `chmod 644 ~/.env.production`
3. Contains valid values (see CPANEL_DEPLOYMENT.md for template)
4. Restart the app after changing it

**To verify `.env.production` is loaded:**
1. Click "View Logs" 
2. Look for log messages showing env vars are loaded
3. Or add a debug endpoint in your code to print env vars

---

## Port Mapping (Automatic)

cPanel automatically:
- Assigns an internal port (e.g., `12345`)
- Routes traffic from `weclearn.wecall.rw:443` (HTTPS) to your app on localhost:12345
- Sets up the reverse proxy (Apache/Nginx)

**You don't need to do anything!** It's all automatic.

---

## SSL Certificate (Important!)

**Your app MUST have HTTPS enabled:**

1. Go to cPanel > AutoSSL
2. Check that `weclearn.wecall.rw` has ✓ status
3. If not, click "Run" or install manually from Let's Encrypt
4. cPanel auto-renews certificates (usually automatic)

**After SSL is installed:**
- Redirect HTTP → HTTPS in next.config.ts (already done in our config)
- Your app is now secure! 🔒

---

## Database (SQLite)

**Where does the database file go?**

In our config, we use SQLite: `DATABASE_URL=file:./data.db`

This creates `data.db` in your project root:
```
~/public_html/weclearn/
├── data.db          ← SQLite database file (created automatically)
├── .env.production
├── server.js
├── package.json
├── .next/
├── node_modules/
└── ...
```

**Permissions needed:**
```bash
ssh username@wecall.rw
cd ~/public_html/weclearn
mkdir -p data
chmod 755 data
chmod 644 data.db    # After first run creates the file
```

---

## Monitoring & Maintenance

### Check App Status Weekly:
```bash
ssh username@wecall.rw
cd ~/public_html/weclearn
npm start  # Test run - Ctrl+C to stop
```

### View Real-Time Logs:
```bash
ssh username@wecall.rw
cd ~/public_html/weclearn
tail -f ~/.pm2/logs/weclearn-error.log
tail -f ~/.pm2/logs/weclearn-out.log
```

### Restart App Weekly (Optional):
```bash
ssh username@wecall.rw
pm2 restart weclearn
```

---

## FAQ

**Q: Why does it say "502 Bad Gateway"?**
A: Your Node app crashed or isn't running. Check "View Logs" for errors.

**Q: How do I update my code?**
A: 
1. SSH to server
2. `cd ~/public_html/weclearn && git pull`
3. `npm install --production && npm run build`
4. Click "Restart" in cPanel

**Q: Can I run multiple apps?**
A: Yes! Create multiple apps in Node.js Manager, each with their own port.

**Q: How much traffic can it handle?**
A: Depends on your hosting plan. Check cPanel Resource Usage.

**Q: What if the database gets corrupted?**
A: Delete `data.db`, restart the app, it'll recreate the database fresh.

---

**You're all set!** 🚀

For detailed instructions, see: `CPANEL_DEPLOYMENT.md`
