import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getMemories, getNominees, deleteMemory } from '../api';

/* ── Sidebar ────────────────────────────────────────────────── */
function Sidebar({ onClose }) {
  const navigate   = useNavigate();
  const location   = useLocation();
  const { logout, user } = useAuth();
  const { theme, toggle } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { icon: '🏠', label: 'Dashboard',   path: '/dashboard' },
    { icon: '➕', label: 'New Memory',  path: '/upload' },
    { icon: '👥', label: 'Nominees',    path: '/nominees' },
    { icon: '🏦', label: 'Insurance',   path: '/insurance' },
  ];

  const initial = (user?.name || user?.phone || '?')[0].toUpperCase();

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div style={logoWrap}>
        <span style={logoIcon}>🔐</span>
        <span style={logoText}>Legacy Locker</span>
      </div>

      <div className="sidebar-content">
        {/* Nav */}
        <nav style={{ marginBottom: 'auto' }}>
          <div style={navSection}>MENU</div>
          {navItems.map(item => (
            <button
              key={item.path}
              className={`nav-item${location.pathname === item.path ? ' active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Bottom */}
        <div style={{ paddingBottom: '16px', borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: '16px', marginTop: '24px' }}>
          {/* Theme toggle */}
          <button className="nav-item" onClick={toggle} style={{ marginBottom: '4px' }}>
            <span className="nav-icon">{theme === 'dark' ? '☀️' : '🌙'}</span>
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>

          {/* User */}
          <div style={userRow}>
            <div style={avatar}>{initial}</div>
            <div style={{ minWidth: 0 }}>
              <div style={userName}>{user?.name || 'User'}</div>
              <div style={userPhone}>{user?.phone}</div>
            </div>
            <button onClick={logout} style={logoutBtn} title="Logout">⎋</button>
          </div>
        </div>
      </div>
    </aside>
  );
}

/* ── Skeleton ─────────────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div className="card" style={{ padding: '24px' }}>
      <div className="skeleton" style={{ width: '44px', height: '44px', borderRadius: '12px', marginBottom: '16px' }} />
      <div className="skeleton" style={{ width: '75%', height: '15px', marginBottom: '10px' }} />
      <div className="skeleton" style={{ width: '50%', height: '12px', marginBottom: '8px' }} />
      <div className="skeleton" style={{ width: '60%', height: '12px' }} />
    </div>
  );
}

/* ── Delete modal ─────────────────────────────────────────── */
function DeleteModal({ title, onConfirm, onCancel }) {
  return (
    <div className="overlay" onClick={onCancel}>
      <div className="card modal-enter" style={modalBox} onClick={e => e.stopPropagation()}>
        <div style={{ fontSize: '44px', marginBottom: '16px' }}>🗑️</div>
        <h3 style={{ fontSize: '20px', marginBottom: '10px' }}>Delete Memory?</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '28px', lineHeight: 1.6 }}>
          "<strong>{title}</strong>" will be permanently deleted and cannot be recovered.
        </p>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-ghost" style={{ flex: 1 }} onClick={onCancel}>Cancel</button>
          <button className="btn btn-primary" style={{ flex: 1, background: 'var(--danger)' }} onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

/* ── Preview modal ────────────────────────────────────────── */
function PreviewModal({ memory, onClose }) {
  if (!memory) return null;
  const icons = { video: '🎥', letter: '✉️', voice: '🎙️', photo: '🖼️' };
  return (
    <div className="overlay" onClick={onClose}>
      <div className="card modal-enter" style={{ ...modalBox, maxWidth: '540px', textAlign: 'left' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div>
            <span style={{ fontSize: '32px' }}>{icons[memory.type]}</span>
            <h3 style={{ fontSize: '20px', margin: '8px 0 6px' }}>{memory.title}</h3>
            <span className="badge badge-gold">{memory.triggerType.replace(/_/g, ' ')}</span>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: 'var(--text-muted)', lineHeight: 1 }}>✕</button>
        </div>
        {memory.type === 'letter' && memory.textContent && (
          <div style={letterBox}><p style={{ whiteSpace: 'pre-wrap', fontSize: '14px', lineHeight: 1.8 }}>{memory.textContent}</p></div>
        )}
        {memory.type === 'photo' && memory.fileUrl && (
          <img src={memory.fileUrl} alt={memory.title} style={{ width: '100%', borderRadius: 'var(--radius-md)', maxHeight: '280px', objectFit: 'cover', marginBottom: '16px' }} />
        )}
        {memory.type === 'video' && memory.fileUrl && (
          <video controls style={{ width: '100%', borderRadius: 'var(--radius-md)', marginBottom: '16px' }}><source src={memory.fileUrl} /></video>
        )}
        {memory.type === 'voice' && memory.fileUrl && (
          <audio controls style={{ width: '100%', marginBottom: '16px' }}><source src={memory.fileUrl} /></audio>
        )}
        {!memory.textContent && !memory.fileUrl && (
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '16px' }}>No preview available.</p>
        )}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <span className="badge badge-muted">{memory.isDelivered ? '✅ Delivered' : '🔒 Sealed'}</span>
          {memory.triggerDate && <span className="badge badge-muted">📅 {new Date(memory.triggerDate).toLocaleDateString()}</span>}
          {memory.nomineeId && <span className="badge badge-muted">👤 {memory.nomineeId.name}</span>}
        </div>
      </div>
    </div>
  );
}

/* ── Memory Card ──────────────────────────────────────────── */
function MemoryCard({ memory, onPreview, onDelete, index }) {
  const icons  = { video: '🎥', letter: '✉️', voice: '🎙️', photo: '🖼️' };
  const colors = { video: '#4a90d9', letter: '#c9a84c', voice: '#7c5cbf', photo: '#2e9e6b' };

  return (
    <div
      className={`card card-hover page-enter stagger-${Math.min(index + 1, 5)}`}
      style={memCard}
      onClick={() => onPreview(memory)}
    >
      {/* Icon */}
      <div style={{ ...memIconWrap, background: colors[memory.type] + '18', borderColor: colors[memory.type] + '30' }}>
        <span style={{ fontSize: '22px' }}>{icons[memory.type]}</span>
      </div>

      {/* Content */}
      <div style={{ flex: 1 }}>
        <h4 style={memTitle}>{memory.title}</h4>
        {memory.type === 'letter' && memory.textContent && (
          <p style={memSnippet}>{memory.textContent.slice(0, 70)}{memory.textContent.length > 70 ? '…' : ''}</p>
        )}
        <span className="badge badge-gold" style={{ marginTop: '8px', fontSize: '10px' }}>
          {memory.triggerType.replace(/_/g, ' ')}
        </span>
      </div>

      {/* Footer */}
      <div style={memFooter}>
        <span style={{ fontSize: '11px', color: memory.isDelivered ? 'var(--success)' : 'var(--text-light)', fontWeight: 500 }}>
          {memory.isDelivered ? '✅ Delivered' : '🔒 Sealed'}
        </span>
        <button className="btn btn-danger"
          onClick={e => { e.stopPropagation(); onDelete(memory); }}>
          Delete
        </button>
      </div>
    </div>
  );
}

/* ── Stat card ────────────────────────────────────────────── */
function StatCard({ icon, value, label, sub, delay }) {
  return (
    <div className={`card page-enter stagger-${delay}`} style={statCard}>
      <div style={statIcon}>{icon}</div>
      <div style={statValue}>{value}</div>
      <div style={statLabel}>{label}</div>
      {sub && <div style={statSub}>{sub}</div>}
    </div>
  );
}

/* ── Dashboard ────────────────────────────────────────────── */
export default function Dashboard() {
  const navigate = useNavigate();
  const { user }  = useAuth();

  const [memories, setMemories] = useState([]);
  const [nominees, setNominees] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [preview,  setPreview]  = useState(null);
  const [search,   setSearch]   = useState('');
  const [typeFilter,   setTypeFilter]   = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [mobileNav, setMobileNav] = useState(false);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  useEffect(() => {
    Promise.all([
      getMemories().then(r => setMemories(r.data)),
      getNominees().then(r => setNominees(r.data)),
    ])
      .catch(() => setError('Failed to load data. Please refresh.'))
      .finally(() => setLoading(false));
  }, []);

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteMemory(toDelete._id);
      setMemories(p => p.filter(m => m._id !== toDelete._id));
    } catch { setError('Delete failed. Try again.'); }
    finally { setToDelete(null); }
  };

  const filtered = memories.filter(m => {
    if (search && !m.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (typeFilter   !== 'all' && m.type       !== typeFilter)   return false;
    if (statusFilter === 'sealed'    &&  m.isDelivered) return false;
    if (statusFilter === 'delivered' && !m.isDelivered) return false;
    return true;
  });

  const delivered = memories.filter(m => m.isDelivered).length;

  return (
    <div className="app-layout">
      <Sidebar />

      {/* Mobile top bar */}
      <div className="hide-desktop" style={mobileTopBar}>
        <button style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer' }}
          onClick={() => setMobileNav(o => !o)}>☰</button>
        <span style={{ fontFamily: 'var(--font-heading)', fontSize: '17px', fontWeight: 600 }}>🔐 Legacy Locker</span>
        <div />
      </div>

      <main className="main-area">
        <div style={pageContent}>

          {/* ── Header ── */}
          <div style={pageHeader}>
            <div>
              <h1 style={pageTitle}>{greeting}, {user?.name || 'there'} 👋</h1>
              <p style={pageSubtitle}>Here are all your sealed memories</p>
            </div>
            <button className="btn btn-gold hide-mobile" onClick={() => navigate('/upload')}>
              ➕ New Memory
            </button>
          </div>

          {error && (
            <div className="fade-enter" style={errorBanner}>
              ⚠️ {error}
              <button onClick={() => setError('')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: 'var(--text-muted)' }}>✕</button>
            </div>
          )}

          {/* ── Stats ── */}
          <div style={statsRow}>
            <StatCard delay={1} icon="📦" value={loading ? '—' : memories.length} label="Total Memories" />
            <StatCard delay={2} icon="🔒" value={loading ? '—' : memories.length - delivered} label="Sealed" sub="waiting to deliver" />
            <StatCard delay={3} icon="✅" value={loading ? '—' : delivered} label="Delivered" sub="memories sent" />
            <StatCard delay={4} icon="👥" value={loading ? '—' : nominees.length} label="Nominees"
              sub={<span style={{ cursor: 'pointer', color: 'var(--brand-gold)' }} onClick={() => navigate('/nominees')}>manage →</span>} />
          </div>

          {/* ── Search + Filter ── */}
          <div className="card page-enter stagger-3" style={{ padding: '16px 20px', marginBottom: '20px' }}>
            <div className="search-wrap" style={{ marginBottom: '12px' }}>
              <span className="search-icon">🔍</span>
              <input className="search-input" placeholder="Search memories by title…"
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {['all','letter','video','voice','photo'].map(f => (
                <button key={f} className={`filter-chip${typeFilter === f ? ' active' : ''}`}
                  onClick={() => setTypeFilter(f)}>
                  {f === 'all' ? 'All Types' : f === 'letter' ? '✉️ Letters' : f === 'video' ? '🎥 Videos' : f === 'voice' ? '🎙️ Voice' : '🖼️ Photos'}
                </button>
              ))}
              <div style={{ width: 1, background: 'var(--border)', margin: '0 2px' }} />
              {[{v:'all',l:'Any status'},{v:'sealed',l:'🔒 Sealed'},{v:'delivered',l:'✅ Delivered'}].map(f => (
                <button key={f.v} className={`filter-chip${statusFilter === f.v ? ' active' : ''}`}
                  onClick={() => setStatusFilter(f.v)}>{f.l}</button>
              ))}
            </div>
          </div>

          {/* ── Memories ── */}
          <div style={sectionHeader}>
            <h2 style={sectionTitle}>
              Memories
              {!loading && filtered.length !== memories.length && (
                <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'var(--font-sans)', fontWeight: 400, marginLeft: '10px' }}>
                  {filtered.length} of {memories.length}
                </span>
              )}
            </h2>
          </div>

          {loading ? (
            <div style={grid}>{[1,2,3,4].map(i => <SkeletonCard key={i} />)}</div>
          ) : filtered.length === 0 ? (
            <div className="card page-enter" style={emptyState}>
              <div style={{ fontSize: '56px', marginBottom: '16px' }}>{memories.length === 0 ? '✉️' : '🔍'}</div>
              <h3 style={{ fontSize: '20px', marginBottom: '8px' }}>{memories.length === 0 ? 'No memories yet' : 'No results found'}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', maxWidth: '320px', lineHeight: 1.6 }}>
                {memories.length === 0
                  ? 'Start by sealing your first memory — a letter, video, voice note, or photo.'
                  : 'Try a different search or filter combination.'}
              </p>
              {memories.length === 0 && (
                <button className="btn btn-gold" style={{ marginTop: '20px' }} onClick={() => navigate('/upload')}>
                  ➕ Seal Your First Memory
                </button>
              )}
            </div>
          ) : (
            <div style={grid}>
              {filtered.map((m, i) => (
                <MemoryCard key={m._id} memory={m} index={i}
                  onPreview={setPreview} onDelete={setToDelete} />
              ))}
            </div>
          )}
        </div>
      </main>

      {toDelete && <DeleteModal title={toDelete.title} onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />}
      {preview  && <PreviewModal memory={preview} onClose={() => setPreview(null)} />}
    </div>
  );
}

/* ── Sidebar styles ── */
const logoWrap  = { padding: '24px 20px 20px', display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid rgba(255,255,255,0.07)' };
const logoIcon  = { fontSize: '22px' };
const logoText  = { fontFamily: 'var(--font-heading)', fontSize: '16px', color: '#fff', fontWeight: 600 };
const navSection= { fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.1em', padding: '16px 14px 8px', textTransform: 'uppercase' };
const userRow   = { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 10px', borderRadius: 'var(--radius-md)' };
const avatar    = { width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg,#c9a84c,#e8c87a)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '15px', color: '#1a1208', flexShrink: 0 };
const userName  = { fontSize: '13px', fontWeight: 600, color: 'rgba(255,255,255,0.85)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
const userPhone = { fontSize: '11px', color: 'rgba(255,255,255,0.35)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
const logoutBtn = { marginLeft: 'auto', background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', fontSize: '18px', flexShrink: 0, padding: '4px' };

/* ── Page styles ── */
const mobileTopBar = { position: 'sticky', top: 0, zIndex: 100, background: 'var(--bg-card)', borderBottom: '1px solid var(--border)', padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' };
const pageContent  = { padding: '32px 32px', maxWidth: '1100px' };
const pageHeader   = { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px' };
const pageTitle    = { fontSize: '28px', marginBottom: '4px' };
const pageSubtitle = { color: 'var(--text-muted)', fontSize: '14px' };
const errorBanner  = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--warning-bg)', border: '1px solid var(--brand-gold)', borderRadius: 'var(--radius-md)', padding: '12px 16px', marginBottom: '20px', fontSize: '14px', color: 'var(--warning-text)' };

/* ── Stats ── */
const statsRow = { display: 'flex', gap: '14px', flexWrap: 'wrap', marginBottom: '24px' };
const statCard = { padding: '20px 24px', flex: '1 1 140px', minWidth: '120px' };
const statIcon = { fontSize: '24px', marginBottom: '10px' };
const statValue= { fontFamily: 'var(--font-heading)', fontSize: '32px', color: 'var(--brand-gold)', lineHeight: 1, marginBottom: '4px' };
const statLabel= { fontSize: '13px', fontWeight: 600, color: 'var(--text)', marginBottom: '2px' };
const statSub  = { fontSize: '11px', color: 'var(--text-muted)' };

/* ── Filter + Grid ── */
const sectionHeader = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' };
const sectionTitle  = { fontSize: '18px', margin: 0 };
const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '14px', marginBottom: '32px' };

/* ── Memory card ── */
const memCard     = { padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px', cursor: 'pointer', minHeight: '180px' };
const memIconWrap = { width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid', flexShrink: 0 };
const memTitle    = { fontSize: '15px', fontWeight: 600, color: 'var(--brand-dark)', lineHeight: 1.3 };
const memSnippet  = { fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5, fontStyle: 'italic' };
const memFooter   = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '8px', borderTop: '1px solid var(--border)' };

/* ── Empty state ── */
const emptyState = { padding: '64px 32px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' };

/* ── Modals ── */
const modalBox  = { padding: '32px', maxWidth: '380px', width: '100%', textAlign: 'center' };
const letterBox = { background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '16px', marginBottom: '16px', maxHeight: '200px', overflowY: 'auto' };