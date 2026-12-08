import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { RecaptchaVerifier } from 'firebase/auth';
import { auth } from '../firebase';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const { sendOtp, verifyOtp, token } = useAuth();
  const navigate = useNavigate();
  const recaptchaRef = useRef(null);
  const verifierRef  = useRef(null);

  const [countryCode, setCountryCode] = useState('+91');
  const [number,      setNumber]      = useState('');
  const [otp,         setOtp]         = useState('');
  const [step,        setStep]        = useState('phone');
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState('');
  const [confirmation,setConfirmation]= useState(null);

  const countries = [
    { code: '+91',  flag: '🇮🇳', name: 'India' },
    { code: '+1',   flag: '🇺🇸', name: 'USA' },
    { code: '+44',  flag: '🇬🇧', name: 'UK' },
    { code: '+61',  flag: '🇦🇺', name: 'Australia' },
    { code: '+971', flag: '🇦🇪', name: 'UAE' },
    { code: '+65',  flag: '🇸🇬', name: 'Singapore' },
    { code: '+60',  flag: '🇲🇾', name: 'Malaysia' },
    { code: '+1',   flag: '🇨🇦', name: 'Canada' },
    { code: '+49',  flag: '🇩🇪', name: 'Germany' },
    { code: '+33',  flag: '🇫🇷', name: 'France' },
    { code: '+81',  flag: '🇯🇵', name: 'Japan' },
    { code: '+86',  flag: '🇨🇳', name: 'China' },
    { code: '+7',   flag: '🇷🇺', name: 'Russia' },
    { code: '+55',  flag: '🇧🇷', name: 'Brazil' },
    { code: '+27',  flag: '🇿🇦', name: 'South Africa' },
    { code: '+92',  flag: '🇵🇰', name: 'Pakistan' },
    { code: '+880', flag: '🇧🇩', name: 'Bangladesh' },
    { code: '+94',  flag: '🇱🇰', name: 'Sri Lanka' },
    { code: '+977', flag: '🇳🇵', name: 'Nepal' },
  ];

  const fullPhone = `${countryCode}${number.replace(/^0+/, '')}`;

  useEffect(() => { if (token) navigate('/dashboard'); }, [token]);

  useEffect(() => {
    if (!verifierRef.current) {
      verifierRef.current = new RecaptchaVerifier(auth, recaptchaRef.current, { size: 'invisible' });
    }
    return () => { verifierRef.current = null; };
  }, []);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const result = await sendOtp(fullPhone, verifierRef.current);
      setConfirmation(result);
      setStep('otp');
    } catch (err) {
      setError(err.message || 'Failed to send OTP. Check the number and try again.');
    } finally { setLoading(false); }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await verifyOtp(confirmation, otp);
      navigate('/dashboard');
    } catch {
      setError('Incorrect OTP. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-layout">

      {/* ── Left panel ── */}
      <div className="auth-left">
        <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: '360px' }}>

          {/* Logo */}
          <div style={{ marginBottom: '40px' }}>
            <div style={lockIcon}>🔐</div>
            <h1 style={brandName}>Legacy Locker</h1>
            <p style={brandTagline}>
              For the words you never got<br />the chance to say.
            </p>
          </div>

          {/* Emotional hooks */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '40px' }}>
            {[
              { icon: '💌', line: 'A letter your daughter will read on her wedding day.' },
              { icon: '🎙️', line: 'Your voice, heard by someone who misses it.' },
              { icon: '📸', line: 'A photo that says everything you meant to say.' },
            ].map(f => (
              <div key={f.line} style={featureRow}>
                <div style={featureIcon}>{f.icon}</div>
                <div style={featureDesc}>{f.line}</div>
              </div>
            ))}
          </div>

          {/* Quote */}
          <div style={quoteBox}>
            <p style={quoteText}>"Some things are too important to leave unsaid."</p>
          </div>
        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="auth-right">
        <div style={formWrap} className="page-enter">

          <div style={{ marginBottom: '36px' }}>
            <h2 style={{ fontSize: '28px', marginBottom: '8px', color: 'var(--brand-dark)' }}>
              {step === 'phone' ? 'Welcome back 👋' : 'Enter your OTP'}
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.6 }}>
              {step === 'phone'
                ? 'Sign in with your phone number — no password needed.'
                : `We sent a 6-digit code to ${fullPhone}. Check your messages.`
              }
            </p>
          </div>

          {error && (
            <div style={errorBox} className="fade-enter">⚠️ {error}</div>
          )}

          {step === 'phone' ? (
            <form onSubmit={handleSendOtp}>
              <label className="label">Phone Number</label>
              {/* Country code + number input */}
              <div style={phoneRow}>
                <select
                  style={countrySelect}
                  value={countryCode}
                  onChange={e => setCountryCode(e.target.value)}
                >
                  {countries.map((c, i) => (
                    <option key={i} value={c.code}>
                      {c.flag} {c.code} {c.name}
                    </option>
                  ))}
                </select>
                <input
                  style={numberInput}
                  type="tel"
                  placeholder="98765 43210"
                  value={number}
                  onChange={e => setNumber(e.target.value.replace(/\D/g, ''))}
                  required
                />
              </div>
              <button className="btn btn-gold btn-full" type="submit" disabled={loading} style={{ marginTop: '20px' }}>
                {loading ? 'Sending OTP…' : 'Send OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp}>
              <label className="label">6-Digit OTP</label>
              <input
                className="input"
                style={{ marginBottom: '20px', fontSize: '22px', letterSpacing: '10px', textAlign: 'center', fontWeight: 700 }}
                type="text"
                inputMode="numeric"
                placeholder="• • • • • •"
                maxLength={6}
                value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g,''))}
                required
                autoFocus
              />
              <button className="btn btn-gold btn-full" type="submit" disabled={loading}>
                {loading ? 'Verifying…' : 'Verify and Sign In'}
              </button>
              <button
                type="button"
                style={backLink}
                onClick={() => { setStep('phone'); setOtp(''); setError(''); }}
              >
                Change number
              </button>
            </form>
          )}

          <div ref={recaptchaRef} />

          <p style={footerNote}>
            By signing in, your memories stay sealed until you choose to deliver them.
          </p>
        </div>
      </div>
    </div>
  );
}

