import React from 'react';
import { Trash2, Save, Loader2 } from 'lucide-react';

const FormFooter = ({ 
  isNew, 
  loading, 
  confirmDelete, 
  onCancel, 
  onDelete, 
  onSave 
}) => {
  return (
    <div className="group-footer">
      {isNew ? (
        <button onClick={onCancel} className="btn-secondary" type="button">
          Cancel
        </button>
      ) : (
        <button 
          onClick={onDelete} 
          className={`btn-danger ${confirmDelete ? 'confirm-state' : ''}`}
          type="button"
        >
          <Trash2 size={16} /> 
          {confirmDelete ? "Click again to confirm" : "Delete Group"}
        </button>
      )}
      
      <button 
        onClick={onSave} 
        className="btn-primary" 
        disabled={loading}
        type="button"
      >
        {loading ? (
          <Loader2 className="spin" size={18} />
        ) : (
          <>
            <Save size={18} /> Save Changes
          </>
        )}
      </button>
    </div>
  );
};

export default FormFooter;
