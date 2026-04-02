import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const CardPagination = ({ 
  currentPage, 
  totalPages, 
  onPrev, 
  onNext 
}) => {
  if (totalPages <= 1) return null;

  return (
    <div className="mf-pagination">
      <button 
        onClick={onPrev} 
        disabled={currentPage === 1}
        className="mf-page-btn"
        type="button"
      >
        <ChevronLeft size={16} />
      </button>
      
      <span className="mf-page-info">
        Page {currentPage} of {totalPages}
      </span>

      <button 
        onClick={onNext} 
        disabled={currentPage === totalPages}
        className="mf-page-btn"
        type="button"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
};

export default CardPagination;
