import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  addDoc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  arrayUnion,
  arrayRemove,
  increment,
  serverTimestamp,
  onSnapshot,
  Timestamp
} from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import firebaseConfig from './config';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

/**
 * Upload image to Firebase Storage
 * @param {File} file - Image file
 * @param {string} path - Storage path
 * @returns {Promise<string>} Download URL
 */
export const uploadImage = async (file, path) => {
  try {
    const storageRef = ref(storage, `${path}/${Date.now()}_${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  } catch (error) {
    throw error;
  }
};

/**
 * Delete image from Firebase Storage
 * @param {string} imageUrl - Image URL to delete
 * @returns {Promise<void>}
 */
export const deleteImage = async (imageUrl) => {
  try {
    const imageRef = ref(storage, imageUrl);
    await deleteObject(imageRef);
  } catch (error) {
    console.error('Error deleting image:', error);
  }
};

// ============ COMMUNITIES ============

/**
 * Create a new community
 * @param {Object} communityData - Community data
 * @returns {Promise<string>} Community ID
 */
export const createCommunity = async (communityData) => {
  try {
    const docRef = await addDoc(collection(db, 'communities'), {
      ...communityData,
      members: [communityData.creatorId],
      memberCount: 1,
      postCount: 0,
      createdAt: serverTimestamp(),
    });
    
    // Add community to user's joinedCommunities
    await updateDoc(doc(db, 'users', communityData.creatorId), {
      joinedCommunities: arrayUnion(docRef.id),
    });

    return docRef.id;
  } catch (error) {
    throw error;
  }
};

/**
 * Join a community
 * @param {string} communityId - Community ID
 * @param {string} userId - User ID
 * @returns {Promise<void>}
 */
export const joinCommunity = async (communityId, userId) => {
  try {
    await updateDoc(doc(db, 'communities', communityId), {
      members: arrayUnion(userId),
      memberCount: increment(1),
    });

    await updateDoc(doc(db, 'users', userId), {
      joinedCommunities: arrayUnion(communityId),
    });
  } catch (error) {
    throw error;
  }
};

/**
 * Leave a community
 * @param {string} communityId - Community ID
 * @param {string} userId - User ID
 * @returns {Promise<void>}
 */
export const leaveCommunity = async (communityId, userId) => {
  try {
    await updateDoc(doc(db, 'communities', communityId), {
      members: arrayRemove(userId),
      memberCount: increment(-1),
    });

    await updateDoc(doc(db, 'users', userId), {
      joinedCommunities: arrayRemove(communityId),
    });
  } catch (error) {
    throw error;
  }
};

/**
 * Get all communities (for discover page)
 * @param {number} limitCount - Number of communities to fetch
 * @returns {Promise<Array>} Array of communities
 */
export const getAllCommunities = async (limitCount = 20) => {
  try {
    const q = query(
      collection(db, 'communities'),
      orderBy('memberCount', 'desc'),
      limit(limitCount)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    throw error;
  }
};

/**
 * Get community by ID
 * @param {string} communityId - Community ID
 * @returns {Promise<Object>} Community data
 */
export const getCommunityById = async (communityId) => {
  try {
    const docSnap = await getDoc(doc(db, 'communities', communityId));
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (error) {
    throw error;
  }
};

// ============ POSTS ============

/**
 * Create a new post
 * @param {Object} postData - Post data
 * @returns {Promise<string>} Post ID
 */
export const createPost = async (postData) => {
  try {
    const docRef = await addDoc(collection(db, 'posts'), {
      ...postData,
      upvotes: 0,
      commentCount: 0,
      createdAt: serverTimestamp(),
    });

    // Increment community post count
    await updateDoc(doc(db, 'communities', postData.communityId), {
      postCount: increment(1),
    });

    return docRef.id;
  } catch (error) {
    throw error;
  }
};

/**
 * Update a post
 * @param {string} postId - Post ID
 * @param {Object} updates - Updates to apply
 * @returns {Promise<void>}
 */
export const updatePost = async (postId, updates) => {
  try {
    await updateDoc(doc(db, 'posts', postId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    throw error;
  }
};

/**
 * Delete a post
 * @param {string} postId - Post ID
 * @param {string} communityId - Community ID
 * @returns {Promise<void>}
 */
export const deletePost = async (postId, communityId) => {
  try {
    await deleteDoc(doc(db, 'posts', postId));
    
    // Decrement community post count
    await updateDoc(doc(db, 'communities', communityId), {
      postCount: increment(-1),
    });
  } catch (error) {
    throw error;
  }
};

/**
 * Upvote a post
 * @param {string} postId - Post ID
 * @param {string} userId - User ID
 * @returns {Promise<void>}
 */
export const upvotePost = async (postId, userId) => {
  try {
    const postRef = doc(db, 'posts', postId);
    const upvotesRef = doc(db, 'posts', postId, 'upvotes', userId);
    
    const upvoteDoc = await getDoc(upvotesRef);
    
    if (upvoteDoc.exists()) {
      // Remove upvote
      await deleteDoc(upvotesRef);
      await updateDoc(postRef, {
        upvotes: increment(-1),
      });
    } else {
      // Add upvote
      await setDoc(upvotesRef, { userId, createdAt: serverTimestamp() });
      await updateDoc(postRef, {
        upvotes: increment(1),
      });
    }
  } catch (error) {
    throw error;
  }
};

/**
 * Get posts from a community
 * @param {string} communityId - Community ID
 * @param {string} sortBy - Sort order ('newest', 'top', 'trending')
 * @param {number} limitCount - Number of posts to fetch
 * @returns {Promise<Array>} Array of posts
 */
export const getCommunityPosts = async (communityId, sortBy = 'newest', limitCount = 20) => {
  try {
    let orderField = 'createdAt';
    if (sortBy === 'top') orderField = 'upvotes';
    
    const q = query(
      collection(db, 'posts'),
      where('communityId', '==', communityId),
      orderBy(orderField, 'desc'),
      limit(limitCount)
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    throw error;
  }
};

/**
 * Get posts from multiple communities (for home feed)
 * @param {Array<string>} communityIds - Array of community IDs
 * @param {number} limitCount - Number of posts to fetch
 * @returns {Promise<Array>} Array of posts
 */
export const getFeedPosts = async (communityIds, limitCount = 20) => {
  try {
    if (!communityIds || communityIds.length === 0) {
      return [];
    }

    // Firestore 'in' queries are limited to 10 items
    const chunks = [];
    for (let i = 0; i < communityIds.length; i += 10) {
      chunks.push(communityIds.slice(i, i + 10));
    }

    const allPosts = [];
    for (const chunk of chunks) {
      const q = query(
        collection(db, 'posts'),
        where('communityId', 'in', chunk),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );
      
      const snapshot = await getDocs(q);
      const posts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      allPosts.push(...posts);
    }

    // Sort all posts by date and limit
    return allPosts
      .sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds)
      .slice(0, limitCount);
  } catch (error) {
    throw error;
  }
};

// ============ COMMENTS ============

/**
 * Add a comment to a post
 * @param {string} postId - Post ID
 * @param {Object} commentData - Comment data
 * @returns {Promise<string>} Comment ID
 */
export const addComment = async (postId, commentData) => {
  try {
    const docRef = await addDoc(collection(db, 'posts', postId, 'comments'), {
      ...commentData,
      upvotes: 0,
      createdAt: serverTimestamp(),
    });

    // Increment post comment count
    await updateDoc(doc(db, 'posts', postId), {
      commentCount: increment(1),
    });

    return docRef.id;
  } catch (error) {
    throw error;
  }
};

/**
 * Delete a comment
 * @param {string} postId - Post ID
 * @param {string} commentId - Comment ID
 * @returns {Promise<void>}
 */
export const deleteComment = async (postId, commentId) => {
  try {
    await deleteDoc(doc(db, 'posts', postId, 'comments', commentId));
    
    // Decrement post comment count
    await updateDoc(doc(db, 'posts', postId), {
      commentCount: increment(-1),
    });
  } catch (error) {
    throw error;
  }
};

/**
 * Get comments for a post
 * @param {string} postId - Post ID
 * @returns {Promise<Array>} Array of comments
 */
export const getComments = async (postId) => {
  try {
    const q = query(
      collection(db, 'posts', postId, 'comments'),
      orderBy('createdAt', 'asc')
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    throw error;
  }
};

/**
 * Upvote a comment
 * @param {string} postId - Post ID
 * @param {string} commentId - Comment ID
 * @returns {Promise<void>}
 */
export const upvoteComment = async (postId, commentId) => {
  try {
    await updateDoc(doc(db, 'posts', postId, 'comments', commentId), {
      upvotes: increment(1),
    });
  } catch (error) {
    throw error;
  }
};

// ============ USER PROFILE ============

/**
 * Update user profile
 * @param {string} userId - User ID
 * @param {Object} updates - Profile updates
 * @returns {Promise<void>}
 */
export const updateUserProfile = async (userId, updates) => {
  try {
    await updateDoc(doc(db, 'users', userId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    throw error;
  }
};

/**
 * Get user profile
 * @param {string} userId - User ID
 * @returns {Promise<Object>} User data
 */
export const getUserProfile = async (userId) => {
  try {
    const docSnap = await getDoc(doc(db, 'users', userId));
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (error) {
    throw error;
  }
};

/**
 * Get user's posts
 * @param {string} userId - User ID
 * @param {number} limitCount - Number of posts to fetch
 * @returns {Promise<Array>} Array of posts
 */
export const getUserPosts = async (userId, limitCount = 20) => {
  try {
    const q = query(
      collection(db, 'posts'),
      where('authorId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    throw error;
  }
};

export { db, storage, onSnapshot, collection, query, where, orderBy, limit, doc };
