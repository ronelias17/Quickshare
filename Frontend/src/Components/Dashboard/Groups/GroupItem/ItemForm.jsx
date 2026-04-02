import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import MembersList from './FormParts/MembersList';
import FormFooter from './FormParts/FormFooter';

export default function ItemForm({ group, isNew, onSave, onDelete, onCancel }) {
  const [formData, setFormData] = useState({
    groupName: group.groupName || '',
    members: group.members && group.members.length > 0 ? group.members.map(m => ({ ...m })) : [{ name: '', email: '' }]
  });
  
  const [loading, setLoading] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const showTemporaryError = (msg) => {
    setValidationError(msg);
    setTimeout(() => {
      setValidationError('');
    }, 2000);
  };

  const handleMemberChange = (index, field, value) => {
    const newMembers = [...formData.members];
    
    if (field === 'name') {
        const onlyLetters = value.replace(/[^a-zA-Z\s]/g, '');
        newMembers[index][field] = onlyLetters;
    } else {
        newMembers[index][field] = value;
    }

    setFormData({ ...formData, members: newMembers });
    setValidationError('');
  };

  const addMemberLine = () => {
    if (formData.members.length >= 10) return;
    setFormData({ ...formData, members: [...formData.members, { name: '', email: '' }] });
  };

  const removeMemberLine = (index) => {
    const newMembers = formData.members.filter((_, i) => i !== index);
    setFormData({ ...formData, members: newMembers });
  };

  const handleSaveClick = async () => {
    setValidationError('');
    setConfirmDelete(false);

    if (!formData.groupName.trim()) {
      showTemporaryError("Group name is required.");
      return;
    }

    const validMembers = formData.members.filter(m => m.email.trim() !== '');
    
    if (validMembers.length === 0) {
      showTemporaryError("At least one member with an email is required.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    for (let member of validMembers) {
        if (!member.name.trim()) {
            showTemporaryError(`Please enter a name for the member: ${member.email}`);
            return;
        }
        if (!emailRegex.test(member.email)) {
            showTemporaryError(`Invalid email format for: ${member.email}`);
            return;
        }
    }

    setLoading(true);
    try {
      await onSave({ ...formData, members: validMembers });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = () => {
    if (confirmDelete) {
      onDelete(group.groupName);
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };

  return (
    <div className="group-body">
      <div className="form-section">
        <label>Group Name</label>
        <input 
          type="text" 
          className="modern-input"
          placeholder="e.g. Developers"
          value={formData.groupName}
          onChange={(e) => setFormData({...formData, groupName: e.target.value})}
          disabled={!isNew}
        />
      </div>

      <MembersList 
        members={formData.members}
        onMemberChange={handleMemberChange}
        onAddMember={addMemberLine}
        onRemoveMember={removeMemberLine}
      />

      {validationError && (
        <div className="validation-message">
          <AlertCircle size={16} /> {validationError}
        </div>
      )}

      <FormFooter 
        isNew={isNew}
        loading={loading}
        confirmDelete={confirmDelete}
        onCancel={onCancel}
        onDelete={handleDeleteClick}
        onSave={handleSaveClick}
      />
    </div>
  );
}
