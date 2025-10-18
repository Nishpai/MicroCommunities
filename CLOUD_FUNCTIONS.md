# Cloud Functions Setup (Optional)

This directory contains Firebase Cloud Functions for the MicroCommunities platform.

## Setup

1. Install Firebase CLI globally:
```bash
npm install -g firebase-tools
```

2. Initialize Cloud Functions:
```bash
firebase init functions
```

3. Choose JavaScript or TypeScript
4. Install dependencies

## Example Functions

### 1. Enforce Unique Community Names

```javascript
const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

exports.validateCommunityName = functions.firestore
  .document('communities/{communityId}')
  .onCreate(async (snap, context) => {
    const newCommunity = snap.data();
    const communityName = newCommunity.name.toLowerCase();

    // Check for duplicate names
    const existingCommunities = await admin.firestore()
      .collection('communities')
      .where('name', '==', communityName)
      .get();

    if (existingCommunities.size > 1) {
      // Delete the duplicate
      await snap.ref.delete();
      throw new functions.https.HttpsError(
        'already-exists',
        'A community with this name already exists'
      );
    }
  });
```

### 2. Generate Trending Posts

```javascript
exports.calculateTrending = functions.pubsub
  .schedule('every 1 hours')
  .onRun(async (context) => {
    const now = admin.firestore.Timestamp.now();
    const oneDayAgo = new Date(now.toDate().getTime() - 24 * 60 * 60 * 1000);

    // Get posts from last 24 hours
    const recentPosts = await admin.firestore()
      .collection('posts')
      .where('createdAt', '>', oneDayAgo)
      .orderBy('createdAt', 'desc')
      .get();

    const batch = admin.firestore().batch();
    
    recentPosts.forEach(doc => {
      const post = doc.data();
      const hoursOld = (now.seconds - post.createdAt.seconds) / 3600;
      const trendingScore = post.upvotes / Math.pow(hoursOld + 2, 1.5);
      
      batch.update(doc.ref, { trendingScore });
    });

    await batch.commit();
    console.log('Trending scores updated');
  });
```

### 3. Send Notification on New Post

```javascript
exports.notifyNewPost = functions.firestore
  .document('posts/{postId}')
  .onCreate(async (snap, context) => {
    const post = snap.data();
    
    // Get community members
    const communityDoc = await admin.firestore()
      .collection('communities')
      .doc(post.communityId)
      .get();
    
    const community = communityDoc.data();
    const members = community.members || [];

    // Send notification to all members (except author)
    const notifications = members
      .filter(memberId => memberId !== post.authorId)
      .map(memberId => {
        return admin.firestore()
          .collection('notifications')
          .add({
            userId: memberId,
            type: 'new_post',
            postId: snap.id,
            communityId: post.communityId,
            message: `New post in ${community.name}: ${post.title}`,
            read: false,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
          });
      });

    await Promise.all(notifications);
    console.log(`Sent ${notifications.length} notifications`);
  });
```

### 4. Clean Up User Data on Deletion

```javascript
exports.cleanupUserData = functions.auth
  .user()
  .onDelete(async (user) => {
    const uid = user.uid;
    const batch = admin.firestore().batch();

    // Delete user document
    const userRef = admin.firestore().collection('users').doc(uid);
    batch.delete(userRef);

    // Delete user's posts
    const userPosts = await admin.firestore()
      .collection('posts')
      .where('authorId', '==', uid)
      .get();
    
    userPosts.forEach(doc => batch.delete(doc.ref));

    // Delete user's comments
    const commentsQuery = await admin.firestore()
      .collectionGroup('comments')
      .where('userId', '==', uid)
      .get();
    
    commentsQuery.forEach(doc => batch.delete(doc.ref));

    await batch.commit();
    console.log(`Cleaned up data for user ${uid}`);
  });
```

## Deploy Functions

```bash
firebase deploy --only functions
```

## View Function Logs

```bash
firebase functions:log
```

## Testing Locally

```bash
npm run serve
```

## Pricing Note

Cloud Functions are part of Firebase's Blaze (pay-as-you-go) plan. The free tier includes:
- 2M invocations per month
- 400,000 GB-seconds
- 200,000 CPU-seconds

Monitor usage in the Firebase Console.
