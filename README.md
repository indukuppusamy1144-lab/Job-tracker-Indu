# 💗 Job Tracker

A beautiful pink-themed job application tracker with auto-save, resume uploads, and a stunning dashboard. Built with React + Vite + Tailwind CSS.

![Pink Theme](https://img.shields.io/badge/theme-pink_💗-ec4899)
![React](https://img.shields.io/badge/React-18-61dafb)
![Vite](https://img.shields.io/badge/Vite-5-646cff)

## ✨ Features

- 📊 **Beautiful Dashboard** — Stats for total applications, applied, interviews, and response rate
- 🎯 **Pipeline View** — Visual stages: Wishlist → Applied → Screening → Interview → Offer → Rejected
- 📝 **Full Job Details** — Company, role, job type, country, location, salary, URL, notes
- 📎 **Resume Upload** — Attach PDF/DOC/DOCX files (up to 3MB each)
- 💾 **Auto-Save** — Every change saves automatically to your browser
- 🔍 **Search & Filter** — Find applications instantly
- 📤 **CSV Export** — Download all your applications as a spreadsheet
- 📱 **Mobile Friendly** — Works beautifully on phone, tablet, and desktop

---

## 🚀 Deploy to Vercel (Free, ~10 minutes)

### Step 1: Create a free GitHub account
If you don't have one, sign up at [github.com](https://github.com) — it's free.

### Step 2: Create a new repository
1. Click the **+** icon (top right) → **New repository**
2. Name it `job-tracker` (or anything you like)
3. Keep it **Public** or **Private** — both work
4. Click **Create repository**

### Step 3: Upload these files
On your new repository page:
1. Click **uploading an existing file**
2. Drag the entire contents of this `job-tracker` folder into the upload area
   - ⚠️ **Important:** Drag the *files inside the folder*, not the folder itself
   - Make sure `package.json`, `index.html`, the `src/` folder, and all other files are at the root
3. Scroll down → click **Commit changes**

### Step 4: Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) and click **Sign up with GitHub**
2. Click **Add New...** → **Project**
3. Find your `job-tracker` repository → click **Import**
4. Leave all settings as default (Vercel auto-detects Vite)
5. Click **Deploy**
6. Wait ~1 minute… 🎉

### Step 5: Get your URL
Vercel will give you a URL like:
```
https://job-tracker-abc123.vercel.app
```

That's your live app! Bookmark it on your phone and laptop.

---

## 🔄 How updates work

Every time you push changes to your GitHub repo, Vercel **automatically redeploys**. Your URL stays the same.

---

## 💻 Run locally (optional)

If you want to run it on your computer instead of deploying:

```bash
# Install Node.js first from nodejs.org (LTS version)

# Then in this folder:
npm install
npm run dev
```

Open the URL it shows (usually `http://localhost:5173`).

To build a production version:
```bash
npm run build
```
The built files appear in the `dist/` folder.

---

## 📁 What's in this project

```
job-tracker/
├── src/
│   ├── App.jsx          ← The main app (all the magic)
│   ├── main.jsx         ← React entry point
│   └── index.css        ← Tailwind imports
├── public/
│   └── favicon.svg      ← Pink briefcase icon
├── index.html           ← HTML shell
├── package.json         ← Dependencies
├── vite.config.js       ← Vite config
├── tailwind.config.js   ← Tailwind config
├── postcss.config.js    ← PostCSS config
├── vercel.json          ← Vercel config
└── README.md            ← This file
```

---

## ❓ Where is my data stored?

Your data is saved in your **browser's localStorage** — it stays on your device, never sent anywhere. This means:

- ✅ Private and secure
- ✅ Works offline once loaded
- ⚠️ Data is per-browser (different browsers = different data)
- ⚠️ Clearing browser data will delete it — use the **Export** button to back up regularly!

---

## 🎨 Want to customize?

- **Change the theme color:** Find `pink` in `src/App.jsx` and replace with `purple`, `blue`, etc.
- **Add more job types or countries:** Edit the `JOB_TYPES` and `COUNTRIES` arrays at the top of `src/App.jsx`
- **Change the title:** Edit `index.html`

---

Made with 💗
