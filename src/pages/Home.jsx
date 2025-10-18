import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useFeedPosts } from '../hooks/useFirestore';
import PostCard from '../components/PostCard';
import Loader from '../components/Loader';
import { deletePost } from '../firebase/db';

const Home = () => {
  const { userData } = useAuth();
  const [sortBy, setSortBy] = useState('newest');
  const { posts, loading, error } = useFeedPosts(userData?.joinedCommunities || [], 20);

  const handleDeletePost = async (postId) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    try {
      await deletePost(postId, post.communityId);
    } catch (error) {
      console.error('Error deleting post:', error);
      alert('Failed to delete post.');
    }
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">
            Your Feed
          </h1>
          <p className="text-slate-600">
            Posts from communities you've joined
          </p>
        </div>

        {/* Sort Options */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-slate-700">Sort by:</span>
            <div className="flex space-x-2">
              {['newest', 'top', 'trending'].map((option) => (
                <button
                  key={option}
                  onClick={() => setSortBy(option)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    sortBy === option
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-slate-700 hover:bg-gray-200'
                  }`}
                >
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Posts */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {posts.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
            <svg
              className="w-16 h-16 mx-auto text-slate-300 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
              />
            </svg>
            <h3 className="text-xl font-bold text-slate-800 mb-2">
              No posts yet
            </h3>
            <p className="text-slate-600 mb-6">
              Join some communities to see posts in your feed!
            </p>
            <a
              href="/discover"
              className="inline-block btn-primary"
            >
              Discover Communities
            </a>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                showCommunity={true}
                onDelete={handleDeletePost}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
