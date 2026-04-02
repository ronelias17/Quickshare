import React from 'react';
import { Users, ChevronDown, ChevronUp, Calendar } from 'lucide-react';
import FormatDate from '../../../../HelperFunctions/FormatDate';

const ItemHeader = ({ 
  groupName, 
  memberCount, 
  isExpanded, 
  isNew,
  updatedAt,
  onClick 
}) => {
  const displayTitle = isNew ? "Create New Group" : (groupName || "Unnamed Group");
  const iconColor = isNew ? "green" : "blue";

  return (
    <div 
      className="group-header-row" 
      onClick={onClick}
    >
      <div className="header-left">
        <div className={`icon-box ${iconColor}`}>
          <Users size={20} />
        </div>
        <div className="header-info">
          <div className="title-row">
            <h3 style={{ color: isNew ? '#2563eb' : '#1e293b' }}>
                {displayTitle}
            </h3>
            {updatedAt && (
              <span className="updated-badge">
                <Calendar size={12} /> {FormatDate(updatedAt)}
              </span>
            )}
          </div>
          {!isNew && (
            <div className="member-count">
              {memberCount} / 10 Members
            </div>
          )}
        </div>
      </div>
      {!isNew && (
        <div className="expand-btn">
          {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </div>
      )}
    </div>
  );
};

export default ItemHeader;
