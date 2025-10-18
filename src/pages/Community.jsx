import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDocument, useCommunityPosts } from '../hooks/useFirestore';
import PostCard from '../components/PostCard';
import CreatePostModal from '../components/CreatePostModal';
import Loader from '../components/Loader';
import { joinCommunity, leaveCommunity, deletePost } from '../firebase/db';
import { motion } from 'framer-motion';

const Community = () => {
  const { communityId } = useParams();
  const { currentUser, userData, refreshUserData } = useAuth();
  const { data: community, loading: communityLoading } = useDocument('communities', communityId);
  const [sortBy, setSortBy] = useState('newest');
  const { posts, loading: postsLoading } = useCommunityPosts(communityId, sortBy, 20);
  const [showCreatePost, setShowCreatePost] = useState(false);

  const isMember = userData?.joinedCommunities?.includes(communityId) || false;
  const isCreator = community?.creatorId === currentUser?.uid;

  const handleJoinLeave = async () => {
    if (!currentUser) return;

    try {
      if (isMember) {
        await leaveCommunity(communityId, currentUser.uid);
      } else {
        await joinCommunity(communityId, currentUser.uid);
      }
      await refreshUserData();
    } catch (error) {
      console.error('Error joining/leaving community:', error);
      alert('An error occurred. Please try again.');
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      await deletePost(postId, communityId);
    } catch (error) {
      console.error('Error deleting post:', error);
      alert('Failed to delete post.');
    }
  };

  if (communityLoading) {
    return <Loader fullScreen />;
  }

  if (!community) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-800 mb-2">
            Community not found
          </h2>
          <p className="text-slate-600 mb-6">
            This community doesn't exist or has been removed.
          </p>
          <a href="/discover" className="btn-primary">
            Discover Communities
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Community Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-slate-800 mb-2">
                {community.name}
              </h1>
              <p className="text-slate-600 mb-4">
                {community.description}
              </p>
              <div className="flex items-center space-x-6 text-sm text-slate-500">
                <span className="flex items-center">
                  <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  {community.memberCount || 0} members
                </span>
                <span className="flex items-center">
                  <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                  </svg>
                  {community.postCount || 0} posts
                </span>
              </div>
              {community.category && (
                <span className="inline-block mt-3 px-3 py-1 text-sm font-medium bg-primary-100 text-primary-700 rounded-full">
                  {community.category}
                </span>
              )}
            </div>

            <div className="flex items-center space-x-3">
              {currentUser && (
                <button
                  onClick={handleJoinLeave}
                  className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                    isMember
                      ? 'bg-gray-200 text-slate-700 hover:bg-gray-300'
                      : 'bg-primary-600 text-white hover:bg-primary-700'
                  }`}
                >
                  {isMember ? 'Leave' : 'Join'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Posts Section */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Create Post Button */}
        {isMember && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowCreatePost(true)}
            className="fixed bottom-8 right-8 bg-primary-600 text-white p-4 rounded-full shadow-lg hover:bg-primary-700 transition-colors z-30"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </motion.button>
        )}

        {/* Sort Options */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-slate-700">Sort by:</span>
            <div className="flex space-x-2">
              {['newest', 'top'].map((option) => (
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
        {postsLoading ? (
          <Loader />
        ) : posts.length === 0 ? (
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
                d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
              />
            </svg>
            <h3 className="text-xl font-bold text-slate-800 mb-2">
              No posts yet
            </h3>
            <p className="text-slate-600">
              {isMember
                ? 'Be the first to create a post in this community!'
                : 'Join this community to start posting.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onDelete={handleDeletePost}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create Post Modal */}
      <CreatePostModal
        isOpen={showCreatePost}
        onClose={() => setShowCreatePost(false)}
        communityId={communityId}
        communityName={community.name}
      />
    </div>
  );
};

export default Community;
