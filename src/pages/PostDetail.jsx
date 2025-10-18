import { useParams, Link } from 'react-router-dom';
import { useDocument } from '../hooks/useFirestore';
import { useAuth } from '../context/AuthContext';
import CommentSection from '../components/CommentSection';
import Loader from '../components/Loader';
import { upvotePost, deletePost } from '../firebase/db';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const PostDetail = () => {
  const { postId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { data: post, loading } = useDocument('posts', postId);
  const [isUpvoting, setIsUpvoting] = useState(false);

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate?.() || new Date(timestamp.seconds * 1000);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleUpvote = async () => {
    if (!currentUser || isUpvoting) return;

    setIsUpvoting(true);
    try {
      await upvotePost(postId, currentUser.uid);
    } catch (error) {
      console.error('Error upvoting post:', error);
    } finally {
      setIsUpvoting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;

    try {
      await deletePost(postId, post.communityId);
      navigate(`/community/${post.communityId}`);
    } catch (error) {
      console.error('Error deleting post:', error);
      alert('Failed to delete post.');
    }
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-800 mb-2">
            Post not found
          </h2>
          <p className="text-slate-600 mb-6">
            This post doesn't exist or has been removed.
          </p>
          <Link to="/" className="btn-primary">
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-sm p-6 mb-6"
        >
          {/* Community Link */}
          <Link
            to={`/community/${post.communityId}`}
            className="inline-flex items-center text-sm text-primary-600 hover:underline mb-4"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            c/{post.communityName}
          </Link>

          {/* Post Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-3">
              <img
                src={post.authorPhotoURL || `https://ui-avatars.com/api/?name=${post.authorName || 'User'}&background=random`}
                alt={post.authorName}
                className="w-12 h-12 rounded-full"
              />
              <div>
                <Link
                  to={`/profile/${post.authorId}`}
                  className="font-medium text-slate-800 hover:text-primary-600"
                >
                  {post.authorName}
                </Link>
                <p className="text-sm text-slate-500">
                  {formatDate(post.createdAt)}
                </p>
              </div>
            </div>

            {currentUser?.uid === post.authorId && (
              <button
                onClick={handleDelete}
                className="text-slate-400 hover:text-red-500 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            )}
          </div>

          {/* Post Content */}
          <h1 className="text-3xl font-bold text-slate-800 mb-4">
            {post.title}
          </h1>

          {post.body && (
            <p className="text-slate-700 text-lg mb-4 whitespace-pre-wrap">
              {post.body}
            </p>
          )}

          {post.imageURL && (
            <img
              src={post.imageURL}
              alt={post.title}
              className="w-full rounded-lg mb-4"
            />
          )}

          {/* Post Actions */}
          <div className="flex items-center space-x-6 pt-4 border-t border-gray-200">
            <button
              onClick={handleUpvote}
              disabled={isUpvoting}
              className="flex items-center space-x-2 text-slate-600 hover:text-primary-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
              </svg>
              <span className="font-medium text-lg">{post.upvotes || 0}</span>
              <span>Upvotes</span>
            </button>

            <div className="flex items-center space-x-2 text-slate-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
              </svg>
              <span>{post.commentCount || 0}</span>
              <span>Comments</span>
            </div>

            <button className="flex items-center space-x-2 text-slate-600 hover:text-primary-600 transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
              <span>Share</span>
            </button>
          </div>
        </motion.div>

        {/* Comments Section */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <CommentSection postId={postId} />
        </div>
      </div>
    </div>
  );
};

export default PostDetail;
