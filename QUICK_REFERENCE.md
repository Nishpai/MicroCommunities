# ⚡ Quick Reference - MicroCommunities Platform

## 🚀 Quick Start Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Deploy to Firebase
firebase deploy
```

---

## 📁 Key Files Location

| What | Where |
|------|-------|
| Firebase Config | `src/firebase/config.js` |
| Auth Functions | `src/firebase/auth.js` |
| Database Functions | `src/firebase/db.js` |
| Environment Variables | `.env` (create from `.env.example`) |
| Security Rules | `firestore.rules` & `storage.rules` |
| Main App Component | `src/App.jsx` |
| Global Styles | `src/index.css` |
| Tailwind Config | `tailwind.config.js` |

---

## 🔑 Environment Variables Template

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123:web:abc123
```

---

## 🎨 Component Library

### Layout Components
- `<Navbar />` - Top navigation with user menu
- `<Loader />` - Loading spinner (size, fullScreen props)

### Content Components
- `<CommunityCard />` - Display community with join/leave
- `<PostCard />` - Display post with upvote, comment count
- `<CommentSection />` - Comments list with add/delete
- `<CreatePostModal />` - Modal for creating new posts

### Pages
- `/` - Home (personalized feed)
- `/discover` - Discover communities
- `/my-communities` - User's joined communities
- `/community/:id` - Community detail page
- `/post/:id` - Post detail page
- `/profile/:id` - User profile page
- `/login` - Login page
- `/signup` - Signup page

---

## 🪝 Custom Hooks

```javascript
// Real-time Firestore query
const { data, loading, error } = useFirestoreQuery(queryFn);

// Single document with real-time updates
const { data, loading, error } = useDocument('users', userId);

// Community posts with real-time updates
const { posts, loading, error } = useCommunityPosts(communityId, sortBy);

// Post comments with real-time updates
const { comments, loading, error } = useComments(postId);

// Trending communities
const { communities, loading, error } = useTrendingCommunities(limit);

// Feed posts from multiple communities
const { posts, loading, error } = useFeedPosts(communityIds, limit);

// Check if user upvoted a post
const { hasUpvoted, loading } = useUpvoteStatus(postId, userId);
```

---

## 🔥 Firebase Functions Quick Reference

### Authentication
```javascript
import { signUpWithEmail, signInWithEmail, signInWithGoogle, signOut } from './firebase/auth';

// Sign up
await signUpWithEmail(email, password, username, displayName);

// Sign in
await signInWithEmail(email, password);

// Google sign in
await signInWithGoogle();

// Sign out
await signOut();
```

### Communities
```javascript
import { createCommunity, joinCommunity, leaveCommunity, getAllCommunities } from './firebase/db';

// Create community
const communityId = await createCommunity({ name, description, category, creatorId });

// Join community
await joinCommunity(communityId, userId);

// Leave community
await leaveCommunity(communityId, userId);

// Get all communities
const communities = await getAllCommunities(limit);
```

### Posts
```javascript
import { createPost, updatePost, deletePost, upvotePost, getCommunityPosts } from './firebase/db';

// Create post
const postId = await createPost({ title, body, authorId, communityId, imageURL });

// Update post
await updatePost(postId, { title, body });

// Delete post
await deletePost(postId, communityId);

// Upvote post
await upvotePost(postId, userId);

// Get community posts
const posts = await getCommunityPosts(communityId, sortBy, limit);
```

### Comments
```javascript
import { addComment, deleteComment, getComments } from './firebase/db';

// Add comment
const commentId = await addComment(postId, { userId, content, authorName });

// Delete comment
await deleteComment(postId, commentId);

// Get comments
const comments = await getComments(postId);
```

### Storage
```javascript
import { uploadImage, deleteImage } from './firebase/db';

// Upload image
const imageUrl = await uploadImage(file, 'posts/communityId');

// Delete image
await deleteImage(imageUrl);
```

---

## 🎯 Common Tasks

