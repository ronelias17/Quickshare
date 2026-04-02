import React, { useState } from 'react';
import { KeyRound, Loader2 } from 'lucide-react';
import api from '../../HelperFunctions/api_wrapper';

const VerificationForm = ({ email, onVerifySuccess, onCancel }) => {
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    setIsLoading(true); setMessage(''); setIsError(false);
    
    try {
      await api.post('/api/Users/verify', { email, code });

      setMessage('✅ Verified! Redirecting to login...');
      setTimeout(() => {
        onVerifySuccess(); 
      }, 1500);
    } catch (error) {
      setIsError(true);
      setMessage(error.message || "Verification failed");
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setMessage(''); setIsError(false);
    try {
      await api.post('/api/Users/resend-code', { email });
      setMessage('New code sent! Check your email.');
    } catch (error) {
      setIsError(true);
      setMessage(error.message || "Failed to resend code");
    }
  };

  return (
    <div className="verification-container">
      <h2 className="auth-title">Verify Email</h2>
      <p className="auth-subtitle">Enter code sent to <strong>{email}</strong></p>

      <form onSubmit={handleVerify}>
        <div className="input-group">
          <KeyRound className="input-icon" size={20} />
          <input 
            className="auth-input" 
            placeholder="6-digit Code" 
            value={code} 
            onChange={(e) => setCode(e.target.value)} 
            required 
          />
        </div>

        <button type="submit" className="primary-btn" disabled={isLoading}>
          {isLoading ? <span style={{display:'flex', justifyContent:'center', gap:'8px'}}><Loader2 className="animate-spin"/> Verifying...</span> : "Verify Account"}
        </button>

        <div style={{ marginTop: '1rem', display:'flex', justifyContent:'space-between', fontSize: '0.9rem' }}>
          <button type="button" onClick={handleResend} className="secondary-link" style={{background:'none', border:'none', cursor:'pointer'}}>
            Resend Code
          </button>
          
          {onCancel && (
            <button type="button" onClick={onCancel} className="secondary-link" style={{background:'none', border:'none', cursor:'pointer'}}>
              Back
            </button>
          )}
        </div>
      </form>

      {message && <div className={`status-msg ${isError ? 'error' : 'success'}`}>{message}</div>}
    </div>
  );
};

export default VerificationForm;