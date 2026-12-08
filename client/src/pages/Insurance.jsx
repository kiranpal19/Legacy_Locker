import { useState, useEffect } from 'react';
import { linkPolicy, getStatus, testTrigger } from '../api';
import { useNavigate } from 'react-router-dom';

export default function Insurance() {
  const navigate = useNavigate();
  const [status,   setStatus]   = useState(null);
  const [policyId, setPolicyId] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [testing,  setTesting]  = useState(false);
  const [msg,      setMsg]      = useState('');
  const [err,      setErr]      = useState('');

  useEffect(() => {
    getStatus().then(r => setStatus(r.data)).catch(() => {});
  }, []);

  const handleLink = async (e) => {
    e.preventDefault();
    setLoading(true); setMsg(''); setErr('');
    try {
      await linkPolicy({ policyId });
      const r = await getStatus();
      setStatus(r.data);
      setMsg('Policy linked successfully!');
      setPolicyId('');
    } catch (e) {
      setErr(e.response?.data?.message || 'Failed to link policy.');
    } finally { setLoading(false); }
  };

  const handleTest = async () => {
    setTesting(true); setMsg(''); setErr('');
    try {
      await testTrigger();
      setMsg('Test delivery triggered — check nominee emails.');
    } catch (e) {
      setErr(e.response?.data?.message || 'Test trigger failed.');
    } finally { setTesting(false); }
  };

  return (
    <div style={page}>
      <button className="btn btn-ghost" style={backBtn} onClick={() => navigate('/dashboard')}>
        Back to Dashboard
      </button>

      {/* Header */}
      <div style={pageHeader}>
        <div>
          <h1 style={{ fontSize: '26px', marginBottom: '6px' }}>Insurance Integration</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.6, maxWidth: '500px' }}>
            Link your insurance policy so Legacy Locker automatically delivers your
            sealed memories to nominees when a death claim is settled.
          </p>
        </div>
      </div>

      {msg && <div className="fade-enter" style={successBox}>✅ {msg}</div>}
      {err && <div className="fade-enter" style={errBox}>⚠️ {err}</div>}

      {/* Status card */}
      <div className="card page-enter stagger-1" style={card}>
        <h3 style={cardTitle}>Policy Status</h3>
        <div style={statusRow}>
          <div style={statusItem}>
            <div style={statusLabel}>Status</div>
            <div style={statusVal}>
              {status === null ? '—' : status.linked
                ? <span className="badge badge-success">✓ Linked</span>
                : <span className="badge badge-muted">Not linked</span>
              }
            </div>
          </div>
          <div style={statusItem}>
            <div style={statusLabel}>Policy ID</div>
            <div style={statusVal}>{status?.policyId || '—'}</div>
          </div>
          <div style={statusItem}>
            <div style={statusLabel}>Trigger Event</div>
            <div style={statusVal}>CLAIM_SETTLED webhook</div>
          </div>
        </div>
      </div>

      {/* Link form */}
      <div className="card page-enter stagger-2" style={card}>
        <h3 style={cardTitle}>Link a Policy</h3>
        <p style={cardDesc}>Enter the policy ID provided by your insurance company.</p>
        <form onSubmit={handleLink} style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <label className="label">Policy ID</label>
            <input
              className="input"
              placeholder="e.g. LIC-2024-ABC123"
              value={policyId}
              onChange={e => setPolicyId(e.target.value)}
              required
            />
          </div>
          <button className="btn btn-gold" type="submit" disabled={loading} style={{ flexShrink: 0 }}>
            {loading ? 'Linking…' : '🔗 Link Policy'}
          </button>
        </form>
      </div>

      {/* Dev test */}
      <div className="card page-enter stagger-4" style={{ ...card, borderColor: '#f5c842' }}>
        <h3 style={{ ...cardTitle, color: 'var(--warning-text)' }}>⚠️ Test Delivery</h3>
        <p style={cardDesc}>Simulate a claim settlement and instantly deliver all your "on death" memories to nominees — use this during your demo to see the full delivery in action.</p>
        <button className="btn" style={testBtn} onClick={handleTest} disabled={testing}>
          {testing ? 'Triggering…' : '🚀 Trigger Test Delivery'}
        </button>
      </div>
    </div>
  );
}

const page       = { minHeight: '100vh', background: 'var(--bg)', padding: '28px 32px', maxWidth: '720px', margin: '0 auto' };
const backBtn    = { marginBottom: '20px', fontSize: '13px', padding: '8px 14px' };
const pageHeader = { marginBottom: '28px' };
const successBox = { background: 'var(--success-bg)', color: 'var(--success)', padding: '12px 16px', borderRadius: 'var(--radius-md)', marginBottom: '16px', fontSize: '14px', fontWeight: 500 };
const errBox     = { background: '#fff0f0', color: '#c0392b', border: '1px solid #fdc5c5', borderRadius: 'var(--radius-md)', padding: '12px 16px', marginBottom: '16px', fontSize: '14px' };
const card       = { padding: '24px', marginBottom: '16px' };
const cardTitle  = { fontSize: '16px', fontWeight: 600, marginBottom: '6px', color: 'var(--brand-dark)' };
const cardDesc   = { fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px', lineHeight: 1.5 };
const statusRow  = { display: 'flex', gap: '32px', flexWrap: 'wrap', marginTop: '16px' };
const statusItem = { display: 'flex', flexDirection: 'column', gap: '6px' };
const statusLabel= { fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' };
const statusVal  = { fontSize: '15px', fontWeight: 500, color: 'var(--brand-dark)' };
const stepRow    = { display: 'flex', gap: '14px', alignItems: 'flex-start' };
const stepNum    = { width: '26px', height: '26px', borderRadius: '50%', background: 'var(--brand-gold-dim)', border: '1px solid var(--brand-gold)', color: 'var(--brand-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700, flexShrink: 0, marginTop: '2px' };
const codeStyle  = { background: 'var(--bg)', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontFamily: 'monospace', color: 'var(--brand-dark)', border: '1px solid var(--border)' };
const testBtn    = { background: 'var(--warning-bg)', color: 'var(--warning-text)', border: '1px solid #f5c842', borderRadius: 'var(--radius-md)', padding: '10px 20px', fontWeight: 600, fontSize: '14px', cursor: 'pointer' };
