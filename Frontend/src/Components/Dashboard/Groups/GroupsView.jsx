import React, { useState, useEffect, useContext } from 'react';
import { UserContext } from '../../../Context/UserContext';
import GroupItem from './GroupItem/GroupItem';
import NotificationBubble from '../../NotificationBubble';
import DashboardStatus from '../Common/DashboardStatus';
import Header from './Layout/Header';
import EmptyState from './Layout/EmptyState';
import '../../../css/Dashboard/Groups.css';

import api from '../../../HelperFunctions/api_wrapper';

export default function GroupsView() {
  const { user } = useContext(UserContext);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  // ACCORDION STATE
  const [expandedGroupName, setExpandedGroupName] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  // Notification State
  const [notification, setNotification] = useState({ message: '', type: '' });

  const showMessage = (message, type = 'success') => {
    setNotification({ message, type });
  };

  // --- API ---
  const fetchGroups = async () => {
    try {
      setLoading(true);
      const data = await api.get('/api/Groups');
      setGroups(data.groups || data || []); 
    } catch (e) {
      console.error(e);
      showMessage("Failed to fetch groups", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (user?.token) fetchGroups(); }, [user]);

  const handleCreateClick = () => {
    setExpandedGroupName(null);
    setIsCreating(true);
  };

  const handleToggleGroup = (groupName) => {
    setExpandedGroupName(prev => prev === groupName ? null : groupName);
    setIsCreating(false);
  };

  const handleSave = async (payload) => {
    const validNameRegex = /^[a-zA-Z0-9\s]+$/;
    if (!payload.groupName || !validNameRegex.test(payload.groupName)) {
      showMessage("Group name can only contain letters, numbers, and spaces.", "error");
      return;
    }

    try {
      await api.put('/api/Groups', payload);
      await fetchGroups();
      setIsCreating(false);
      setExpandedGroupName(null);
      showMessage("Group saved successfully!", "success");
    } catch (e) {
      showMessage("Failed to save group.", "error");
    }
  };

  const handleDelete = async (name) => {
    try {
      await api.delete(`/api/Groups/${encodeURIComponent(name)}`);
      setGroups(prev => prev.filter(g => g.groupName !== name));
      showMessage(`Deleted group "${name}"`, "success");
    } catch (e) {
      showMessage("Error deleting group.", "error");
    }
  };

  if (loading && groups.length === 0) {
    return (
        <DashboardStatus 
            loading={loading} 
            title="Loading Groups..."
            message="Syncing your distribution lists."
        />
    );
  }

  return (
    <div className="groups-container-modern">
      {notification.message && (
        <NotificationBubble
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification({ message: '', type: '' })}
        />
      )}

      <Header 
        count={groups.length}
        isCreating={isCreating}
        onCreateClick={handleCreateClick}
      />

      <div className="groups-list">
        {/* CREATE NEW FORM */}
        {isCreating && (
          <GroupItem
            isNew={true}
            group={{ members: [] }}
            onSave={handleSave}
            onCancelCreate={() => setIsCreating(false)}
            isExpanded={true}
          />
        )}

        {/* EXISTING GROUPS */}
        {groups.map(group => (
          <GroupItem
            key={group.groupName}
            group={group}
            onSave={handleSave}
            onDelete={handleDelete}
            isExpanded={expandedGroupName === group.groupName}
            onToggle={() => handleToggleGroup(group.groupName)}
          />
        ))}

        {!isCreating && groups.length === 0 && (
          <EmptyState onCreateClick={handleCreateClick} />
        )}
      </div>
    </div>
  );
}