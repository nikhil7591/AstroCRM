import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { consultationAPI, clientAPI, aiAPI } from '../services/api';
import { Plus, X, FileText, Edit2, Trash2, Sparkles, Wand2 } from 'lucide-react';
import './CrudPages.css';

export default function ConsultationsPage() {
  const [consultations, setConsultations] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [selected, setSelected] = useState(null);
  const [aiLoading, setAiLoading] = useState('');
  const [form, setForm] = useState({ client_id: '', consultation_notes: '', ai_summary: '' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [cRes, clRes] = await Promise.all([consultationAPI.list(), clientAPI.list()]);
      setConsultations(cRes.data);
      setClients(clRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ client_id: clients[0]?.id || '', consultation_notes: '', ai_summary: '' });
    setShowModal(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({ client_id: c.client_id, consultation_notes: c.consultation_notes || '', ai_summary: c.ai_summary || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, client_id: parseInt(form.client_id) };
    try {
      if (editing) await consultationAPI.update(editing.id, payload);
      else await consultationAPI.create(payload);
      setShowModal(false);
      loadData();
    } catch (err) { alert(err.response?.data?.detail || 'Error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this consultation?')) return;
    try { await consultationAPI.delete(id); loadData(); if (selected?.id === id) setSelected(null); } catch (err) { alert('Error'); }
  };

  const handleSummarize = async (consult) => {
    setAiLoading('summarize');
    setSelected(consult);
    try {
      const res = await aiAPI.summarize({ consultation_id: consult.id });
      setSelected(prev => ({ ...prev, ai_summary: res.data.summary }));
      loadData();
    } catch (err) { console.error(err); }
    finally { setAiLoading(''); }
  };

  const handleSuggestFollowup = async (consult) => {
    setAiLoading('followup');
    setSelected(consult);
    try {
      const res = await aiAPI.suggestFollowup({ consultation_id: consult.id });
      setSelected(prev => ({ ...prev, _followupSuggestion: res.data.suggestion }));
    } catch (err) { console.error(err); }
    finally { setAiLoading(''); }
  };

  return (
    <div className="crud-page animate-slide-up">
      <div className="page-header">
        <div><h1>Consultations</h1><p className="page-subtitle">Record and review session notes</p></div>
        <button className="btn-primary" onClick={openCreate}><Plus size={18} /> New Consultation</button>
      </div>

      <div className="content-split">
        <div className="table-container">
          {consultations.length > 0 ? (
            <div className="cards-grid">
              {consultations.map(c => (
                <div key={c.id} className={`list-card ${selected?.id === c.id ? 'selected' : ''}`} onClick={() => setSelected(c)}>
                  <div className="avatar-sm">{(c.client_name || '?').charAt(0)}</div>
                  <div className="list-card-info">
                    <h4>{c.client_name || 'Unknown'}</h4>
                    <p>{c.consultation_notes ? c.consultation_notes.substring(0, 80) + '...' : 'No notes'}</p>
                    <p style={{fontSize:'0.75rem',color:'var(--color-text-lighter)',marginTop:2}}>{c.created_at ? new Date(c.created_at).toLocaleDateString() : ''}</p>
                  </div>
                  <div className="list-card-meta">
                    {c.ai_summary && <span className="status-badge badge-completed">AI Summary</span>}
                    <div className="action-btns">
                      <button className="btn-icon" onClick={e => {e.stopPropagation(); openEdit(c);}}><Edit2 size={15} /></button>
                      <button className="btn-icon danger" onClick={e => {e.stopPropagation(); handleDelete(c.id);}}><Trash2 size={15} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <FileText size={40} />
              <h3>No consultations</h3>
              <p>Record your first session notes</p>
              <button className="btn-primary" onClick={openCreate}><Plus size={18} /> New Consultation</button>
            </div>
          )}
        </div>

        {selected && (
          <div className="detail-panel">
            <div className="detail-header">
              <div className="detail-avatar">{(selected.client_name || '?').charAt(0)}</div>
              <div><h3>{selected.client_name}</h3><p className="detail-sub">{selected.created_at ? new Date(selected.created_at).toLocaleDateString() : ''}</p></div>
              <button className="btn-close" onClick={() => setSelected(null)}><X size={16} /></button>
            </div>

            <div className="detail-notes">
              <h4>Consultation Notes</h4>
              <p>{selected.consultation_notes || 'No notes recorded'}</p>
            </div>

            <div className="ai-actions">
              <button className="btn-ai" onClick={() => handleSummarize(selected)} disabled={aiLoading === 'summarize'}>
                <Sparkles size={14} /> {aiLoading === 'summarize' ? 'Generating...' : 'AI Summary'}
              </button>
              <button className="btn-ai" onClick={() => handleSuggestFollowup(selected)} disabled={aiLoading === 'followup'}>
                <Wand2 size={14} /> {aiLoading === 'followup' ? 'Generating...' : 'Suggest Follow-Up'}
              </button>
            </div>

            {(selected.ai_summary) && (
              <div className="ai-brief-panel" style={{marginTop:16}}>
                <h4><Sparkles size={16} /> AI Summary</h4>
                <div className="markdown-content">
                  <ReactMarkdown>{selected.ai_summary}</ReactMarkdown>
                </div>
              </div>
            )}

            {selected._followupSuggestion && (
              <div className="ai-brief-panel" style={{marginTop:12}}>
                <h4><Wand2 size={16} /> Follow-Up Suggestion</h4>
                <div className="markdown-content">
                  <ReactMarkdown>{selected._followupSuggestion}</ReactMarkdown>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editing ? 'Edit Consultation' : 'New Consultation'}</h3>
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
                <label>Consultation Notes</label>
                <textarea rows={8} value={form.consultation_notes} onChange={e => setForm({...form, consultation_notes: e.target.value})} placeholder="Record your detailed consultation notes here — planetary observations, remedies discussed, client concerns..." />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">{editing ? 'Update' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
