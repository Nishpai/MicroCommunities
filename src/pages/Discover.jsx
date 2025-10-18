import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTrendingCommunities } from '../hooks/useFirestore';
import CommunityCard from '../components/CommunityCard';
import Loader from '../components/Loader';
import { joinCommunity, leaveCommunity, createCommunity } from '../firebase/db';
import { motion } from 'framer-motion';

const Discover = () => {
  const { currentUser, userData, refreshUserData } = useAuth();
  const { communities, loading } = useTrendingCommunities(20);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
  });
  const [creating, setCreating] = useState(false);

  const handleJoin = async (communityId) => {
    if (!currentUser) return;

    try {
      await joinCommunity(communityId, currentUser.uid);
      await refreshUserData();
    } catch (error) {
      console.error('Error joining community:', error);
      alert('Failed to join community.');
    }
  };

  const handleLeave = async (communityId) => {
    if (!currentUser) return;

    try {
      await leaveCommunity(communityId, currentUser.uid);
      await refreshUserData();
    } catch (error) {
      console.error('Error leaving community:', error);
      alert('Failed to leave community.');
    }
  };

  const handleCreateCommunity = async (e) => {
    e.preventDefault();
    if (!currentUser || creating) return;

    setCreating(true);
    try {
      await createCommunity({
        name: formData.name.trim(),
        description: formData.description.trim(),
        category: formData.category.trim() || 'General',
        creatorId: currentUser.uid,
      });

      setFormData({ name: '', description: '', category: '' });
      setShowCreateModal(false);
      await refreshUserData();
    } catch (error) {
      console.error('Error creating community:', error);
      alert('Failed to create community. The name might already be taken.');
    } finally {
      setCreating(false);
    }
  };

  const isMember = (communityId) => {
    return userData?.joinedCommunities?.includes(communityId) || false;
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 mb-2">
              Discover Communities
            </h1>
            <p className="text-slate-600">
              Find and join communities that match your interests
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Create Community</span>
          </button>
        </div>

        {/* Communities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {communities.map((community) => (
            <CommunityCard
              key={community.id}
              community={community}
              onJoin={handleJoin}
              onLeave={handleLeave}
              isMember={isMember(community.id)}
            />
          ))}
        </div>

        {communities.length === 0 && (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
            <p className="text-slate-600">No communities found. Create the first one!</p>
          </div>
        )}
      </div>

      {/* Create Community Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={() => !creating && setShowCreateModal(false)}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative bg-white rounded-2xl shadow-xl max-w-lg w-full p-6"
          >
            <h2 className="text-2xl font-bold text-slate-800 mb-4">
              Create Community
            </h2>

            <form onSubmit={handleCreateCommunity} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Community Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Pixel Artists"
                  className="input-field"
                  required
                  disabled={creating}
                  maxLength={50}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Description *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Tell us what this community is about..."
                  className="input-field resize-none"
                  rows="4"
                  required
                  disabled={creating}
                  maxLength={500}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Category
                </label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="e.g., Art, Technology, Gaming (optional)"
                  className="input-field"
                  disabled={creating}
                  maxLength={30}
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  disabled={creating}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="btn-primary"
                >
                  {creating ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Discover;
