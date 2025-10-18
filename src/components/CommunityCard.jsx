import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const CommunityCard = ({ community, onJoin, onLeave, isMember, showJoinButton = true }) => {
  const handleAction = (e) => {
    e.preventDefault();
    if (isMember) {
      onLeave?.(community.id);
    } else {
      onJoin?.(community.id);
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="card p-6"
    >
      <Link to={`/community/${community.id}`}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-slate-800 mb-2">
              {community.name}
            </h3>
            <p className="text-sm text-slate-600 mb-4 line-clamp-2">
              {community.description}
            </p>
            
            <div className="flex items-center space-x-4 text-sm text-slate-500">
              <span className="flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {community.memberCount || 0} members
              </span>
              <span className="flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                </svg>
                {community.postCount || 0} posts
              </span>
            </div>

            {community.category && (
              <span className="inline-block mt-3 px-3 py-1 text-xs font-medium bg-primary-100 text-primary-700 rounded-full">
                {community.category}
              </span>
            )}
          </div>

          {showJoinButton && (
            <button
              onClick={handleAction}
              className={`ml-4 px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                isMember
                  ? 'bg-gray-200 text-slate-700 hover:bg-gray-300'
                  : 'bg-primary-600 text-white hover:bg-primary-700'
              }`}
            >
              {isMember ? 'Leave' : 'Join'}
            </button>
          )}
        </div>
      </Link>
    </motion.div>
  );
};

export default CommunityCard;