### Add a new page
1. Create component in `src/pages/`
2. Import in `src/App.jsx`
3. Add route in `<Routes>` section

### Add authentication check
```javascript
import { useAuth } from './context/AuthContext';

const { currentUser, userData } = useAuth();

if (!currentUser) {
  // Not logged in
}
```

### Fetch real-time data
```javascript
import { useDocument } from './hooks/useFirestore';

const { data, loading, error } = useDocument('collection', 'documentId');
```

### Show loading state
```javascript
import Loader from './components/Loader';

if (loading) return <Loader />;
if (loading) return <Loader fullScreen />;
```

### Handle errors
```javascript
try {
  await someFirebaseOperation();
} catch (error) {
  console.error('Error:', error);
  alert('Something went wrong: ' + error.message);
}
```

---

## 🎨 Tailwind Utility Classes

### Custom Classes (in index.css)
- `.btn-primary` - Primary button style
- `.btn-secondary` - Secondary button style
- `.card` - Card container with shadow
- `.input-field` - Form input styling

### Common Patterns
```jsx
// Card container
<div className="card p-6">...</div>

// Button
<button className="btn-primary">Click Me</button>

// Input
<input className="input-field" />

// Grid layout
<div className="grid grid-cols-1 md:grid-cols-2 gap-4">...</div>

// Flexbox
<div className="flex items-center justify-between">...</div>

// Responsive text
<h1 className="text-2xl md:text-3xl lg:text-4xl">Title</h1>
```

---

## 🔐 Security Rules Quick Check

### Firestore
- ✅ Only authenticated users can write
- ✅ Users can only edit their own content
- ✅ Anyone can read public content

### Storage
- ✅ Only authenticated users can upload
- ✅ Images must be < 5MB
- ✅ Only image types allowed

---

## 🐛 Quick Debugging

### Common Issues
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Check Firebase connection
# Open browser console (F12) and look for Firebase errors

# Restart dev server
Ctrl+C
npm run dev

# Check environment variables
# Make sure .env file exists and has correct values
```

### Useful Console Commands
```javascript
// Check current user
console.log(currentUser);

// Check user data
console.log(userData);

// Check if authenticated
console.log(!!currentUser);
```

---

## 📊 Firebase Console URLs

- **Main Console**: https://console.firebase.google.com
- **Authentication**: console.firebase.google.com → Authentication
- **Firestore**: console.firebase.google.com → Firestore Database
- **Storage**: console.firebase.google.com → Storage
- **Hosting**: console.firebase.google.com → Hosting
- **Usage**: console.firebase.google.com → Usage

---

## 🎓 Learning Resources

- **Firebase Docs**: https://firebase.google.com/docs
- **React Docs**: https://react.dev
- **TailwindCSS Docs**: https://tailwindcss.com/docs
- **Framer Motion**: https://www.framer.com/motion

---

## 💾 Backup Before Major Changes

```bash
# Backup Firestore rules
firebase firestore:rules:backup

# Export Firestore data
firebase firestore:export gs://your-bucket/backup

# Backup current code
git add .
git commit -m "Backup before changes"
```

---

## 🚨 Emergency Fixes

### Site is down
1. Check Firebase Status: https://status.firebase.google.com
2. Check browser console for errors
3. Verify environment variables
4. Try hard refresh: Ctrl+Shift+R

### Database not updating
1. Check security rules in Firebase Console
2. Verify user is authenticated
3. Check browser console for permission errors
4. Try logging out and back in

### Images not uploading
1. Check Storage is enabled
2. Verify file size < 5MB
3. Check storage.rules are deployed
4. Verify file type is image

---

## 📞 Get Help

1. **Check Documentation**: Read README.md, SETUP_GUIDE.md
2. **Check Troubleshooting**: See TROUBLESHOOTING.md
3. **Browser Console**: Press F12, check Console tab
4. **Firebase Console**: Check for errors/warnings
5. **Google the Error**: Most errors have solutions online

---

**Keep this reference handy while developing! 📌**
