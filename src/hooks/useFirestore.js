import { useState, useEffect } from 'react';
import { onSnapshot, collection, query, where, orderBy, limit, doc } from '../firebase/db';
import { db } from '../firebase/db';

/**
 * Custom hook for real-time Firestore queries
 * @param {Function} queryFn - Function that returns a Firestore query
 * @returns {Object} { data, loading, error }
 */
export const useFirestoreQuery = (queryFn) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!queryFn) {
      setLoading(false);
      return;
    }

    try {
      const q = queryFn();
      
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const results = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          }));
          setData(results);
          setLoading(false);
          setError(null);
        },
        (err) => {
          console.error('Firestore query error:', err);
          setError(err.message);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch (err) {
      console.error('Error setting up query:', err);
      setError(err.message);
      setLoading(false);
    }
  }, [queryFn]);

  return { data, loading, error };
};

/**
 * Custom hook for fetching a single document with real-time updates
 * @param {string} collectionName - Firestore collection name
 * @param {string} documentId - Document ID
 * @returns {Object} { data, loading, error }
 */
export const useDocument = (collectionName, documentId) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!collectionName || !documentId) {
      setLoading(false);
      return;
    }

    const docRef = doc(db, collectionName, documentId);

    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists()) {
          setData({ id: docSnap.id, ...docSnap.data() });
        } else {
          setData(null);
        }
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('Document fetch error:', err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [collectionName, documentId]);

  return { data, loading, error };
};

/**
 * Custom hook for fetching posts from a community with real-time updates
 * @param {string} communityId - Community ID
 * @param {string} sortBy - Sort order ('newest', 'top', 'trending')
 * @param {number} limitCount - Number of posts to fetch
 * @returns {Object} { posts, loading, error }
 */
export const useCommunityPosts = (communityId, sortBy = 'newest', limitCount = 20) => {
  const queryFn = () => {
    if (!communityId) return null;
    
    let orderField = 'createdAt';
    if (sortBy === 'top') orderField = 'upvotes';
    
    return query(
      collection(db, 'posts'),
      where('communityId', '==', communityId),
      orderBy(orderField, 'desc'),
      limit(limitCount)
    );
  };

  const { data: posts, loading, error } = useFirestoreQuery(queryFn);

  return { posts, loading, error };
};

/**
 * Custom hook for fetching comments from a post with real-time updates
 * @param {string} postId - Post ID
 * @returns {Object} { comments, loading, error }
 */
export const useComments = (postId) => {
  const queryFn = () => {
    if (!postId) return null;
    
    return query(
      collection(db, 'posts', postId, 'comments'),
      orderBy('createdAt', 'asc')
    );
  };

  const { data: comments, loading, error } = useFirestoreQuery(queryFn);

  return { comments, loading, error };
};

/**
 * Custom hook for fetching trending communities
 * @param {number} limitCount - Number of communities to fetch
 * @returns {Object} { communities, loading, error }
 */
export const useTrendingCommunities = (limitCount = 10) => {
  const queryFn = () => {
    return query(
      collection(db, 'communities'),
      orderBy('memberCount', 'desc'),
      limit(limitCount)
    );
  };

  const { data: communities, loading, error } = useFirestoreQuery(queryFn);

  return { communities, loading, error };
};

/**
 * Custom hook for fetching feed posts from joined communities
 * @param {Array<string>} communityIds - Array of community IDs
 * @param {number} limitCount - Number of posts to fetch per community
 * @returns {Object} { posts, loading, error }
 */
export const useFeedPosts = (communityIds, limitCount = 20) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!communityIds || communityIds.length === 0) {
      setPosts([]);
      setLoading(false);
      return;
    }

    // Firestore 'in' queries are limited to 10 items
    const chunks = [];
    for (let i = 0; i < communityIds.length; i += 10) {
      chunks.push(communityIds.slice(i, i + 10));
    }

    const unsubscribes = [];
    const allPosts = new Map();

    try {
      chunks.forEach((chunk) => {
        const q = query(
          collection(db, 'posts'),
          where('communityId', 'in', chunk),
          orderBy('createdAt', 'desc'),
          limit(limitCount)
        );

        const unsubscribe = onSnapshot(
          q,
          (snapshot) => {
            snapshot.docs.forEach((doc) => {
              allPosts.set(doc.id, { id: doc.id, ...doc.data() });
            });

            // Convert Map to Array and sort by date
            const postsArray = Array.from(allPosts.values()).sort(
              (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)
            );

            setPosts(postsArray.slice(0, limitCount));
            setLoading(false);
            setError(null);
          },
          (err) => {
            console.error('Feed posts error:', err);
            setError(err.message);
            setLoading(false);
          }
        );

        unsubscribes.push(unsubscribe);
      });

      return () => {
        unsubscribes.forEach(unsubscribe => unsubscribe());
      };
    } catch (err) {
      console.error('Error setting up feed query:', err);
      setError(err.message);
      setLoading(false);
    }
  }, [communityIds?.join(','), limitCount]);

  return { posts, loading, error };
};

/**
 * Custom hook for checking if user has upvoted a post
 * @param {string} postId - Post ID
 * @param {string} userId - User ID
 * @returns {Object} { hasUpvoted, loading }
 */
export const useUpvoteStatus = (postId, userId) => {
  const [hasUpvoted, setHasUpvoted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!postId || !userId) {
      setLoading(false);
      return;
    }

    const upvoteRef = doc(db, 'posts', postId, 'upvotes', userId);

    const unsubscribe = onSnapshot(
      upvoteRef,
      (docSnap) => {
        setHasUpvoted(docSnap.exists());
        setLoading(false);
      },
      (err) => {
        console.error('Error checking upvote status:', err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [postId, userId]);

  return { hasUpvoted, loading };
};
