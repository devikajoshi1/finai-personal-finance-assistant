import { Lock, Mail, Sparkles, TrendingUp, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../services/firebase';
import "./Auth.css";

function getLoginError(code){
  if(code === 'auth/invalid-credential') return 'Incorrect email or password. Please try again.';
  if(code === 'auth/invalid-email') return 'Please enetr a valid email address.';
  if(code === 'auth/too-many-requests') return 'Too many attempts. Please wait a minute and try again.';
  if(code === 'auth/network-request-failed') return 'No internet connection. Please try again.';

  return 'Something went wrong. Please try again.';
}


function Login() {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();


    async function handleSubmit(e){
        e.preventDefault();
        setError('');

        if(email.trim() === '' || password === ''){
          setError('Please enter your email and password');
          return;
        }

        setLoading(true);

        try {
          await signInWithEmailAndPassword(auth, email, password);
          navigate('/');
        } catch (err) {
          setError(getLoginError(err.code));
        }finally{
          setLoading(false);
        }

        console.log('login with : ', email,password);
    }

  return (
    <div className="auth">
        <section className="auth-brand">
            <div className="auth-logo">
                <span className="auth-logo-mark"><Sparkles size={18} /></span>
                FinAI
            </div>

        <div className="auth-brand-text">
            <h2>Your money,<br />explained by AI. </h2>
            <p>Track spending, import bank SMS in one paste, and get monthly saving tips made just for you.</p>
        </div>

        <div className="auth-preview">
            <div className="preview-card">
                <div className="preview-top">
                    <span>Saved this month</span>
                    <span className="preview-icon"><TrendingUp size={18} /></span>
                </div>
                <div className="preview-value">₹12,400</div>
                <div className="preview-income">+18% vs October</div>
            </div>

        <div className="preview-card">
            <div className="preview-ai"><Sparkles size={16} /> AI tip</div>
            <p>You spent 32% more on food delivery. Cooking twice a week saves ~₹2,100.</p>
        </div>

        </div>

        </section>
      <section className="auth-form-side">
        <form className="auth-form" onSubmit={handleSubmit}>
          <div>
            <h1>Welcome back</h1>
            <p className="auth-sub">Log in to see your money at a glance.</p>
          </div>

          {error && (
            <div className="alert-error" role='alert'>
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <div className="field">
            <label htmlFor="email">Email</label>
            <div className="input">
              <Mail size={20} />
              <input id="email" type="email" placeholder="you@example.com" 
              value={email} 
              onChange={(e) =>setEmail(e.target.value)} />
            </div>
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <div className="input">
              <Lock size={20} />
              <input id="password" type="password" placeholder="••••••••" 
              value={password} 
              onChange={(e)=> setPassword(e.target.value)} />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Logging in..' : 'Log in'}
            </button>

          <p className="auth-switch">
            Don't have an account? <Link to="/signup">Sign up</Link>
          </p>
        </form>
      </section>
    </div>
  );
}

export default Login;