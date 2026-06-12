import { useState, useEffect } from 'react';
import { followupAPI, clientAPI } from '../services/api';
import { Plus, X, Bell, Check, Trash2, Calendar } from 'lucide-react';
import './CrudPages.css';

export default function FollowUpsPage() {
  const [followups, setFollowups] = useState([]);
  const [clients, setClients] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ client_id: '', followup_date: '', followup_note: '', status: 'Pending' });

  useEffect(() => { loadData(); }, [statusFilter]);

  const loadData = async () => {
    try {
      const params = {};
      if (statusFilter !== 'All') params.status = statusFilter;
      const [fRes, cRes] = await Promise.all([followupAPI.list(params), clientAPI.list()]);
      setFollowups(fRes.data);
      setClients(cRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const openCreate = () => {
    setForm({ client_id: clients[0]?.id || '', followup_date: '', followup_note: '', status: 'Pending' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, client_id: parseInt(form.client_id) };
    try {
      await followupAPI.create(payload);
      setShowModal(false);
      loadData();
    } catch (err) { alert(err.response?.data?.detail || 'Error'); }
  };

  const toggleComplete = async (fu) => {
    const newStatus = fu.status === 'Pending' ? 'Completed' : 'Pending';
    try { await followupAPI.update(fu.id, { status: newStatus }); loadData(); } catch (err) { alert('Error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this follow-up?')) return;
    try { await followupAPI.delete(id); loadData(); } catch (err) { alert('Error'); }
  };

  return (
    <div className="crud-page animate-slide-up">
      <div className="page-header">
        <div><h1>Follow-Ups</h1><p className="page-subtitle">Track reminders and remedies</p></div>
        <button className="btn-primary" onClick={openCreate}><Plus size={18} /> New Follow-Up</button>
      </div>

      <div className="filter-bar">
        {['All', 'Pending', 'Completed'].map(s => (
          <button key={s} className={`filter-btn ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>{s}</button>
        ))}
      </div>

      {followups.length > 0 ? (
        <div className="cards-grid">
          {followups.map(fu => (
            <div key={fu.id} className="list-card">
              <button
                className={`check-btn ${fu.status === 'Completed' ? 'checked' : ''}`}
                onClick={() => toggleComplete(fu)}
                title={fu.status === 'Completed' ? 'Mark pending' : 'Mark complete'}
              >
                {fu.status === 'Completed' && <Check size={14} />}
              </button>
              <div className="list-card-info">
                <h4 style={fu.status === 'Completed' ? {textDecoration:'line-through',opacity:0.6} : {}}>{fu.client_name || 'Unknown'}</h4>
                <p>{fu.followup_note || 'No note'}</p>
                <p style={{fontSize:'0.75rem',color:'var(--color-text-lighter)',marginTop:2}}>
                  <Calendar size={12} style={{display:'inline',verticalAlign:'middle',marginRight:4}} />
                  {fu.followup_date}
                </p>
              </div>
              <div className="list-card-meta">
                <span className={`status-badge ${fu.status === 'Pending' ? 'badge-pending' : 'badge-completed'}`}>{fu.status}</span>
                <button className="btn-icon danger" onClick={() => handleDelete(fu.id)}><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Bell size={40} />
          <h3>No follow-ups</h3>
          <p>{statusFilter !== 'All' ? `No ${statusFilter.toLowerCase()} follow-ups` : 'Create reminders for your clients'}</p>
          <button className="btn-primary" onClick={openCreate}><Plus size={18} /> New Follow-Up</button>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>New Follow-Up</h3>
              <button className="btn-close" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Client *</label>
                <select required value={form.client_id} onChange={e => setForm({...form, client_id: e.target.value})}>
                  <option value="">Select client</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Follow-Up Date *</label>
                <input type="date" required value={form.followup_date} onChange={e => setForm({...form, followup_date: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Note</label>
                <textarea rows={3} value={form.followup_note} onChange={e => setForm({...form, followup_note: e.target.value})} placeholder="Remedy reminder, check-in note, etc." />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Create Follow-Up</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .check-btn {
          width: 24px; height: 24px; border-radius: 50%;
          border: 2px solid var(--color-border); background: var(--color-bg-white);
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0; cursor: pointer; transition: all 0.2s ease; color: #fff;
        }
        .check-btn:hover { border-color: var(--color-success); }
        .check-btn.checked { background: var(--color-success); border-color: var(--color-success); }
      `}</style>
    </div>
  );
}
