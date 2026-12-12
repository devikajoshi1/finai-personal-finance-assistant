import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { AlertCircle, Check, Lock, Mail, Sparkles, User } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth } from '../services/firebase';
import './Auth.css';

const perks = [
  'AI tags every expense for you',
  'Paste bank SMS, get transactions instantly',
  'Budgets and goals that warn you early',
];

function getSignupError(code){
    if(code === 'auth/email-already-in-use') return 'This email already has an account. Try logging in.';
    if(code === 'auth/invalid-email') return 'Please enter a valid email address.';
    if(code === 'auth/weak-password') return 'Please choose a strong password';
    if(code === 'auth/network-request-failed') return 'No internet connection. Please try again.';
    return 'Something went wrong .Please try again.';
}

function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if(name.trim() === ''){
        setError('Please enter your name.');
        return;
    }
    if(password.length < 8){
        setError('Password must be at least 8 characters.');
        return;
    }
    if(password !== confirm){
        setError('Passwords do not match.');
        return;
    }
    setLoading(true);
    try {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(result.user, {displayName: name.trim() });
        navigate('/');
    } catch (err) {
        setError(getSignupError(err.code));
    }finally{
        setLoading(false);
    }


    console.log('All good Signup with:', name, email, password, confirm);
  }

  return (
    <div className="auth">
      <section className="auth-brand">
        <div className="auth-logo">
          <span className="auth-logo-mark"><Sparkles size={18} /></span>
          FinAI
        </div>

        <div className="auth-brand-text">
          <h2>Start your money<br />journey in 2 minutes.</h2>
        </div>

        <ul className="perks">
          {perks.map((perk) => (
            <li key={perk} className="perk">
              <span className="perk-icon"><Check size={16} /></span>
              {perk}
            </li>
          ))}
        </ul>
      </section>

      <section className="auth-form-side">
        <form className="auth-form" onSubmit={handleSubmit}>
          <div>
            <h1>Create your account</h1>
            <p className="auth-sub">Free forever. No credit card needed.</p>
          </div>

          {error &&(
            <div className="alert-error" role="alert">
                <AlertCircle size={18} />
                {error}
            </div>
          )}

          <div className="field">
            <label htmlFor="name">Full name</label>
            <div className="input">
              <User size={20} />
              <input id="name" type="text" placeholder="Your name"
                value={name} onChange={(e) => setName(e.target.value)} />
            </div>
          </div>

          <div className="field">
            <label htmlFor="email">Email</label>
            <div className="input">
              <Mail size={20} />
              <input id="email" type="email" placeholder="you@example.com"
                value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <div className="input">
              <Lock size={20} />
              <input id="password" type="password" placeholder="At least 8 characters"
                value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
          </div>

          <div className="field">
            <label htmlFor="confirm">Confirm password</label>
            <div className="input">
              <Lock size={20} />
              <input id="confirm" type="password" placeholder="Re-enter password"
                value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
               {loading ? 'Creating account...' : 'Create account'}
          </button>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </form>
      </section>
    </div>
  );
}

export default Signup;