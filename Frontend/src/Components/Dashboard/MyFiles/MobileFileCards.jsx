import React, { useState } from 'react';
import FileCard from './mobile-parts/FileCard';
import CardPagination from './mobile-parts/CardPagination';
import '../../../css/Dashboard/MobileFileCards.css';

export default function MobileFileCards({ data, onCancel }) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  if (data.length === 0) return <div className="mobile-msg-empty">No files found.</div>;

  const totalPages = Math.ceil(data.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = data.slice(indexOfFirstItem, indexOfLastItem);

  const nextPage = () => setCurrentPage(p => Math.min(p + 1, totalPages));
  const prevPage = () => setCurrentPage(p => Math.max(p - 1, 1));

  return (
    <div className="mobile-cards-container">
      {currentItems.map((file) => (
        <FileCard 
          key={file.fileId} 
          file={file} 
          onCancel={onCancel} 
        />
      ))}

      <CardPagination 
        currentPage={currentPage}
        totalPages={totalPages}
        onPrev={prevPage}
        onNext={nextPage}
      />
    </div>
  );
}