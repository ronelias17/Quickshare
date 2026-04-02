import React, { useState, useEffect, useContext } from 'react';
import { UserContext } from '../../../Context/UserContext';
import api from '../../../HelperFunctions/api_wrapper';
import { User, Save, CheckCircle, AlertTriangle } from 'lucide-react';

export default function UserProfileCard() {
  const { user, setUser } = useContext(UserContext);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    if (user?.name) setName(user.name);
  }, [user]);

  // Handle message auto-dismiss
  useEffect(() => {
    if (msg.text) {
      const timer = setTimeout(() => {
        setMsg({ type: '', text: '' });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [msg.text]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg({ type: '', text: '' });

    const nameRegex = /^[A-Za-z\s]+$/;
    if (!nameRegex.test(name)) {
      setMsg({ type: 'error', text: 'Name can only contain letters and spaces.' });
      setLoading(false);
      return;
    }

    try {
      await api.put('/api/Users/me', { name });
      
      setUser(prev => ({ ...prev, name: name })); // Update global context
      setMsg({ type: 'success', text: 'Profile updated.' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={cardStyle}>
      <div style={headerStyle}>
        <div style={iconBoxStyle('#eff6ff', '#2563eb')}><User size={20} /></div>
        <div>
          <h3 style={{ margin: 0, fontSize: '1rem', color: '#1e293b' }}>Public Profile</h3>
          <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>Update your personal information</p>
        </div>
      </div>

      {msg.text && <FeedbackMessage msg={msg} />}

      <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
        <div style={inputGroupStyle}>
          <label style={labelStyle}>Full Name</label>
          <input 
            type="text" value={name} onChange={(e) => setName(e.target.value)}
            style={inputStyle} placeholder="John Doe"
          />
        </div>
        
        <div style={inputGroupStyle}>
          <label style={labelStyle}>Email Address</label>
          <input 
            type="email" value={user?.email || ''} disabled 
            style={{ ...inputStyle, background: '#f8fafc', color: '#94a3b8', cursor: 'not-allowed' }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" disabled={loading} style={btnPrimaryStyle}>
            <Save size={16} /> Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}

// --- SHARED STYLES ---
const cardStyle = { background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0' };
const headerStyle = { display: 'flex', alignItems: 'center', gap: '12px', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' };
const iconBoxStyle = (bg, color) => ({ width: '40px', height: '40px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: bg, color: color });
const inputGroupStyle = { display: 'flex', flexDirection: 'column', gap: '6px' };
const labelStyle = { fontSize: '13px', fontWeight: 600, color: '#334155' };
const inputStyle = { padding: '10px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '14px', outline: 'none', width: '100%', color: '#0f172a' };
const btnPrimaryStyle = { background: '#0f172a', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', fontSize: '14px', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' };

const FeedbackMessage = ({ msg }) => (
  <div style={{
      padding: '10px', borderRadius: '6px', fontSize: '13px', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '8px',
      background: msg.type === 'success' ? '#dcfce7' : '#fee2e2',
      color: msg.type === 'success' ? '#166534' : '#991b1b'
  }}>
      {msg.type === 'success' ? <CheckCircle size={14}/> : <AlertTriangle size={14}/>} {msg.text}
  </div>
);