import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom'; 
import RegisterForm from '../Components/UserForms/RegisterForm';
import VerificationForm from '../Components/UserForms/VerificationForm';
import '../css/Auth.css'; 

const Register = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [step, setStep] = useState(1); 

  const handleRegisterSuccess = (registeredEmail) => {
    setEmail(registeredEmail);
    setStep(2);
  };

  return (
    <div className="auth-container">
      <div className="auth-wrapper">
        <div className="brand-side">
          <h1>Join Us.</h1>
        </div>

        <div className="form-side">
          {step === 1 ? (
            <>
              <RegisterForm onRegisterSuccess={handleRegisterSuccess} />
              
              <div className="footer-text">
                Already have an account? <Link to="/login" className="secondary-link">Log in</Link>
              </div>
            </>
          ) : (
            <VerificationForm 
              email={email} 
              onVerifySuccess={() => navigate('/login')}
            />
          )}
        </div>
      </div>
    </div>
  );
};
export default Register;