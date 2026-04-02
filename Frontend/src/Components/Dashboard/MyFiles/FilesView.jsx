import React, { useState, useEffect, useContext, useCallback } from 'react';
import { UserContext } from '../../../Context/UserContext';
import FilesTable from './FilesTable';
import MobileFileCards from './MobileFileCards';
import { CheckCircle, Ban, Hourglass, Clock } from 'lucide-react';
import api from '../../../HelperFunctions/api_wrapper';
import FormatBytes from '../../../HelperFunctions/FormatBytes';
import FormatDate from '../../../HelperFunctions/FormatDate';
import DashboardStatus from '../Common/DashboardStatus';

export default function FilesView() {
  const { user } = useContext(UserContext);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false); // Track error state

  const getFileStatus = (file) => {
    const now = Math.floor(Date.now() / 1000);
    if (file.status === 'CANCELED') return { label: 'Canceled', color: '#fee2e2', text: '#991b1b', icon: <Ban size={14} /> };
    if (file.status === 'PENDING') return { label: 'Pending', color: '#ffedd5', text: '#9a3412', icon: <Hourglass size={14} /> };
    if (file.downloadsMax !== -1 && file.downloadsCurrent >= file.downloadsMax) return { label: 'Finished', color: '#e0f2fe', text: '#0369a1', icon: <CheckCircle size={14} /> };
    if (file.fileExpiresAt < now) return { label: 'Expired', color: '#f1f5f9', text: '#64748b', icon: <Clock size={14} /> };
    return { label: 'Active', color: '#dcfce7', text: '#166534', icon: <CheckCircle size={14} /> };
  };

  const calculateTimeLeft = (file, statusLabel) => {
    if (statusLabel !== 'Active') return null;
    const now = Math.floor(Date.now() / 1000);
    const diff = file.fileExpiresAt - now;
    if (diff <= 0) return null;

    const hours = Math.floor(diff / 3600);
    const minutes = Math.floor((diff % 3600) / 60);

    if (hours > 24) return `${Math.floor(hours / 24)} days`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes} mins`;
  };

  // --- DATA FETCHING 
  const fetchFiles = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await api.get('/api/Files/user');
      const processedFiles = (data.files || [])
        .sort((a, b) => b.uploadDate - a.uploadDate)
        .map(file => {
          const statusObj = getFileStatus(file);
          return {
            ...file,
            formattedSize: FormatBytes(file.fileSize),
            formattedDate: FormatDate(file.uploadDate),
            statusObj: statusObj,
            timeLeft: calculateTimeLeft(file, statusObj.label),
            isActive: statusObj.label === 'Active' || statusObj.label === 'Pending',
            ext: file.filename.split('.').pop().slice(0, 3)
          };
        });

      setFiles(processedFiles);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial Fetch
  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  // --- ACTIONS ---
  const handleCancel = async (fileId) => {
    setFiles(prev => prev.map(file => file.fileId === fileId ? {
      ...file,
      status: 'CANCELED',
      statusObj: { label: 'Canceled', color: '#fee2e2', text: '#991b1b', icon: <Ban size={14} /> },
      isActive: false,
      timeLeft: null,
    } : file));

    try {
      await api.delete(`/api/Files/${fileId}`);
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  // --- STYLE INJECTION FOR RESPONSIVENESS ---
  const mobileStyles = `
    @media (max-width: 768px) {
      .desktop-view { display: none !important; }
      .mobile-view { display: flex !important; }
    }
    @media (min-width: 769px) {
      .desktop-view { display: block !important; }
      .mobile-view { display: none !important; }
    }
  `;

  // Handle Loading/Error States globally
  if (loading || error) {
    return (
        <DashboardStatus 
            loading={loading} 
            error={error} 
            onRetry={fetchFiles} 
            title={loading ? "Loading Files..." : "Unable to load files"}
            message={loading ? "Syncing your data from the cloud." : "Something went wrong while fetching your list."}
        />
    );
  }

  return (
    <div style={{ background: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
      <style>{mobileStyles}</style>
      <h2 style={{ fontSize: '1.25rem', color: '#1e293b', fontWeight: 700, marginBottom: '15px' }}>
        My Files ({files.length})
      </h2>

      {/* Render Table on Desktop */}
      <div className="desktop-view">
        <FilesTable data={files} loading={loading} onCancel={handleCancel} />
      </div>

      {/* Render Cards on Mobile */}
      <div className="mobile-view" style={{ flexDirection: 'column', gap: '10px' }}>
        <MobileFileCards data={files} onCancel={handleCancel} />
      </div>
    </div>
  );
}