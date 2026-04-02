import React, { useState } from 'react';
import { Mail, Lock, User, Loader2 } from 'lucide-react'; 
import api from '../../HelperFunctions/api_wrapper';

const RegisterForm = ({ onRegisterSuccess }) => {
  const [formData, setFormData] = useState({ email: '', password: '', name: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    const nameRegex = /^[A-Za-z\s]+$/;
    if (!nameRegex.test(formData.name)) {
      setError('Name can only contain letters and spaces.');
      return;
    }

    setIsLoading(true);
    try {
      await api.post('/api/Users/register', {
        email: formData.email,
        password: formData.password,
        name: formData.name
      });

      onRegisterSuccess(formData.email);
    } catch (err) {
      console.log(err);
      if (err.message?.includes('already registered')) {
        setError('User Already Exists, Please Login');
      } else {
        setError(err.message || "Registration failed");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <h2 className="auth-title">Create Account</h2>
      <form onSubmit={handleRegister}>
         <div className="input-group">
           <User className="input-icon" size={20} />
           <input className="auth-input" name="name" placeholder="Full Name" onChange={handleChange} required />
         </div>
         <div className="input-group">
           <Mail className="input-icon" size={20} />
           <input className="auth-input" name="email" type="email" placeholder="Email" onChange={handleChange} required />
         </div>
         <div className="input-group">
           <Lock className="input-icon" size={20} />
           <input className="auth-input" name="password" type="password" placeholder="Password" onChange={handleChange} required />
         </div>
         
         <button type="submit" className="primary-btn" disabled={isLoading}>
           {isLoading ? <Loader2 className="animate-spin"/> : "Sign Up"}
         </button>
      </form>
      
      {error && <div className="status-msg error">{error}</div>}
    </>
  );
};

export default RegisterForm;
