import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import LoginForm from '../Components/UserForms/LoginForm';
import VerificationForm from '../Components/UserForms/VerificationForm';
import '../css/Auth.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [showVerify, setShowVerify] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleLoginSuccess = () => {
    navigate('/');
  };

  const handleRequireVerify = (loginEmail) => {
    setEmail(loginEmail);
    setShowVerify(true);
    setMessage('Please verify your email to continue.');
  };

  const handleVerifySuccess = () => {
    setShowVerify(false);
    setMessage('✅ Account verified! Please log in.');
  };

  return (
    <div className="auth-container">
      <div className="auth-wrapper">
        <div className="brand-side">
           <h1>Welcome Back.</h1>
        </div>

        <div className="form-side">
          {showVerify ? (
            <VerificationForm 
              email={email}
              onVerifySuccess={handleVerifySuccess}
              onCancel={() => setShowVerify(false)} 
            />
          ) : (
            <>
              <LoginForm 
                onLoginSuccess={handleLoginSuccess}
                onRequireVerify={handleRequireVerify}
              />

              {message && (
                <div className="status-msg success">
                  {message}
                </div>
              )}

              <div className="footer-text">
                Don't have an account? <Link to="/register" className="secondary-link">Create one</Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}