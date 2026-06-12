import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { clientAPI, aiAPI } from '../services/api';
import { Plus, Search, Edit2, Trash2, X, User, MapPin, Clock, Sparkles, Phone, Mail, Calendar as CalendarIcon } from 'lucide-react';
import './CrudPages.css';

export default function ClientsPage() {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [selectedClient, setSelectedClient] = useState(null);
  const [brief, setBrief] = useState('');
  const [loadingBrief, setLoadingBrief] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', dob: '', birth_time: '', birth_place: '', notes: '' });

  useEffect(() => { loadClients(); }, [search]);

  const loadClients = async () => {
    try {
      const res = await clientAPI.list(search);
      setClients(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const openCreate = () => {
    setEditingClient(null);
    setForm({ name: '', phone: '', email: '', dob: '', birth_time: '', birth_place: '', notes: '' });
    setShowModal(true);
  };

  const openEdit = (client) => {
    setEditingClient(client);
    setForm({ name: client.name, phone: client.phone || '', email: client.email || '', dob: client.dob || '', birth_time: client.birth_time || '', birth_place: client.birth_place || '', notes: client.notes || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingClient) {
        await clientAPI.update(editingClient.id, form);
      } else {
        await clientAPI.create(form);
      }
      setShowModal(false);
      loadClients();
    } catch (err) { alert(err.response?.data?.detail || 'Error saving client'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this client?')) return;
    try {
      await clientAPI.delete(id);
      loadClients();
      if (selectedClient?.id === id) setSelectedClient(null);
    } catch (err) { alert('Error deleting client'); }
  };

  const handleClientBrief = async (client) => {
    setSelectedClient(client);
    setLoadingBrief(true);
    setBrief('');
    try {
      const res = await aiAPI.clientBrief({ client_id: client.id });
      setBrief(res.data.brief);
    } catch (err) { setBrief('Unable to generate brief.'); }
    finally { setLoadingBrief(false); }
  };

  return (
    <div className="crud-page animate-slide-up">
      <div className="page-header">
        <div>
          <h1>Clients</h1>
          <p className="page-subtitle">Manage your client registry</p>
        </div>
        <button className="btn-primary" onClick={openCreate}><Plus size={18} /> Add Client</button>
      </div>

      {/* Search */}
      <div className="search-bar">
        <Search size={18} />
        <input type="text" placeholder="Search by name, email, phone, or birth place..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {/* Table */}
      <div className="table-container">
          {clients.length > 0 ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>DOB</th>
                  <th>Birth Time</th>
                  <th>Birth Place</th>
                  <th>Phone</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {clients.map(c => (
                  <tr key={c.id} className={selectedClient?.id === c.id ? 'selected' : ''} onClick={() => handleClientBrief(c)}>
                    <td><div className="client-name-cell"><div className="avatar-sm">{c.name.charAt(0)}</div><span>{c.name}</span></div></td>
                    <td>{c.dob || '—'}</td>
                    <td>{c.birth_time || '—'}</td>
                    <td>{c.birth_place || '—'}</td>
                    <td>{c.phone || '—'}</td>
                    <td>
                      <div className="action-btns">
                        <button className="btn-icon" onClick={(e) => { e.stopPropagation(); openEdit(c); }} title="Edit"><Edit2 size={15} /></button>
                        <button className="btn-icon danger" onClick={(e) => { e.stopPropagation(); handleDelete(c.id); }} title="Delete"><Trash2 size={15} /></button>
                        <button className="btn-icon gold" onClick={(e) => { e.stopPropagation(); handleClientBrief(c); }} title="AI Brief"><Sparkles size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state">
              <User size={40} />
              <h3>No clients yet</h3>
              <p>Add your first client to get started</p>
              <button className="btn-primary" onClick={openCreate}><Plus size={18} /> Add Client</button>
            </div>
          )}
        </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingClient ? 'Edit Client' : 'Add New Client'}</h3>
              <button className="btn-close" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-row">
                <div className="form-group"><label>Full Name *</label><input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Client name" /></div>
                <div className="form-group"><label>Phone</label><input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="Phone number" /></div>
              </div>
              <div className="form-group"><label>Email</label><input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="Email address" /></div>
              <div className="form-row">
                <div className="form-group"><label>Date of Birth</label><input type="date" value={form.dob} onChange={e => setForm({...form, dob: e.target.value})} /></div>
                <div className="form-group"><label>Birth Time</label><input value={form.birth_time} onChange={e => setForm({...form, birth_time: e.target.value})} placeholder="e.g. 06:30 AM" /></div>
              </div>
              <div className="form-group"><label>Birth Place</label><input value={form.birth_place} onChange={e => setForm({...form, birth_place: e.target.value})} placeholder="City, State" /></div>
              <div className="form-group"><label>Notes</label><textarea rows={3} value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} placeholder="Astrological notes, chart observations..." /></div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">{editingClient ? 'Update' : 'Add Client'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Client Detail Modal */}
      {selectedClient && (
        <div className="modal-overlay" onClick={() => setSelectedClient(null)}>
          <div className="modal animate-slide-up" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 500 }}>
            <div className="detail-header" style={{ marginBottom: 24, borderBottom: '1px solid var(--color-border-light)', paddingBottom: 16 }}>
              <div className="detail-avatar">{selectedClient.name.charAt(0)}</div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '1.25rem', margin: 0, fontFamily: 'var(--font-body)', color: 'var(--color-text)' }}>{selectedClient.name}</h3>
                <p className="detail-sub" style={{ fontSize: '0.875rem', color: 'var(--color-text-light)', marginTop: 4 }}>{selectedClient.email || 'No email'}</p>
              </div>
              <button className="btn-close" onClick={() => setSelectedClient(null)}><X size={18} /></button>
            </div>
            
            <div className="detail-fields" style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
              <div className="detail-field" style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.9375rem' }}>
                <CalendarIcon size={18} style={{ color: 'var(--color-gold)' }} />
                <span style={{ minWidth: 100, color: 'var(--color-text-light)' }}>DOB:</span>
                <strong>{selectedClient.dob || '—'}</strong>
              </div>
              <div className="detail-field" style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.9375rem' }}>
                <Clock size={18} style={{ color: 'var(--color-gold)' }} />
                <span style={{ minWidth: 100, color: 'var(--color-text-light)' }}>Birth Time:</span>
                <strong>{selectedClient.birth_time || '—'}</strong>
              </div>
              <div className="detail-field" style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.9375rem' }}>
                <MapPin size={18} style={{ color: 'var(--color-gold)' }} />
                <span style={{ minWidth: 100, color: 'var(--color-text-light)' }}>Birth Place:</span>
                <strong>{selectedClient.birth_place || '—'}</strong>
              </div>
              <div className="detail-field" style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.9375rem' }}>
                <Phone size={18} style={{ color: 'var(--color-gold)' }} />
                <span style={{ minWidth: 100, color: 'var(--color-text-light)' }}>Phone:</span>
                <strong>{selectedClient.phone || '—'}</strong>
              </div>
              <div className="detail-field" style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.9375rem' }}>
                <Mail size={18} style={{ color: 'var(--color-gold)' }} />
                <span style={{ minWidth: 100, color: 'var(--color-text-light)' }}>Email:</span>
                <strong>{selectedClient.email || '—'}</strong>
              </div>
            </div>
            
            {selectedClient.notes && (
              <div className="detail-notes" style={{ background: 'var(--color-bg)', padding: 16, borderRadius: 'var(--radius-md)', marginTop: 16 }}>
                <h4 style={{ fontSize: '0.8125rem', color: 'var(--color-text-light)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>Notes</h4>
                <p style={{ fontSize: '0.9375rem', color: 'var(--color-text)', lineHeight: 1.5 }}>{selectedClient.notes}</p>
              </div>
            )}
            
            {/* AI Brief Section */}
            {(brief || loadingBrief) && (
              <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--color-border-light)' }}>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-gold)', marginBottom: 16 }}>
                  <Sparkles size={18} /> AI Client Brief
                </h4>
                {loadingBrief ? (
                  <div className="loading-state" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
                    <Sparkles size={32} style={{ color: 'var(--color-gold)', opacity: 0.6, animation: 'pulse 1.5s infinite' }} />
                    <p style={{ marginTop: 12, color: 'var(--color-text-light)' }}>Generating personalized AI brief...</p>
                  </div>
                ) : (
                  <div className="markdown-content ai-brief-panel" style={{ background: 'var(--color-gold-lighter)', borderRadius: 'var(--radius-md)', padding: 16 }}>
                    <ReactMarkdown>{brief}</ReactMarkdown>
                  </div>
                )}
              </div>
            )}
            
            <div className="modal-actions" style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--color-border-light)', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
               <button className="btn-icon" onClick={() => { setSelectedClient(null); openEdit(selectedClient); }} title="Edit Client"><Edit2 size={16} /></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
