# 🚀 GitHub Actions Dashboard - Setup Instructions

## 📋 Prerequisites
- Node.js installed (you have npm available)
- A GitHub account
- Internet connection

## 🔑 Step 1: Get Your GitHub Token

1. Go to **GitHub Settings**: https://github.com/settings/tokens
2. Click **"Generate new token"** → **"Generate new token (classic)"**
3. Give it a name like "Dashboard Token"
4. Select these scopes:
   - ✅ `repo` (Full control of private repositories)
   - ✅ `workflow` (Update GitHub Action workflows)
5. Click **"Generate token"** at the bottom
6. **COPY THE TOKEN** (you won't see it again!)

## ⚙️ Step 2: Configure the App

1. Open the file: `./github-actions-dashboard/.env.local`
2. Paste your GitHub token after `GITHUB_TOKEN=`
   
   Example:
   ```
   GITHUB_TOKEN=ghp_YourActualTokenHere123456789
   ```
3. Save the file

## 🏗️ Step 3: Build the App

Open PowerShell in the dashboard folder and run:

```powershell
cd ./
npm run build
```

This compiles the app (takes 1-2 minutes).

## ▶️ Step 4: Run the App

After the build completes, start the development server:

```powershell
npm run dev
```

You should see output like:
```
▲ Next.js 15.x.x
- Local:        http://localhost:3000
```

## 🌐 Step 5: View in Browser

1. Open your web browser (Chrome, Edge, Firefox, etc.)
2. Go to: **http://localhost:3000**
3. The dashboard should load and display stats for **scsbalaji/learning-github**

## 📊 What You'll See

The dashboard displays:
- **Build Success Rate** - Percentage of successful builds
- **Average Build Duration** - How long builds typically take
- **Failed Builds** - Total number of failed builds
- **Test Pass Rate** - Percentage of tests passing
- **Recent Builds** - List of the last 10 builds with status

The dashboard auto-refreshes every 60 seconds!

## 🛑 To Stop the Server

Press `Ctrl + C` in the PowerShell window where the server is running.

## 🐛 Troubleshooting

### "Failed to fetch stats" error
- Make sure your `GITHUB_TOKEN` is set correctly in `.env.local`
- Verify the token has the correct scopes (`repo` and `workflow`)
- Check that the repository `scsbalaji/learning-github` exists and you have access

### Port 3000 already in use
Run on a different port:
```powershell
npm run dev -- -p 3001
```
Then visit: http://localhost:3001

### Build errors
Try cleaning and reinstalling:
```powershell
Remove-Item -Recurse -Force node_modules, .next
npm install
npm run build
```

## 🎨 Customization

To track a different repository, edit:
`app\api\github-stats\route.ts`

Change these lines:
```typescript
const OWNER = 'scsbalaji';
const REPO = 'learning-github';
```

---

**Enjoy your dashboard! 🎉**
