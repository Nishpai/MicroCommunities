# 🔧 Troubleshooting Guide

Common issues and their solutions for the MicroCommunities Platform.

## Table of Contents

1. [Installation Issues](#installation-issues)
2. [Firebase Configuration](#firebase-configuration)
3. [Authentication Problems](#authentication-problems)
4. [Database & Storage Issues](#database--storage-issues)
5. [UI & Styling Problems](#ui--styling-problems)
6. [Build & Deployment Issues](#build--deployment-issues)

---

## Installation Issues

### npm install fails

**Problem:** Dependencies won't install or show errors

**Solutions:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

### Module not found errors

**Problem:** Getting "Cannot find module" errors

**Solution:**
```bash
# Make sure all dependencies are installed
npm install

# If specific package is missing
npm install <package-name>
```

---

## Firebase Configuration

### "Firebase: Error (auth/invalid-api-key)"

**Problem:** Firebase API key is incorrect

**Solutions:**
1. Check your `.env` file exists in the root directory
2. Verify all Firebase credentials are correct (no extra spaces)
3. Make sure environment variable names start with `VITE_`
4. Restart the dev server after changing `.env`

```bash
# Restart server
Ctrl+C  # Stop server
npm run dev  # Start again
```

### "Firebase: Firebase App named '[DEFAULT]' already exists"

**Problem:** Firebase is initialized multiple times

**Solution:**
- Check that you're not importing Firebase config in multiple places
- Make sure `firebase/config.js` is only imported through `firebase/auth.js` and `firebase/db.js`

### Environment variables are undefined

**Problem:** `import.meta.env.VITE_*` returns undefined

**Solutions:**
1. Environment variables must start with `VITE_`
2. Restart dev server after creating/editing `.env`
3. Check `.env` file is in project root (not in `/src`)
4. Make sure `.env` file has no quotes around values:

```env
# ✅ Correct
VITE_FIREBASE_API_KEY=AIzaSyC...

# ❌ Wrong
VITE_FIREBASE_API_KEY="AIzaSyC..."
```

---

## Authentication Problems

### "Firebase: Error (auth/popup-closed-by-user)"

**Problem:** Google sign-in popup closed

**Solution:**
- This is normal if user closes the popup
- Try signing in again
- Make sure popup blockers are disabled

### "Firebase: Error (auth/unauthorized-domain)"

**Problem:** Domain not authorized for OAuth

**Solutions:**
1. Go to Firebase Console > Authentication > Settings
2. Scroll to "Authorized domains"
3. Add `localhost` for development
4. Add your production domain when deploying

### Can't sign up with email/password

**Problem:** Email/Password provider not enabled

**Solution:**
1. Go to Firebase Console > Authentication
2. Click "Sign-in method" tab
3. Click "Email/Password"
4. Enable and Save

### Google Sign-In not working

**Problem:** Google provider not configured

**Solution:**
1. Firebase Console > Authentication > Sign-in method
2. Enable Google provider
3. Enter support email
4. Save changes

---

## Database & Storage Issues

### "FirebaseError: Missing or insufficient permissions"

**Problem:** Security rules are blocking the operation

**Solutions:**

1. **Check if rules are deployed:**
   - Firebase Console > Firestore Database > Rules
   - Make sure rules match `firestore.rules` file
   - Click "Publish" if you made changes

2. **Check if you're authenticated:**
   - Make sure you're logged in
   - Check browser console for auth errors
   - Try logging out and back in

3. **For development only - temporarily open rules:**
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if true;  // ⚠️ ONLY FOR TESTING
       }
     }
   }
   ```
   **⚠️ Warning:** Never use open rules in production!

### "FirebaseError: quota exceeded"

**Problem:** Free tier limits reached

**Solutions:**
1. Check Firebase Console > Usage
2. Wait for quota to reset (daily/monthly)
3. Upgrade to Blaze plan for higher limits
4. Optimize queries to reduce reads

### Can't upload images

**Problem:** Storage upload fails

**Solutions:**
1. Check Storage is enabled: Firebase Console > Storage
2. Verify storage.rules are deployed
3. Check image size (must be < 5MB)
4. Check file type (must be image/*)

### "FirebaseError: indexes required"

**Problem:** Query needs a composite index

**Solution:**
1. Click the link in the error message (it creates the index automatically)
2. Or manually create index: Firebase Console > Firestore > Indexes
3. Or deploy indexes: `firebase deploy --only firestore:indexes`

---

## UI & Styling Problems

### TailwindCSS classes not working

**Problem:** Styles not applied

**Solutions:**
1. Make sure PostCSS and TailwindCSS are installed:
   ```bash
   npm install -D tailwindcss@^3 postcss autoprefixer
   ```

2. Check `tailwind.config.js` content paths:
   ```js
   content: [
     "./index.html",
     "./src/**/*.{js,ts,jsx,tsx}",
   ]
   ```

3. Verify `@tailwind` directives in `src/index.css`:
   ```css
   @tailwind base;
   @tailwind components;
   @tailwind utilities;
   ```

4. Restart dev server

### Images not loading

**Problem:** Images return 404 or don't display

**Solutions:**
1. Check Firebase Storage rules are deployed
2. Verify image URLs are valid
3. Check browser console for CORS errors
4. Make sure Storage bucket is public (if needed)

### Layout broken on mobile

**Problem:** Responsive design issues

**Solution:**
- TailwindCSS responsive classes should work
- Test with different screen sizes
- Check for hardcoded widths
- Use responsive breakpoints: `md:`, `lg:`, etc.

---

## Build & Deployment Issues

### Build fails with "out of memory"

**Problem:** Not enough memory during build

**Solutions:**
```bash
# Increase Node memory limit
$env:NODE_OPTIONS="--max-old-space-size=4096"; npm run build

# Or add to package.json scripts:
"build": "NODE_OPTIONS=--max-old-space-size=4096 vite build"
```

### Firebase deploy fails

**Problem:** Can't deploy to Firebase Hosting

**Solutions:**

1. **Not logged in:**
   ```bash
   firebase login
   ```

2. **Wrong project:**
   ```bash
   firebase use <project-id>
   ```

3. **Build folder missing:**
   ```bash
   npm run build  # Creates dist/ folder
   firebase deploy
   ```

4. **Hosting not initialized:**
   ```bash
   firebase init hosting
   # Select dist as public directory
   # Configure as SPA: Yes
   ```

### "Cannot GET /" on deployed site

**Problem:** Routes return 404 on refresh

**Solution:**
Check `firebase.json` has rewrites:
```json
{
  "hosting": {
    "public": "dist",
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

---

## Performance Issues

### App is slow/laggy

**Solutions:**
1. Check number of real-time listeners (onSnapshot)
2. Limit query results with `.limit(20)`
3. Use pagination for large lists
4. Enable Firestore offline persistence (already enabled)
5. Optimize images (compress before upload)

### Too many Firestore reads

**Solutions:**
1. Use caching (React Query or SWR)
2. Reduce real-time listeners
3. Use `getDocs` instead of `onSnapshot` for static data
4. Implement pagination
5. Check Firestore usage in Firebase Console

---

## Development Tips

### Hot Module Replacement not working

**Problem:** Changes don't update in browser

**Solution:**
```bash
# Stop server (Ctrl+C) and restart
npm run dev

# Or hard refresh in browser
Ctrl + Shift + R (Windows/Linux)
Cmd + Shift + R (Mac)
```

### Console is flooded with errors

**Problem:** Too many console logs/warnings

**Solutions:**
1. Check for infinite loops in useEffect
2. Make sure Firebase is initialized only once
3. Add proper dependencies to useEffect arrays
4. Check for memory leaks (unsubscribe from listeners)

### React Hook warnings

**Problem:** "React Hook useEffect has a missing dependency"

**Solution:**
- Add suggested dependencies to dependency array
- Or use `// eslint-disable-next-line` if intentional
- Make sure useEffect cleanup functions unsubscribe from listeners

---

## Getting More Help

### Still stuck?

1. **Check browser console (F12)** - Most errors show here
2. **Check Firebase Console** - Look for quota/usage issues
3. **Read error messages carefully** - They often contain solutions
4. **Search the error message** - Google/Stack Overflow
5. **Check Firebase Status** - https://status.firebase.google.com/

### Useful Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [React Documentation](https://react.dev/)
- [TailwindCSS Documentation](https://tailwindcss.com/docs)
- [Vite Documentation](https://vitejs.dev/)

---

## Emergency Reset

If nothing works, try a complete reset:

```bash
# 1. Stop all running processes
Ctrl+C

# 2. Clean everything
rm -rf node_modules package-lock.json dist .firebase

# 3. Clear caches
npm cache clean --force

# 4. Reinstall
npm install

# 5. Rebuild
npm run build

# 6. Restart dev server
npm run dev
```

---

**Remember:** Most issues are configuration-related. Double-check your `.env` file and Firebase Console settings!

Good luck! 🚀
