import React, { useEffect, useState, useContext } from 'react';
import { Shield, TrendingUp, FileText, Settings, Users } from 'lucide-react';
import StatsView from '../Components/Dashboard/UserStats/UserStatsView';
import FilesView from '../Components/Dashboard/MyFiles/FilesView';
import EditProfileView from '../Components/Dashboard/EditProfile/EditProfileView';
import GroupsView from '../Components/Dashboard/Groups/GroupsView';
import AdminView from '../Components/Dashboard/Admin/AdminStatsView';
import { UserContext } from '../Context/UserContext';
import { useNavigate, useParams } from 'react-router-dom';
import '../css/Dashboard/Dashboard.css';

export default function Dashboard() {
  const { user } = useContext(UserContext);
  const [activeTab, setActiveTab] = useState('stats');

  const navigate = useNavigate();
  const { tab } = useParams();

  const tabMapping = {
    'overview': 'stats',
    'myfiles': 'files',
    'profile': 'edit',
    'groups': 'groups',
    'admin': 'admin'
  };

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }

    if (tab === 'admin' && !user.isAdmin) {
      navigate('/dashboard/overview', { replace: true });
      return;
    }

    if (!tab) {
      navigate('/dashboard/overview', { replace: true });
    } else if (tabMapping[tab]) {
      setActiveTab(tabMapping[tab]);
    } else {
      navigate('/dashboard/overview', { replace: true });
    }

  }, [user, navigate, tab]);
  
  if (!user) return null;

  // Helper to click buttons
  const handleTabClick = (urlPath) => {
    navigate(`/dashboard/${urlPath}`);
  };

  return (
    <div className="dashboard-container">
      {/* 1. Mini Navigation Header */}
      <div className="dashboard-header">

        <div className="dashboard-tabs">
          {user.isAdmin && (          
            <button
              className={activeTab === 'admin' ? 'active' : ''}
              onClick={() => handleTabClick('admin')} 
            >
              <Shield size={18} /> Admin
            </button>
          )}

          <button
            className={activeTab === 'stats' ? 'active' : ''}
            onClick={() => handleTabClick('overview')}
          >
            <TrendingUp size={18} /> Overview
          </button>

          <button
            className={activeTab === 'files' ? 'active' : ''}
            onClick={() => handleTabClick('myfiles')}
          >
            <FileText size={18} /> My Files
          </button>

          <button
            className={activeTab === 'edit' ? 'active' : ''}
            onClick={() => handleTabClick('profile')}
          >
            <Settings size={18} /> Edit Profile
          </button>

          <button
            className={activeTab === 'groups' ? 'active' : ''}
            onClick={() => handleTabClick('groups')}
          >
            <Users size={18} /> Groups
          </button>
        </div>
      </div>

      {/* 2. Dynamic Content Area */}
      <div className="dashboard-content">
        {activeTab === 'stats' && <StatsView />}
        {activeTab === 'files' && <FilesView />}
        {activeTab === 'edit' && <EditProfileView />}
        {activeTab === 'groups' && <GroupsView />}
        {activeTab === 'admin' && user.isAdmin && <AdminView />}
      </div>
    </div>
  );
}