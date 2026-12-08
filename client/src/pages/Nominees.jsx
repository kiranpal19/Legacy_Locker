import { useState, useEffect } from 'react';
import { getNominees, addNominee, deleteNominee, verifyNominee } from '../api';
import { useNavigate } from 'react-router-dom';

export default function Nominees() {
  const navigate = useNavigate();
  const [nominees, setNominees] = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [form, setForm] = useState({ name: '', relation: '', phone: '', email: '', birthDate: '' });
  const [showForm, setShowForm] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => { getNominees().then(r => setNominees(r.data)).catch(() => {}); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await addNominee(form);
      setNominees(p => [res.data.nominee, ...p]);
      setForm({ name: '', relation: '', phone: '', email: '', birthDate: '' });
      setShowForm(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add nominee');
    } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this nominee?')) return;
    await deleteNominee(id);
    setNominees(p => p.filter(n => n._id !== id));
  };

  const handleVerify = async (id) => {
    const res = await verifyNominee(id);
    setNominees(p => p.map(n => n._id === id ? res.data.nominee : n));
  };

  const initial = (name) => name?.[0]?.toUpperCase() || '?';
  const avatarColors = ['#4a90d9','#c9a84c','#7c5cbf','#2e9e6b','#e24b4a'];

  return (
    <div style={page}>
      <button className="btn btn-ghost" style={backBtn} onClick={() => navigate('/dashboard')}>
        Back to Dashboard
      </button>

      {/* Header */}
      <div style={pageHeader}>
        <div>
          <h1 style={{ fontSize: '26px', marginBottom: '6px' }}>Nominees</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            People who will receive your sealed memories.
          </p>
        </div>
        <button className="btn btn-gold" onClick={() => setShowForm(o => !o)}>
          {showForm ? '✕ Cancel' : '➕ Add Nominee'}
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <div className="card fade-enter" style={formCard}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '20px', color: 'var(--brand-dark)' }}>
            New Nominee
          </h3>
          <form onSubmit={handleAdd}>
            <div style={formGrid}>
              <div>
                <label className="label">Full Name</label>
                <input className="input" placeholder="Priya Sharma"
                  value={form.name} onChange={e => set('name', e.target.value)} required />
              </div>
              <div>
                <label className="label">Relation</label>
                <input className="input" placeholder="Daughter, Son, Spouse…"
                  value={form.relation} onChange={e => set('relation', e.target.value)} required />
              </div>
              <div>
                <label className="label">Phone Number</label>
                <input className="input" placeholder="+91 98765 43210"
                  value={form.phone} onChange={e => set('phone', e.target.value)} required />
              </div>
              <div>
                <label className="label">Email Address</label>
                <input className="input" type="email" placeholder="they@example.com"
                  value={form.email} onChange={e => set('email', e.target.value)} />
              </div>
              <div>
                <label className="label">Date of Birth <span style={optional}>(for age-18 trigger)</span></label>
                <input className="input" type="date"
                  value={form.birthDate} onChange={e => set('birthDate', e.target.value)} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button className="btn btn-gold" type="submit" disabled={loading}>
                {loading ? 'Adding…' : '+ Add Nominee'}
              </button>
              <button className="btn btn-ghost" type="button" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* List */}
      {nominees.length === 0 ? (
        <div className="card" style={emptyState}>
          <div style={{ fontSize: '52px', marginBottom: '16px' }}>👥</div>
          <h3 style={{ fontSize: '20px', marginBottom: '8px' }}>No nominees yet</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', maxWidth: '320px', lineHeight: 1.6 }}>
            Add the people who should receive your memories when the time comes.
          </p>
          <button className="btn btn-gold" style={{ marginTop: '20px' }} onClick={() => setShowForm(true)}>
            ➕ Add Your First Nominee
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {nominees.map((n, i) => (
            <div key={n._id} className="card page-enter" style={nomineeRow}>
              {/* Avatar */}
              <div style={{ ...avatar, background: avatarColors[i % avatarColors.length] }}>
                {initial(n.name)}
              </div>

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={nomineeName}>{n.name}</div>
                <div style={nomineeMeta}>
                  <span>{n.relation}</span>
                  <span style={dot}>·</span>
                  <span>{n.phone}</span>
                  {n.email && <><span style={dot}>·</span><span>{n.email}</span></>}
                  {n.birthDate && (
                    <><span style={dot}>·</span>
                    <span>🎂 {new Date(n.birthDate).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</span></>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexShrink: 0 }}>
                {n.isVerified
                  ? <span className="badge badge-success">✓ Verified</span>
                  : <button className="btn btn-ghost" style={{ fontSize: '12px', padding: '6px 12px' }}
                      onClick={() => handleVerify(n._id)}>Verify</button>
                }
                <button className="btn btn-danger" onClick={() => handleDelete(n._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const page      = { minHeight: '100vh', background: 'var(--bg)', padding: '28px 32px', maxWidth: '780px', margin: '0 auto' };
const backBtn   = { marginBottom: '20px', fontSize: '13px', padding: '8px 14px' };
const pageHeader= { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' };
const formCard  = { padding: '28px', marginBottom: '20px' };
const formGrid  = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' };
const optional  = { fontWeight: 400, textTransform: 'none', color: 'var(--text-light)', fontSize: '10px' };
const emptyState= { padding: '64px 32px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' };
const nomineeRow= { padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '16px' };
const avatar    = { width: '44px', height: '44px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '18px', color: '#fff', flexShrink: 0 };
const nomineeName = { fontWeight: 600, fontSize: '15px', color: 'var(--brand-dark)', marginBottom: '4px' };
const nomineeMeta = { fontSize: '13px', color: 'var(--text-muted)', display: 'flex', flexWrap: 'wrap', gap: '4px', alignItems: 'center' };
const dot       = { color: 'var(--border)', fontWeight: 700 };