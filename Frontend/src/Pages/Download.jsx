import React, { useContext } from 'react';
import { DownloadProvider, DownloadContext } from '../Context/DownloadContext';
import DownloadCard from '../Components/Download/DownloadCard';
import StatusView from '../Components/Download/StatusViews';
import '../css/Download.css';

const DownloadContent = () => {
  const { status } = useContext(DownloadContext);

  if (status === 'ready' || status === 'downloading') {
    return <DownloadCard />;
  }

  return <StatusView />;
};

export default function Download() {
  return (
    <DownloadProvider>
      <DownloadContent />
    </DownloadProvider>
  );
}