const lockIcon    = { fontSize: '52px', marginBottom: '16px' };
const brandName   = { fontFamily: 'var(--font-heading)', fontSize: '32px', color: '#fff', marginBottom: '12px', letterSpacing: '-0.02em' };
const brandTagline= { fontSize: '17px', color: 'rgba(255,255,255,0.55)', lineHeight: 1.6 };
const featureRow  = { display: 'flex', gap: '14px', alignItems: 'flex-start' };
const featureIcon = { fontSize: '22px', marginTop: '2px', flexShrink: 0 };
const featureDesc = { fontSize: '15px', color: 'rgba(255,255,255,0.65)', lineHeight: 1.6, fontStyle: 'italic' };
const quoteBox    = { borderLeft: '2px solid rgba(201,168,76,0.5)', paddingLeft: '16px' };
const quoteText   = { fontSize: '13px', color: 'rgba(255,255,255,0.35)', lineHeight: 1.7, fontStyle: 'italic' };
const formWrap     = { width: '100%', maxWidth: '400px' };
const errorBox     = { background: '#fff0f0', border: '1px solid #fdc5c5', color: '#c0392b', padding: '12px 16px', borderRadius: 'var(--radius-md)', marginBottom: '20px', fontSize: '13px', lineHeight: 1.5 };
const backLink     = { display: 'block', textAlign: 'center', marginTop: '16px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '13px', width: '100%', padding: '8px', textDecoration: 'underline' };
const footerNote   = { marginTop: '32px', fontSize: '12px', color: 'var(--text-light)', textAlign: 'center', lineHeight: 1.6 };
const phoneRow     = { display: 'flex', gap: '0', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1.5px solid var(--border)', background: 'var(--bg)', transition: 'border-color 0.2s, box-shadow 0.2s' };
const countrySelect= { flexShrink: 0, width: '148px', padding: '12px 10px', border: 'none', borderRight: '1.5px solid var(--border)', background: 'var(--bg-hover)', fontFamily: 'var(--font-sans)', fontSize: '13px', color: 'var(--text)', outline: 'none', cursor: 'pointer', appearance: 'none', WebkitAppearance: 'none' };
const numberInput  = { flex: 1, padding: '12px 14px', border: 'none', background: 'transparent', fontFamily: 'var(--font-sans)', fontSize: '15px', color: 'var(--text)', outline: 'none' };