import React from 'react';
import { FaTrophy } from 'react-icons/fa';

const LoadingSpinner = ({ text = 'Loading SportTrack data...' }) => {
  return (
    <div className="flex flex-col justify-center items-center py-16 px-4">
      <div className="relative flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-primary/20 border-t-accent rounded-full animate-spin"></div>
        <FaTrophy className="absolute text-primary text-xl" />
      </div>
      <p className="mt-4 text-gray-500 font-medium text-sm animate-pulse">{text}</p>
    </div>
  );
};

export default LoadingSpinner;
