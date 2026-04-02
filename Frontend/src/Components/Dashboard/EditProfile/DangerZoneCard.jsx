import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserContext } from '../../../Context/UserContext';
import api from '../../../HelperFunctions/api_wrapper';
import { ShieldAlert, Trash2, X, AlertTriangle } from 'lucide-react';
import NotificationBubble from '../../NotificationBubble';
import '../../../css/Dashboard/DangerZone.css';

export default function DangerZoneCard() {
  const { user, logout } = useContext(UserContext);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [deleteInput, setDeleteInput] = useState('');

  const [notification, setNotification] = useState({ message: '', type: '' });

  const showNotification = (message, type) => {
    setNotification({ message, type });
  };

  const handleFinalDelete = async () => {
    if (deleteInput !== 'DELETE') {
      showNotification("Please type DELETE exactly to confirm.", "error");
      return;
    }

    setLoading(true);
    try {
      await api.delete('/api/Users/me');
      showNotification("Account deleted successfully. Goodbye.", "success");

      setTimeout(async () => {
        await logout();
        navigate('/');
      }, 2000);

    } catch (err) {
      showNotification("Failed to delete: " + err.message, "error");
      setLoading(false);
    }
  };

  const cancelDelete = () => {
    setIsConfirming(false);
    setDeleteInput('');
    setNotification({ message: '', type: '' });
  };

  return (
    <>
      {notification.message && (
        <NotificationBubble
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification({ message: '', type: '' })}
        />
      )}

      <div className="danger-card">

        {/* Header */}
        <div className="danger-header">
          <div className="danger-icon-box">
            <ShieldAlert size={20} />
          </div>
          <div className="danger-title">
            <h3>Danger Zone</h3>
            <p>Irreversible account actions</p>
          </div>
        </div>

        {/* Action Area */}
        <div className="danger-action-container">

          {/* Default View */}
          {!isConfirming ? (
            <>
              <div className="danger-text">
                <strong>Delete Account</strong>
                <p>Permanently remove your account and all files.</p>
              </div>
              <button onClick={() => setIsConfirming(true)} className="btn-danger">
                <Trash2 size={14} /> Delete
              </button>
            </>
          ) : (
            /* Confirmation Input View */
            <div className="confirm-wrapper">
              <div className="confirm-label">
                <AlertTriangle size={16} />
                <span>Type <strong>DELETE</strong> to confirm</span>
              </div>

              <div className="confirm-input-group">
                <input
                  type="text"
                  className="danger-input"
                  placeholder="DELETE"
                  value={deleteInput}
                  onChange={(e) => setDeleteInput(e.target.value)}
                  disabled={loading}
                />

                <button
                  onClick={handleFinalDelete}
                  disabled={loading || deleteInput !== 'DELETE'}
                  className="btn-danger"
                  style={{ opacity: deleteInput === 'DELETE' ? 1 : 0.5 }}
                >
                  {loading ? 'Deleting...' : 'Confirm'}
                </button>

                <button onClick={cancelDelete} disabled={loading} className="btn-cancel">
                  <X size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}