import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuth, signInWithPopup, GoogleAuthProvider, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { app } from '../firebase';
import styles from './LoginPage.module.css';

const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

const LoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleGoogleSignIn = () => {
    setError('');
    signInWithPopup(auth, googleProvider)
      .then((result) => navigate('/dashboard'))
      .catch((error) => setError(error.message));
  };

  const handleSignUp = (e) => {
    e.preventDefault();
    setError('');
    createUserWithEmailAndPassword(auth, email, password)
      .then((userCredential) => navigate('/dashboard'))
      .catch((error) => setError(error.message));
  };

  const handleSignIn = (e) => {
    e.preventDefault();
    setError('');
    signInWithEmailAndPassword(auth, email, password)
      .then((userCredential) => navigate('/dashboard'))
      .catch((error) => setError(error.message));
  };

  return (
    <div className={styles.container}>
      <div className={styles.authBox}>
        <h2>FINAL VERSION</h2> {/* <-- THE PROOF TEST */}
        <button 
          onClick={handleGoogleSignIn} 
          className={`${styles.button} ${styles.googleButton}`}
        >
          Sign in with Google
        </button>
        <p>OR</p>
        <form>
          <input 
            type="email" 
            placeholder="Email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={styles.input}
          />
          <input 
            type="password" 
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={styles.input}
          />
          {error && <p className={styles.error}>{error}</p>}
          <button onClick={handleSignIn} className={`${styles.button} ${styles.primaryButton}`}>Sign In</button>
          <button onClick={handleSignUp} className={`${styles.button} ${styles.secondaryButton}`}>Sign Up</button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;