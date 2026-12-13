import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const STATUSES = ['Submitted', 'Under Review', 'Approved'];

export default function AdminDashboard() {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/tasks/all').then(({ data }) => setTasks(data));
  }, []);

  const updateStatus = async (id, status) => {
    const { data } = await api.patch(`/tasks/${id}/status`, { status });
    setTasks(tasks.map(t => t._id === id ? { ...t, status: data.status } : t));
  };

  const logout = () => { localStorage.clear(); navigate('/'); };

  const filtered = tasks.filter(t =>
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    t.user?.internId?.toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    total: tasks.length,
    approved: tasks.filter(t => t.status === 'Approved').length,
    review: tasks.filter(t => t.status === 'Under Review').length,
    interns: [...new Set(tasks.map(t => t.user?._id))].length,
  };

  return (
    <>
      <nav className="navbar">
        <h1 className="logo">Intern<span>Pulse</span> <span style={{ fontSize: '0.75rem', color: '#f59e0b', fontWeight: 600, WebkitTextFillColor: '#f59e0b' }}>ADMIN</span></h1>
        <button onClick={logout} className="btn-glow" style={{ background: 'transparent', border: '1px solid #ef4444', color: '#ef4444' }}>Logout</button>
      </nav>

      <div style={{ padding: '40px 8%' }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '30px' }}>
          {[
            { label: 'TOTAL TASKS', value: stats.total, color: '#60a5fa' },
            { label: 'APPROVED', value: stats.approved, color: '#34d399' },
            { label: 'UNDER REVIEW', value: stats.review, color: '#fbbf24' },
            { label: 'ACTIVE INTERNS', value: stats.interns, color: '#a78bfa' },
          ].map(s => (
            <div key={s.label} className="glass-card" style={{ textAlign: 'center' }}>
              <p style={{ color: '#64748b', fontSize: '0.7rem', marginBottom: '8px' }}>{s.label}</p>
              <h2 style={{ color: s.color, fontSize: '2rem' }}>{s.value}</h2>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3>All Intern Submissions</h3>
            <input type="text" placeholder="Search by intern or project..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: '280px', margin: 0 }} />
          </div>
          <table className="dashboard-table" style={{ width: '100%' }}>
            <thead>
              <tr style={{ textAlign: 'left', color: '#64748b', fontSize: '0.8rem' }}>
                <th>INTERN</th><th>PROJECT</th><th>CATEGORY</th><th>DESCRIPTION</th><th>DATE</th><th>STATUS</th><th>REPO</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t._id}>
                  <td style={{ color: '#a78bfa', fontWeight: 600 }}>{t.user?.internId}</td>
                  <td style={{ fontWeight: 600 }}>{t.title}</td>
                  <td style={{ color: '#94a3b8' }}>{t.category}</td>
                  <td style={{ color: '#64748b', fontSize: '0.8rem', maxWidth: '180px' }}>{t.description || '—'}</td>
                  <td>{t.date}</td>
                  <td>
                    <select
                      value={t.status}
                      onChange={e => updateStatus(t._id, e.target.value)}
                      style={{ width: 'auto', padding: '6px 10px', margin: 0, fontSize: '0.75rem', borderRadius: '8px', background: t.status === 'Approved' ? 'rgba(16,185,129,0.15)' : t.status === 'Under Review' ? 'rgba(245,158,11,0.15)' : 'rgba(99,102,241,0.15)', color: t.status === 'Approved' ? '#34d399' : t.status === 'Under Review' ? '#fbbf24' : '#818cf8' }}
                    >
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td><a href={t.link} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 'bold' }}>View →</a></td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p style={{ textAlign: 'center', color: '#64748b', marginTop: '20px' }}>No submissions yet.</p>}
        </div>
      </div>
      <footer><p>© 2026 <b>SoftGrow Tech</b>. All Rights Reserved. | Designed by Shivraj Gaike</p></footer>
    </>
  );
}
