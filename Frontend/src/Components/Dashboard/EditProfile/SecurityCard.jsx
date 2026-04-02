import React, { useState, useEffect, useContext } from 'react';
import { UserContext } from '../../../Context/UserContext';
import api from '../../../HelperFunctions/api_wrapper';
import { Lock, CheckCircle, AlertTriangle } from 'lucide-react';

export default function SecurityCard() {
  const { user } = useContext(UserContext);
  const [passwords, setPasswords] = useState({ old: '', new: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  // Handle message auto-dismiss
  useEffect(() => {
    if (msg.text) {
      const timer = setTimeout(() => {
        setMsg({ type: '', text: '' });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [msg.text]);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });

    if (passwords.new !== passwords.confirm) {
        setMsg({ type: 'error', text: "New passwords don't match." });
        return;
    }

    setLoading(true);
    try {
      await api.put('/api/Users/me/password', { 
          currentPassword: passwords.old, 
          newPassword: passwords.new 
      });

      setMsg({ type: 'success', text: 'Password changed successfully.' });
      setPasswords({ old: '', new: '', confirm: '' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={cardStyle}>
      <div style={headerStyle}>
        <div style={iconBoxStyle('#f0fdf4', '#16a34a')}><Lock size={20} /></div>
        <div>
          <h3 style={{ margin: 0, fontSize: '1rem', color: '#1e293b' }}>Security</h3>
          <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>Change your password</p>
        </div>
      </div>

      {msg.text && <FeedbackMessage msg={msg} />}

      <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
        <div style={inputGroupStyle}>
            <label style={labelStyle}>Current Password</label>
            <input type="password" value={passwords.old} onChange={(e) => setPasswords({...passwords, old: e.target.value})} style={inputStyle} placeholder="••••••••" />
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div style={inputGroupStyle}>
                <label style={labelStyle}>New Password</label>
                <input type="password" value={passwords.new} onChange={(e) => setPasswords({...passwords, new: e.target.value})} style={inputStyle} placeholder="••••••••" />
            </div>
            <div style={inputGroupStyle}>
                <label style={labelStyle}>Confirm New</label>
                <input type="password" value={passwords.confirm} onChange={(e) => setPasswords({...passwords, confirm: e.target.value})} style={inputStyle} placeholder="••••••••" />
            </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" disabled={loading || !passwords.new} style={btnPrimaryStyle}>Update Password</button>
        </div>
      </form>
    </div>
  );
}

const cardStyle = { background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0' };
const headerStyle = { display: 'flex', alignItems: 'center', gap: '12px', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' };
const iconBoxStyle = (bg, color) => ({ width: '40px', height: '40px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: bg, color: color });
const inputGroupStyle = { display: 'flex', flexDirection: 'column', gap: '6px' };
const labelStyle = { fontSize: '13px', fontWeight: 600, color: '#334155' };
const inputStyle = { padding: '10px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '14px', outline: 'none', width: '100%', color: '#0f172a' };
const btnPrimaryStyle = { background: '#0f172a', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', fontSize: '14px', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' };

const FeedbackMessage = ({ msg }) => (
  <div style={{ padding: '10px', borderRadius: '6px', fontSize: '13px', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '8px', background: msg.type === 'success' ? '#dcfce7' : '#fee2e2', color: msg.type === 'success' ? '#166534' : '#991b1b' }}>
      {msg.type === 'success' ? <CheckCircle size={14}/> : <AlertTriangle size={14}/>} {msg.text}
  </div>
);