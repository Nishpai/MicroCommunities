import { useAuth } from '../context/AuthContext';
import { useDocument } from '../hooks/useFirestore';
import CommunityCard from '../components/CommunityCard';
import Loader from '../components/Loader';
import { leaveCommunity } from '../firebase/db';
import { useState, useEffect } from 'react';

const MyCommunities = () => {
  const { currentUser, userData, refreshUserData } = useAuth();
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCommunities();
  }, [userData?.joinedCommunities]);

  const loadCommunities = async () => {
    if (!userData?.joinedCommunities || userData.joinedCommunities.length === 0) {
      setCommunities([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { getDocs, collection, query, where } = await import('../firebase/db');
      const { db } = await import('../firebase/db');
      
      // Fetch all joined communities
      const communitiesData = [];
      for (const communityId of userData.joinedCommunities) {
        const { getDoc, doc } = await import('firebase/firestore');
        const communityDoc = await getDoc(doc(db, 'communities', communityId));
        if (communityDoc.exists()) {
          communitiesData.push({ id: communityDoc.id, ...communityDoc.data() });
        }
      }
      
      setCommunities(communitiesData);
    } catch (error) {
      console.error('Error loading communities:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLeave = async (communityId) => {
    if (!currentUser) return;

    if (!window.confirm('Are you sure you want to leave this community?')) {
      return;
    }

    try {
      await leaveCommunity(communityId, currentUser.uid);
      await refreshUserData();
    } catch (error) {
      console.error('Error leaving community:', error);
      alert('Failed to leave community.');
    }
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">
            My Communities
          </h1>
          <p className="text-slate-600">
            Communities you're a member of
          </p>
        </div>

        {communities.length === 0 ? (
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
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            <h3 className="text-xl font-bold text-slate-800 mb-2">
              No communities yet
            </h3>
            <p className="text-slate-600 mb-6">
              Join some communities to see them here!
            </p>
            <a href="/discover" className="btn-primary">
              Discover Communities
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {communities.map((community) => (
              <CommunityCard
                key={community.id}
                community={community}
                onLeave={handleLeave}
                isMember={true}
                showJoinButton={true}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyCommunities;
