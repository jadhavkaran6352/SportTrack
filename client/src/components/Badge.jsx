import React from 'react';

const Badge = ({ status }) => {
  const getStyles = () => {
    switch (status?.toLowerCase()) {
      case 'live':
        return 'bg-red-500/10 text-red-500 border-red-500/20 animate-pulse';
      case 'upcoming':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'ongoing':
        return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'completed':
        return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
      case 'active':
        return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'inactive':
        return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'postponed':
        return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'cancelled':
        return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      default:
        return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStyles()}`}>
      {status === 'Live' && <span className="w-1.5 h-1.5 mr-1.5 bg-red-500 rounded-full animate-ping"></span>}
      {status || 'Unknown'}
    </span>
  );
};

export default Badge;
