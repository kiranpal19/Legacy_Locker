import { useState, useEffect, useRef } from 'react';
import { uploadMemory, getNominees } from '../api';
import { useNavigate } from 'react-router-dom';

const TYPES = [
  { v: 'letter', icon: '✉️', label: 'Letter',     desc: 'Write a heartfelt message' },
  { v: 'video',  icon: '🎥', label: 'Video',      desc: 'Record a personal video' },
  { v: 'voice',  icon: '🎙️', label: 'Voice Note', desc: 'A message in your voice' },
  { v: 'photo',  icon: '🖼️', label: 'Photo',      desc: 'A picture to remember' },
];
const TRIGGERS = [
  { v: 'on_death', icon: '🕊️', label: 'After I pass away',   desc: 'Delivered when a death claim is confirmed' },
  { v: 'date',     icon: '📅', label: 'On a specific date',   desc: 'Pick the exact date for delivery' },
  { v: 'age_18',   icon: '🎂', label: "When nominee turns 18", desc: 'Calculated from their date of birth' },
];
const ACCEPT = { video: 'video/*', voice: 'audio/*', photo: 'image/*' };

export default function Upload() {
  const navigate = useNavigate();
  const fileRef  = useRef(null);
  const [nominees, setNominees] = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [success,  setSuccess]  = useState(false);
  const [file,     setFile]     = useState(null);
  const [form, setForm] = useState({
    title: '', type: 'letter', triggerType: 'on_death',
    textContent: '', nomineeId: '', triggerDate: '',
  });

  useEffect(() => { getNominees().then(r => setNominees(r.data)).catch(() => {}); }, []);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('title',       form.title);
      fd.append('type',        form.type);
      fd.append('triggerType', form.triggerType);
      if (form.textContent) fd.append('textContent', form.textContent);
      if (form.nomineeId)   fd.append('nomineeId',   form.nomineeId);
      if (form.triggerDate) fd.append('triggerDate',  form.triggerDate);
      if (file)             fd.append('file',         file);
      await uploadMemory(fd);
      setSuccess(true);
      setTimeout(() => navigate('/dashboard'), 1800);
    } catch (err) {
      alert('Upload failed: ' + (err.response?.data?.message || err.message));
    } finally { setLoading(false); }
  };

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateStr = minDate.toISOString().split('T')[0];

  return (
    <div style={page}>
      {/* Back */}
      <button className="btn btn-ghost" style={backBtn} onClick={() => navigate('/dashboard')}>
        Back to Dashboard
      </button>

      <div style={layout}>
        {/* Left — form */}
        <div style={formCol}>
          <div style={formHeader}>
            <h1 style={{ fontSize: '26px', marginBottom: '6px' }}>Seal a Memory</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
              Choose what to seal and when it should be delivered.
            </p>
          </div>

          {success && (
            <div className="fade-enter" style={successBox}>
              🔒 Memory sealed successfully! Redirecting…
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Type */}
            <div style={section}>
              <label className="label">Memory Type</label>
              <div style={typeGrid}>
                {TYPES.map(t => (
                  <button key={t.v} type="button"
                    style={{ ...typeBtn, ...(form.type === t.v ? typeBtnActive : {}) }}
                    onClick={() => { set('type', t.v); setFile(null); }}>
                    <span style={{ fontSize: '24px' }}>{t.icon}</span>
                    <span style={{ fontWeight: 600, fontSize: '13px' }}>{t.label}</span>
                    <span style={{ fontSize: '11px', color: form.type === t.v ? 'var(--brand-gold)' : 'var(--text-light)', lineHeight: 1.3 }}>{t.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div style={section}>
              <label className="label">Title</label>
              <input className="input" placeholder="e.g. For Priya on her wedding day"
                value={form.title} onChange={e => set('title', e.target.value)} required />
            </div>

            {/* Letter textarea */}
            {form.type === 'letter' && (
              <div style={section}>
                <label className="label">Your Message</label>
                <textarea className="input"
                  style={{ height: '140px', resize: 'vertical' }}
                  placeholder="Write what's in your heart…"
                  value={form.textContent}
                  onChange={e => set('textContent', e.target.value)} />
              </div>
            )}

            {/* File */}
            {form.type !== 'letter' && (
              <div style={section}>
                <label className="label">{form.type === 'video' ? 'Video File' : form.type === 'voice' ? 'Audio File' : 'Photo'}</label>
                <div style={{ ...dropZone, ...(file ? dropZoneActive : {}) }}
                  onClick={() => fileRef.current?.click()}>
                  {file ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%' }}>
                      <span style={{ fontSize: '24px' }}>{TYPES.find(t=>t.v===form.type)?.icon}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{(file.size/1024/1024).toFixed(2)} MB</div>
                      </div>
                      <button type="button" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-light)', fontSize: '18px' }}
                        onClick={ev => { ev.stopPropagation(); setFile(null); }}>✕</button>
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '32px', marginBottom: '8px' }}>☁️</div>
                      <div style={{ fontSize: '13px', fontWeight: 500 }}>Click to choose a file</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-light)', marginTop: '4px' }}>Max 500 MB</div>
                    </div>
                  )}
                </div>
                <input ref={fileRef} type="file" accept={ACCEPT[form.type]}
                  style={{ display: 'none' }} onChange={e => setFile(e.target.files[0] || null)} />
              </div>
            )}

            {/* Nominee */}
            <div style={section}>
              <label className="label">Deliver To</label>
              <select className="input" value={form.nomineeId} onChange={e => set('nomineeId', e.target.value)}>
                <option value="">Select a nominee…</option>
                {nominees.map(n => <option key={n._id} value={n._id}>{n.name} ({n.relation})</option>)}
              </select>
              {nominees.length === 0 && (
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>
                  No nominees yet. <span style={{ color: 'var(--brand-gold)', cursor: 'pointer' }} onClick={() => navigate('/nominees')}>Add one →</span>
                </p>
              )}
            </div>

            {/* Trigger */}
            <div style={section}>
              <label className="label">Delivery Trigger</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {TRIGGERS.map(t => (
                  <label key={t.v} style={{ ...triggerOption, ...(form.triggerType === t.v ? triggerActive : {}) }}>
                    <input type="radio" name="trigger" value={t.v} checked={form.triggerType === t.v}
                      onChange={() => set('triggerType', t.v)} style={{ display: 'none' }} />
                    <span style={{ fontSize: '22px' }}>{t.icon}</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px' }}>{t.label}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{t.desc}</div>
                    </div>
                    {form.triggerType === t.v && <span style={radioCheck}>✓</span>}
                  </label>
                ))}
              </div>

              {form.triggerType === 'date' && (
                <div style={{ marginTop: '12px' }}>
                  <label className="label">Delivery Date</label>
                  <input type="date" className="input" min={minDateStr}
                    value={form.triggerDate} onChange={e => set('triggerDate', e.target.value)} required />
                </div>
              )}
              {form.triggerType === 'age_18' && (
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '10px', lineHeight: 1.6, padding: '10px', background: 'var(--bg-hover)', borderRadius: 'var(--radius-md)' }}>
                  ℹ️ Make sure your nominee has a <strong>Date of Birth</strong> saved in their profile.
                </p>
              )}
            </div>

            <button className="btn btn-gold btn-full" type="submit" disabled={loading || success}
              style={{ marginTop: '8px' }}>
              {loading ? 'Sealing…' : '🔒 Seal This Memory'}
            </button>
          </form>
        </div>

        {/* Right — preview panel */}
        <div style={previewCol}>
          <div className="card" style={previewCard}>
            <div style={{ fontSize: '40px', marginBottom: '16px' }}>
              {TYPES.find(t => t.v === form.type)?.icon}
            </div>
            <h3 style={{ fontSize: '16px', marginBottom: '6px', color: 'var(--brand-dark)' }}>
              {form.title || 'Your memory title'}
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
              {form.type.charAt(0).toUpperCase() + form.type.slice(1)} memory
            </p>
            <div style={previewDivider} />
            <div style={previewRow}>
              <span style={previewLabel}>Trigger</span>
              <span style={previewValue}>{TRIGGERS.find(t => t.v === form.triggerType)?.label}</span>
            </div>
            {form.triggerDate && (
              <div style={previewRow}>
                <span style={previewLabel}>Date</span>
                <span style={previewValue}>{new Date(form.triggerDate).toLocaleDateString()}</span>
              </div>
            )}
            <div style={previewRow}>
              <span style={previewLabel}>Recipient</span>
              <span style={previewValue}>
                {nominees.find(n => n._id === form.nomineeId)?.name || 'Not selected'}
              </span>
            </div>
            <p style={{ marginTop: '20px', fontSize: '13px', color: 'rgba(180,160,130,0.7)', textAlign: 'center', lineHeight: 1.8, fontStyle: 'italic' }}>
              "Some words are worth waiting for."
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const page       = { minHeight: '100vh', background: 'var(--bg)', padding: '28px 32px', maxWidth: '1000px', margin: '0 auto' };
const backBtn    = { marginBottom: '20px', fontSize: '13px', padding: '8px 14px' };
const layout     = { display: 'flex', gap: '32px', alignItems: 'flex-start' };
const formCol    = { flex: '1 1 500px', minWidth: 0 };
const previewCol = { flex: '0 0 260px', position: 'sticky', top: '28px' };
const formHeader = { marginBottom: '28px' };
const section    = { marginBottom: '22px' };
const successBox = { background: 'var(--success-bg)', color: 'var(--success)', padding: '14px 18px', borderRadius: 'var(--radius-md)', marginBottom: '20px', fontSize: '14px', fontWeight: 600 };
const typeGrid   = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' };
const typeBtn    = { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px', padding: '16px 10px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-md)', background: 'var(--bg-card)', cursor: 'pointer', transition: 'all 0.2s', textAlign: 'center' };
const typeBtnActive = { borderColor: 'var(--brand-gold)', background: 'var(--brand-gold-dim)', boxShadow: 'var(--shadow-gold)' };
const dropZone   = { border: '2px dashed var(--border)', borderRadius: 'var(--radius-md)', padding: '28px 20px', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100px', background: 'var(--bg)' };
const dropZoneActive = { borderColor: 'var(--brand-gold)', background: 'var(--brand-gold-dim)' };
const triggerOption  = { display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-md)', cursor: 'pointer', background: 'var(--bg-card)', transition: 'all 0.2s', position: 'relative' };
const triggerActive  = { borderColor: 'var(--brand-gold)', background: 'var(--brand-gold-dim)' };
const radioCheck     = { marginLeft: 'auto', color: 'var(--brand-gold)', fontWeight: 700, fontSize: '16px' };
const previewCard    = { padding: '24px', background: 'var(--bg-card)' };
const previewDivider = { height: '1px', background: 'var(--border)', margin: '16px 0' };
const previewRow     = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' };
const previewLabel   = { fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 };
const previewValue   = { fontSize: '13px', color: 'var(--text)', fontWeight: 500, textAlign: 'right', maxWidth: '160px' };