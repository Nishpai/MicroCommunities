# 🚀 Quick Start Guide - MicroCommunities Platform

This guide will help you get the MicroCommunities platform up and running in minutes.

## Prerequisites Checklist

- [ ] Node.js 16+ installed ([Download here](https://nodejs.org/))
- [ ] Firebase account created ([Sign up here](https://console.firebase.google.com))
- [ ] Git installed (optional)

## Step-by-Step Setup

### 1️⃣ Install Dependencies

Open your terminal in the project directory and run:

```bash
npm install
```

This will install all required packages including React, Firebase, TailwindCSS, and more.

### 2️⃣ Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"**
3. Enter project name (e.g., "microcommunities")
4. Disable Google Analytics (optional)
5. Click **"Create project"**

### 3️⃣ Add Web App to Firebase

1. In your Firebase project, click the **Web icon** (</>)
2. Register app with nickname (e.g., "Web App")
3. **Copy the Firebase configuration** object
4. Click "Continue to console"

### 4️⃣ Enable Authentication

1. In Firebase Console, go to **Build > Authentication**
2. Click **"Get started"**
3. Go to **"Sign-in method"** tab
4. Enable **Email/Password**:
   - Click on "Email/Password"
   - Toggle the first switch to **Enabled**
   - Click "Save"
5. Enable **Google**:
   - Click on "Google"
   - Toggle to **Enabled**
   - Enter your support email
   - Click "Save"

### 5️⃣ Create Firestore Database

1. In Firebase Console, go to **Build > Firestore Database**
2. Click **"Create database"**
3. Choose **"Start in test mode"** (we'll add rules later)
4. Select your preferred location (choose closest to your users)
5. Click **"Enable"**

### 6️⃣ Enable Cloud Storage

1. In Firebase Console, go to **Build > Storage**
2. Click **"Get started"**
3. Choose **"Start in test mode"**
4. Use the same location as Firestore
5. Click **"Done"**

### 7️⃣ Configure Environment Variables

1. In your project root, find the file `.env.example`
2. Create a new file named `.env` (just `.env`, no extension)
3. Copy the Firebase config you got in Step 3
4. Fill in your `.env` file like this:

```env
VITE_FIREBASE_API_KEY=AIzaSyC...your-key-here
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

**⚠️ Important:** Never commit your `.env` file to Git!

### 8️⃣ Deploy Security Rules

#### Firestore Rules:

1. In Firebase Console, go to **Firestore Database > Rules**
2. Delete all existing content
3. Open `firestore.rules` from your project
4. Copy ALL the content
5. Paste it into the Firebase Console
6. Click **"Publish"**

#### Storage Rules:

1. In Firebase Console, go to **Storage > Rules**
2. Delete all existing content
3. Open `storage.rules` from your project
4. Copy ALL the content
5. Paste it into the Firebase Console
6. Click **"Publish"**

#### Firestore Indexes:

1. Go to **Firestore Database > Indexes** tab
2. Click **"Create Index"** or you'll see auto-suggestions as you use the app
3. Alternatively, use Firebase CLI to deploy indexes (see below)

### 9️⃣ Run the Application

In your terminal, run:

```bash
npm run dev
```

You should see:

```
  VITE v7.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

Open your browser and go to **http://localhost:5173**

### 🎉 You're Ready!

You should now see the login page. Try these actions:

1. **Sign up** with a new account
2. **Create a community**
3. **Create a post** in that community
4. **Comment** on the post
5. **Upvote** posts and comments

---

## Common Issues & Solutions

### Issue: "Failed to fetch" or Firebase errors

**Solution:** Make sure your `.env` file has correct Firebase credentials

### Issue: "Permission denied" when reading/writing data

**Solution:** 
1. Check that you deployed the security rules correctly
2. Make sure you're logged in
3. Verify you have internet connection

### Issue: Module not found errors

**Solution:** Run `npm install` again to ensure all dependencies are installed

### Issue: Page is blank after login

**Solution:** 
1. Check browser console for errors (F12)
2. Verify Firebase configuration is correct
3. Make sure Firestore and Storage are enabled

### Issue: Can't upload images

**Solution:** 
1. Verify Storage is enabled in Firebase Console
2. Check that storage.rules are deployed
3. Make sure image is under 5MB

---

## Optional: Deploy to Firebase Hosting

### Install Firebase CLI

```bash
npm install -g firebase-tools
```

### Login to Firebase

```bash
firebase login
```

### Initialize Firebase Hosting

```bash
firebase init hosting
```

- Select your Firebase project
- Set public directory to: **dist**
- Configure as single-page app: **Yes**
- Don't overwrite index.html

### Build and Deploy

```bash
npm run build
firebase deploy --only hosting
```

Your app will be live at: `https://your-project-id.web.app`

---

## Using Firebase CLI for Rules & Indexes

If you prefer to deploy rules via CLI:

```bash
# Deploy Firestore rules
firebase deploy --only firestore:rules

# Deploy Storage rules
firebase deploy --only storage

# Deploy Firestore indexes
firebase deploy --only firestore:indexes

# Deploy everything
firebase deploy
```

---

## Next Steps

- [ ] Customize the theme in `tailwind.config.js`
- [ ] Add your logo in `public/`
- [ ] Explore Cloud Functions in `CLOUD_FUNCTIONS.md`
- [ ] Invite friends to test your platform
- [ ] Share feedback and star the repo! ⭐

---

## Need Help?

- Read the full **README.md**
- Check **CLOUD_FUNCTIONS.md** for advanced features
- Review Firebase docs: https://firebase.google.com/docs

Happy building! 🚀
