import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUserProfile, getUserPosts, updateUserProfile, uploadImage } from '../firebase/db';
import PostCard from '../components/PostCard';
import Loader from '../components/Loader';
import { motion } from 'framer-motion';

const Profile = () => {
  const { userId } = useParams();
  const { currentUser, refreshUserData } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ displayName: '', bio: '' });
  const [avatarFile, setAvatarFile] = useState(null);
  const [updating, setUpdating] = useState(false);

  const isOwnProfile = currentUser?.uid === userId;

  useEffect(() => {
    loadProfile();
  }, [userId]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const [profileData, userPosts] = await Promise.all([
        getUserProfile(userId),
        getUserPosts(userId, 20),
      ]);
      
      setProfile(profileData);
      setPosts(userPosts);
      setEditData({
        displayName: profileData?.displayName || '',
        bio: profileData?.bio || '',
      });
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('Image size should be less than 2MB');
        return;
      }
      setAvatarFile(file);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!isOwnProfile || updating) return;

    setUpdating(true);
    try {
      const updates = {
        displayName: editData.displayName.trim(),
        bio: editData.bio.trim(),
      };

      // Upload new avatar if selected
      if (avatarFile) {
        const photoURL = await uploadImage(avatarFile, `avatars/${currentUser.uid}`);
        updates.photoURL = photoURL;
      }

      await updateUserProfile(currentUser.uid, updates);
      await refreshUserData();
      await loadProfile();
      setIsEditing(false);
      setAvatarFile(null);
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-800 mb-2">
            User not found
          </h2>
          <p className="text-slate-600">This user doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-sm p-8 mb-6"
        >
          <div className="flex items-start space-x-6">
            <div className="relative">
              <img
                src={
                  avatarFile
                    ? URL.createObjectURL(avatarFile)
                    : profile.photoURL || `https://ui-avatars.com/api/?name=${profile.displayName}&background=3b82f6&color=fff&size=128`
                }
                alt={profile.displayName}
                className="w-24 h-24 rounded-full border-4 border-primary-500"
              />
              {isEditing && (
                <label className="absolute bottom-0 right-0 bg-primary-600 text-white p-2 rounded-full cursor-pointer hover:bg-primary-700 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <div className="flex-1">
              {isEditing ? (
                <form onSubmit={handleUpdateProfile} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={editData.displayName}
                      onChange={(e) => setEditData({ ...editData, displayName: e.target.value })}
                      className="input-field"
                      maxLength={50}
                      disabled={updating}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Bio
                    </label>
                    <textarea
                      value={editData.bio}
                      onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                      className="input-field resize-none"
                      rows="3"
                      maxLength={200}
                      disabled={updating}
                      placeholder="Tell us about yourself..."
                    />
                  </div>
                  <div className="flex items-center space-x-3">
                    <button type="submit" disabled={updating} className="btn-primary">
                      {updating ? 'Saving...' : 'Save'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        setAvatarFile(null);
                        setEditData({
                          displayName: profile.displayName || '',
                          bio: profile.bio || '',
                        });
                      }}
                      disabled={updating}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-2">
                    <h1 className="text-2xl font-bold text-slate-800">
                      {profile.displayName}
                    </h1>
                    {isOwnProfile && (
                      <button
                        onClick={() => setIsEditing(true)}
                        className="btn-secondary text-sm"
                      >
                        Edit Profile
                      </button>
                    )}
                  </div>
                  <p className="text-slate-600 mb-3">@{profile.username}</p>
                  {profile.bio && (
                    <p className="text-slate-700 mb-4">{profile.bio}</p>
                  )}
                  <div className="flex items-center space-x-4 text-sm text-slate-500">
                    <span>
                      {profile.joinedCommunities?.length || 0} communities
                    </span>
                    <span>•</span>
                    <span>
                      Joined {new Date(profile.createdAt?.seconds * 1000).toLocaleDateString()}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </motion.div>

        {/* User's Posts */}
        <div>
          <h2 className="text-2xl font-bold text-slate-800 mb-4">
            Posts
          </h2>
          
          {posts.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
              <p className="text-slate-600">
                {isOwnProfile ? "You haven't posted anything yet." : 'No posts yet.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} showCommunity={true} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
