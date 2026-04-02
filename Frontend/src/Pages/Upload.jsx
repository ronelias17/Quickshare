import React, { useContext } from 'react';
import { UploadProvider, UploadContext } from '../Context/UploadContext';
import FileDropZone from '../Components/Upload/FileDropZone';
import SettingsPanel from '../Components/Upload/UploadSettingsPanel';
import SuccessView from '../Components/Upload/successView';
import '../css/Upload.css';

// 1. The Inner Content handles the "Success vs Form" check
const UploadContent = () => {
  const { status } = useContext(UploadContext);

  if (status === 'success') {
    return <SuccessView />;
  }

  return (
    <div className="upload-container">
      <div className="upload-grid">
        <FileDropZone />
        <SettingsPanel />
      </div>
    </div>
  );
};

// 2. The Main Component wraps everything in the Provider
export default function Upload() {
  return (
    <UploadProvider>
      <UploadContent />
    </UploadProvider>
  );
}