import React from 'react';
import { Plus } from 'lucide-react';

const Header = ({ 
  count, 
  limit = 5, 
  isCreating, 
  onCreateClick 
}) => {
  const isFull = count >= limit;

  return (
    <div className="groups-header-modern">
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h2>My Groups</h2>
          <span className={`limit-badge ${isFull ? 'full' : ''}`}>
            {count} / {limit}
          </span>
        </div>
        <p>Manage your distribution lists</p>
      </div>

      {!isCreating && !isFull && (
        <button className="btn-new-group" onClick={onCreateClick}>
          <Plus size={18} /> New Group
        </button>
      )}
    </div>
  );
};

export default Header;
