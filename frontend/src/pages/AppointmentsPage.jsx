import { useState, useEffect } from 'react';
import { appointmentAPI, clientAPI } from '../services/api';
import { Plus, X, Calendar, Clock, Edit2, Trash2 } from 'lucide-react';
import './CrudPages.css';

const STATUS_OPTIONS = ['All', 'Scheduled', 'Completed', 'Cancelled'];
const TYPE_OPTIONS = ['Kundali Reading', 'Match Making', 'Vastu Consultation', 'Gemstone Recommendation', 'Numerology', 'Other'];

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [clients, setClients] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ client_id: '', appointment_date: '', appointment_time: '', consultation_type: 'Kundali Reading', status: 'Scheduled' });

  useEffect(() => { loadData(); }, [statusFilter]);

  const loadData = async () => {
    try {
      const params = {};
      if (statusFilter !== 'All') params.status = statusFilter;
      const [apptRes, clientRes] = await Promise.all([appointmentAPI.list(params), clientAPI.list()]);
      setAppointments(apptRes.data);
      setClients(clientRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ client_id: clients[0]?.id || '', appointment_date: '', appointment_time: '', consultation_type: 'Kundali Reading', status: 'Scheduled' });
    setShowModal(true);
  };

  const openEdit = (appt) => {
    setEditing(appt);
    setForm({ client_id: appt.client_id, appointment_date: appt.appointment_date, appointment_time: appt.appointment_time, consultation_type: appt.consultation_type, status: appt.status });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, client_id: parseInt(form.client_id) };
    try {
      if (editing) await appointmentAPI.update(editing.id, payload);
      else await appointmentAPI.create(payload);
      setShowModal(false);
      loadData();
    } catch (err) { alert(err.response?.data?.detail || 'Error saving'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this appointment?')) return;
    try { await appointmentAPI.delete(id); loadData(); } catch (err) { alert('Error'); }
  };

  const getBadgeClass = (status) => {
    switch (status) {
      case 'Scheduled': return 'badge-scheduled';
      case 'Completed': return 'badge-completed';
      case 'Cancelled': return 'badge-cancelled';
      default: return '';
    }
  };

  return (
    <div className="crud-page animate-slide-up">
      <div className="page-header">
        <div><h1>Appointments</h1><p className="page-subtitle">Schedule and manage sessions</p></div>
        <button className="btn-primary" onClick={openCreate}><Plus size={18} /> New Appointment</button>
      </div>

      <div className="filter-bar">
        {STATUS_OPTIONS.map(s => (
          <button key={s} className={`filter-btn ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>{s}</button>
        ))}
      </div>

      {appointments.length > 0 ? (
        <div className="cards-grid">
          {appointments.map(a => (
            <div key={a.id} className="list-card">
              <div className="avatar-sm">{(a.client_name || '?').charAt(0)}</div>
              <div className="list-card-info">
                <h4>{a.client_name || 'Unknown Client'}</h4>
                <p><Calendar size={13} style={{display:'inline',verticalAlign:'middle',marginRight:4}} />{a.appointment_date} · <Clock size={13} style={{display:'inline',verticalAlign:'middle',marginRight:4}} />{a.appointment_time}</p>
                <p style={{marginTop:2}}>{a.consultation_type}</p>
              </div>
              <div className="list-card-meta">
                <span className={`status-badge ${getBadgeClass(a.status)}`}>{a.status}</span>
                <div className="action-btns">
                  <button className="btn-icon" onClick={() => openEdit(a)}><Edit2 size={15} /></button>
                  <button className="btn-icon danger" onClick={() => handleDelete(a.id)}><Trash2 size={15} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Calendar size={40} />
          <h3>No appointments</h3>
          <p>{statusFilter !== 'All' ? `No ${statusFilter.toLowerCase()} appointments` : 'Schedule your first session'}</p>
          <button className="btn-primary" onClick={openCreate}><Plus size={18} /> New Appointment</button>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editing ? 'Edit Appointment' : 'New Appointment'}</h3>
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
              <div className="form-row">
                <div className="form-group"><label>Date *</label><input type="date" required value={form.appointment_date} onChange={e => setForm({...form, appointment_date: e.target.value})} /></div>
                <div className="form-group"><label>Time *</label><input required value={form.appointment_time} onChange={e => setForm({...form, appointment_time: e.target.value})} placeholder="e.g. 10:00 AM" /></div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Consultation Type</label>
                  <select value={form.consultation_type} onChange={e => setForm({...form, consultation_type: e.target.value})}>
                    {TYPE_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">{editing ? 'Update' : 'Schedule'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
