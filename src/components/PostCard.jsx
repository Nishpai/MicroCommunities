import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { upvotePost } from '../firebase/db';
import { useAuth } from '../context/AuthContext';
import { useUpvoteStatus } from '../hooks/useFirestore';

const PostCard = ({ post, showCommunity = false, onDelete }) => {
  const { currentUser } = useAuth();
  const [isUpvoting, setIsUpvoting] = useState(false);
  const { hasUpvoted } = useUpvoteStatus(post.id, currentUser?.uid);

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate?.() || new Date(timestamp.seconds * 1000);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const handleUpvote = async (e) => {
    e.preventDefault();
    if (!currentUser || isUpvoting) return;

    setIsUpvoting(true);
    try {
      await upvotePost(post.id, currentUser.uid);
    } catch (error) {
      console.error('Error upvoting post:', error);
    } finally {
      setIsUpvoting(false);
    }
  };

  const handleDelete = async (e) => {
    e.preventDefault();
    if (window.confirm('Are you sure you want to delete this post?')) {
      onDelete?.(post.id);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-5"
    >
      <Link to={`/post/${post.id}`}>
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-3">
            <img
              src={post.authorPhotoURL || `https://ui-avatars.com/api/?name=${post.authorName || 'User'}&background=random`}
              alt={post.authorName}
              className="w-10 h-10 rounded-full"
            />
            <div>
              <p className="font-medium text-slate-800">{post.authorName}</p>
              <div className="flex items-center space-x-2 text-xs text-slate-500">
                {showCommunity && post.communityName && (
                  <>
                    <span className="text-primary-600 hover:underline">
                      c/{post.communityName}
                    </span>
                    <span>•</span>
                  </>
                )}
                <span>{formatDate(post.createdAt)}</span>
              </div>
            </div>
          </div>

          {currentUser?.uid === post.authorId && (
            <button
              onClick={handleDelete}
              className="text-slate-400 hover:text-red-500 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>

        {/* Content */}
        <h2 className="text-xl font-bold text-slate-800 mb-2 hover:text-primary-600 transition-colors">
          {post.title}
        </h2>
        
        {post.body && (
          <p className="text-slate-700 mb-3 line-clamp-3">
            {post.body}
          </p>
        )}

        {post.imageURL && (
          <img
            src={post.imageURL}
            alt={post.title}
            className="w-full rounded-lg mb-3 max-h-96 object-cover"
          />
        )}

        {/* Footer */}
        <div className="flex items-center space-x-6 text-slate-600">
          <button
            onClick={handleUpvote}
            disabled={isUpvoting}
            className={`flex items-center space-x-1 transition-colors ${
              hasUpvoted ? 'text-primary-600' : 'hover:text-primary-600'
            }`}
          >
            <svg
              className={`w-5 h-5 ${hasUpvoted ? 'fill-current' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
            </svg>
            <span className="font-medium">{post.upvotes || 0}</span>
          </button>

          <div className="flex items-center space-x-1">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
            </svg>
            <span>{post.commentCount || 0} comments</span>
          </div>

          <button className="flex items-center space-x-1 hover:text-primary-600 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
            </svg>
            <span>Share</span>
          </button>
        </div>
      </Link>
    </motion.div>
  );
};

export default PostCard;
