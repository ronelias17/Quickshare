import React from 'react';
import { UserPlus } from 'lucide-react';
import MemberRow from './MemberRow';

const MembersList = ({ 
  members, 
  onMemberChange, 
  onAddMember, 
  onRemoveMember 
}) => {
  const canAdd = members.length < 10;
  const canRemove = members.length > 1;

  return (
    <div className="form-section">
      <div className="section-header">
        <label>Members ({members.length}/10)</label>
      </div>
      
      <div className="members-stack">
        {members.map((member, idx) => (
          <MemberRow 
            key={idx}
            member={member}
            index={idx}
            onMemberChange={onMemberChange}
            onRemoveMember={onRemoveMember}
            showRemove={canRemove}
          />
        ))}
      </div>

      {canAdd && (
        <button 
          onClick={onAddMember} 
          className="add-member-link"
          type="button"
        >
          <UserPlus size={16} /> Add another member
        </button>
      )}
    </div>
  );
};

export default MembersList;
