import React from 'react';
import ItemHeader from './ItemHeader';
import ItemForm from './ItemForm';

export default function GroupItem({ 
  group, 
  onSave, 
  onDelete, 
  isNew = false, 
  onCancelCreate,
  isExpanded, 
  onToggle   
}) {

  const handleHeaderClick = () => {
    if (isNew) return; 
    onToggle();
  };

  return (
    <div className={`group-item-card ${isExpanded ? 'expanded' : ''} ${isNew ? 'new-group-mode' : ''}`}>
      <ItemHeader 
        groupName={group.groupName}
        memberCount={group.members?.length || 0}
        isExpanded={isExpanded}
        isNew={isNew}
        updatedAt={group.updatedAt || group.lastModified}
        onClick={handleHeaderClick}
      />

      {isExpanded && (
        <ItemForm 
          group={group} 
          isNew={isNew} 
          onSave={onSave} 
          onDelete={onDelete} 
          onCancel={onCancelCreate} 
        />
      )}
    </div>
  );
}
