import React from 'react';
import { FaFolderOpen } from 'react-icons/fa';

const EmptyState = ({ title = 'No items found', message = 'There are no records to display at this moment.', actionText, onAction, icon: Icon = FaFolderOpen }) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm max-w-lg mx-auto my-8">
      <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
        <Icon />
      </div>
      <h3 className="text-xl font-bold text-dark mb-2">{title}</h3>
      <p className="text-gray-500 text-sm mb-6 leading-relaxed">{message}</p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="bg-primary hover:bg-blue-900 text-white font-medium py-2.5 px-6 rounded-xl shadow-md shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98] text-sm"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
