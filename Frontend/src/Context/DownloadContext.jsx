import React, { createContext, useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import api from '../HelperFunctions/api_wrapper';

export const DownloadContext = createContext();

export const DownloadProvider = ({ children }) => {
  const { fileId } = useParams(); 
  const [fileData, setFileData] = useState(null);
  const [status, setStatus] = useState('loading'); // loading, ready, downloading, error, expired
  const [errorMsg, setErrorMsg] = useState('');
  const [pin, setPin] = useState('');

  const fetchFileMetadata = useCallback(async () => {
    try {
      const data = await api.get(`/api/Files/metadata/${fileId}`);
      setFileData(data);
      setStatus('ready');
    } catch (err) {
      if (err.status === 410) {
        setStatus('expired');
      } else if (err.status === 404) {
        setStatus('error');
        setErrorMsg("File not found.");
      } else {
        setStatus('error');
        setErrorMsg(err.message || "Failed to load file.");
      }
    }
  }, [fileId]);

  useEffect(() => {
    if (fileId) fetchFileMetadata();
  }, [fileId, fetchFileMetadata]);

  const handleDownload = async () => {
    if (!fileData) return;
    
    if (fileData.isPinLocked && pin.length !== 4) {
      setErrorMsg("Please enter the 4-digit PIN.");
      return;
    }

    setStatus('downloading');
    setErrorMsg('');

    try {
      const payload = fileData.isPinLocked ? { pinCode: pin } : {};
      const data = await api.post(`/api/Files/download/verify/${fileId}`, payload);

      // Trigger Browser Download
      window.location.href = data.downloadUrl;

      setTimeout(async () => {
          await fetchFileMetadata(); 
      }, 500);

    } catch (err) {
      if (err.status === 401) {
        setStatus('ready');
        setErrorMsg("Incorrect PIN code.");
      } else if (err.status === 403 || err.status === 410) {
        setStatus('expired'); 
      } else {
        setStatus('error');
        setErrorMsg(err.message || "Download failed.");
      }
    }
  };

  return (
    <DownloadContext.Provider value={{
      fileData, status, errorMsg, pin, setPin, handleDownload, fileId
    }}>
      {children}
    </DownloadContext.Provider>
  );
};
