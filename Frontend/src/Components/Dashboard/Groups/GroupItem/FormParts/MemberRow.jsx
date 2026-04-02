import React from 'react';
import { Trash2 } from 'lucide-react';

const MemberRow = ({ 
  member, 
  index, 
  onMemberChange, 
  onRemoveMember, 
  showRemove 
}) => {
  return (
    <div className="member-row-modern">
      <input 
        type="text" 
        placeholder="Name (Letters only)" 
        className="modern-input name"
        value={member.name}
        onChange={(e) => onMemberChange(index, 'name', e.target.value)}
      />
      <input 
        type="email" 
        placeholder="Email" 
        className="modern-input email"
        value={member.email}
        onChange={(e) => onMemberChange(index, 'email', e.target.value)}
      />
      {showRemove && (
        <button onClick={() => onRemoveMember(index)} className="icon-btn delete-row">
          <Trash2 size={16} />
        </button>
      )}
    </div>
  );
};

export default MemberRow;
