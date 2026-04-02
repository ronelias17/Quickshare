import React, { createContext, useState, useContext, useEffect } from 'react';
import { UserContext } from './UserContext'; 
import { FRONTEND_URL } from '../HelperFunctions/app_config';
import api from '../HelperFunctions/api_wrapper';
import FormatDate from '../HelperFunctions/FormatDate';

export const UploadContext = createContext();

export const UploadProvider = ({ children }) => {
  const { user } = useContext(UserContext);
  
  // --- STATE ---
  const [selectedFile, setSelectedFile] = useState(null);
  const [status, setStatus] = useState('idle'); 
  const [errorMessage, setErrorMessage] = useState('');
  const [uploadResult, setUploadResult] = useState(null);
  
  // Settings
  const [expiry, setExpiry] = useState('1h');
  const [maxDownloads, setMaxDownloads] = useState(1);
  const [isUnlimited, setIsUnlimited] = useState(false);
  const [pin, setPin] = useState('');
  const [isPinActive, setIsPinActive] = useState(false);
  
  // Groups
  const [userGroups, setUserGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState('');

  // --- ACTIONS ---

  // 1. Fetch Groups
  useEffect(() => {
    if (user && user.token) {
        fetchGroups();
    }
  }, [user]); 

  const fetchGroups = async () => {
    try {
      const data = await api.get('/api/Groups');
      setUserGroups(data.groups || data || []);
    } catch (err) {
      console.error("Failed to fetch groups", err);
    }
  };

  // 2. Select File
  const handleFileSelect = (file) => {
    if (!file) return;
    const limit = user ? 500 * 1024 * 1024 : 50 * 1024 * 1024;
    
    if (file.size > limit) {
      setErrorMessage(`File too large. Limit is ${user ? '500MB' : '50MB'}.`);
      return;
    }
    setErrorMessage('');
    setSelectedFile(file);
    setStatus('idle');
  };

  // 3. Upload Logic
  const handleUpload = async () => {
    if (!selectedFile) return;
    setStatus('initiating');
    setErrorMessage('');

    try {
      const endpoint = user ? '/api/Files/upload/user' : '/api/Files/upload';
      
      const payload = {
        filename: selectedFile.name,
        fileType: selectedFile.type,
        fileSize: selectedFile.size,
        timeLimit: expiry,
        maxDownloads: isUnlimited ? -1 : parseInt(maxDownloads), 
        ...(isPinActive && pin ? { pinCode: pin } : {}),
        ...(selectedGroup ? { groupName: selectedGroup } : {})
      };

      const initData = await api.post(endpoint, payload);

      setStatus('uploading');
      
      const formData = new FormData();
      formData.append('file', selectedFile);

      // Note: For binary streams, we use api.put with FormData
      await api.put(`/api/Files/upload/stream/${initData.fileId}`, formData);

      setUploadResult({
        fileId: initData.fileId,
        // Updated to use the correct FRONTEND_URL
        downloadLink: `${FRONTEND_URL}/index.html#/download/${initData.fileId}`,
        expiresAt: FormatDate(initData.expiresAt)
      });
      setStatus('success');

    } catch (err) {
      console.error(err);
      setStatus('error');
      setErrorMessage(err.message || 'Unknown upload error');
    }
  };

  const resetUpload = () => {
    setSelectedFile(null);
    setStatus('idle');
    setUploadResult(null);
    setPin('');
    setIsPinActive(false);
  };

  return (
    <UploadContext.Provider value={{
      user,
      selectedFile, handleFileSelect,
      status, errorMessage, uploadResult, handleUpload, resetUpload,
      settings: {
        expiry, setExpiry,
        maxDownloads, setMaxDownloads,
        isUnlimited, setIsUnlimited,
        pin, setPin, isPinActive, setIsPinActive,
        userGroups, selectedGroup, setSelectedGroup
      }
    }}>
      {children}
    </UploadContext.Provider>
  );
};
