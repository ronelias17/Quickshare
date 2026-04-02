import React from 'react';
import { Users } from 'lucide-react';

const EmptyState = ({ onCreateClick }) => {
  return (
    <div className="empty-placeholder">
      <Users size={40} />
      <p>You don't have any groups yet.</p>
      <button onClick={onCreateClick} type="button">
        Create One
      </button>
    </div>
  );
};

export default EmptyState;
