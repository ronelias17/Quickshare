import React, { useState, useContext } from 'react';
import { Mail, Lock, Loader2 } from 'lucide-react';
import api from '../../HelperFunctions/api_wrapper';
import { UserContext } from '../../Context/UserContext';

const LoginForm = ({ onLoginSuccess, onRequireVerify }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { checkUser } = useContext(UserContext);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const data = await api.post('/api/Users/login', { email, password });

      localStorage.setItem('token', data.token);
      if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken);
      
      await checkUser(); 
      onLoginSuccess();
    } catch (err) {
      console.error(err);
      
      if (err.message?.includes("verify your email") || err.message?.includes("Email not verified")) {
        onRequireVerify(email);
      } else {
        setError(err.message === "Incorrect username or password." 
          ? "Invalid email or password." 
          : err.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <h2 className="auth-title">Sign In</h2>
      <form onSubmit={handleLogin}>
        <div className="input-group">
          <Mail className="input-icon" size={20} />
          <input className="auth-input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="input-group">
          <Lock className="input-icon" size={20} />
          <input className="auth-input" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>

        <button type="submit" className="primary-btn" disabled={isLoading}>
           {isLoading ? <Loader2 className="animate-spin"/> : "Sign In"}
        </button>
      </form>

      {error && (
        <div className="status-msg error">
          {error}
        </div>
      )}
    </>
  );
};

export default LoginForm;
