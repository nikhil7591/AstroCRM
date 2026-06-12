import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { aiAPI, clientAPI } from '../services/api';
import { Sparkles, Brain, Users, TrendingUp, Wand2, Star } from 'lucide-react';
import './CrudPages.css';

export default function AIInsightsPage() {
  const [insights, setInsights] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('kundali');
  const [clients, setClients] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState('');

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const res = await clientAPI.list();
      setClients(res.data);
    } catch (err) { console.error('Failed to load clients', err); }
  };

  const handleGeneratePractice = async () => {
    setLoading(true);
    try {
      const res = await aiAPI.extractInsights();
      setInsights(res.data.insights);
    } catch (err) { setInsights('Unable to generate insights.'); }
    finally { setLoading(false); }
  };

  const handleGenerateKundali = async () => {
    if (!selectedClientId) return;
    setLoading(true);
    try {
      const res = await aiAPI.kundaliInsights({ client_id: selectedClientId });
      setInsights(res.data.insights);
    } catch (err) { setInsights('Unable to generate Kundali insights.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="crud-page animate-slide-up">
      <div className="page-header">
        <div><h1>AI Insights</h1><p className="page-subtitle">AI-powered astrological analysis</p></div>
      </div>

      <div className="tabs" style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
        <button
          className={`tab-btn ${activeTab === 'kundali' ? 'active' : ''}`}
          onClick={() => { setActiveTab('kundali'); setInsights(''); }}
        >
          <Star size={18} /> Kundali GPT
        </button>
        <button
          className={`tab-btn ${activeTab === 'practice' ? 'active' : ''}`}
          onClick={() => { setActiveTab('practice'); setInsights(''); }}
        >
          <Brain size={18} /> Practice Insights
        </button>
      </div>

      {activeTab === 'kundali' && (
        <div style={{ background: 'var(--color-bg-white)', padding: 24, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border-light)', marginBottom: 28 }}>
          <h3 style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}><Star size={20} className="text-gold" /> Personalized Kundali AI</h3>
          <p style={{ color: 'var(--color-text-light)', marginBottom: 20 }}>Select a client to generate deep astrological insights based on their real birth data.</p>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <select
              className="form-input"
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
              style={{ flex: 1, maxWidth: 300 }}
            >
              <option value="">-- Select Client --</option>
              {clients.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.dob || 'No DOB'})</option>
              ))}
            </select>
            <button className="btn-gold" onClick={handleGenerateKundali} disabled={loading || !selectedClientId} style={{ padding: '10px 24px', display: 'flex', alignItems: 'center', gap: 8, borderRadius: 'var(--radius-md)' }}>
              <Sparkles size={18} />
              {loading ? 'Analyzing Chart...' : 'Generate Kundali Insights'}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'practice' && (
        <>
          {/* Feature Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 28 }}>
            <div className="insight-feature-card">
              <div className="insight-icon"><Brain size={24} /></div>
              <h4>Pattern Recognition</h4>
              <p>Identify common concerns and recurring planetary patterns across all client consultations</p>
            </div>
            <div className="insight-feature-card">
              <div className="insight-icon"><TrendingUp size={24} /></div>
              <h4>Trend Analysis</h4>
              <p>Track which consultation types and remedies are most requested by your clients</p>
            </div>
            <div className="insight-feature-card">
              <div className="insight-icon"><Wand2 size={24} /></div>
              <h4>Recommendations</h4>
              <p>Get AI-suggested actions to improve your practice and client satisfaction</p>
            </div>
          </div>

          {/* Generate Button */}
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <button className="btn-gold" onClick={handleGeneratePractice} disabled={loading} style={{ padding: '14px 36px', fontSize: '1rem', borderRadius: 'var(--radius-md)', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={18} />
              {loading ? 'Analyzing your practice data...' : 'Generate Practice Insights'}
            </button>
          </div>
        </>
      )}

      {/* Results */}
      {insights && (
        <div className="ai-brief-panel animate-slide-up" style={{ maxWidth: 800, margin: '0 auto', background: 'var(--color-bg-white)', padding: 32, borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)', border: '1px solid var(--color-gold-lighter)' }}>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, color: 'var(--color-gold)', fontSize: '1.2rem', borderBottom: '1px solid var(--color-border-light)', paddingBottom: 16 }}>
            <Sparkles size={20} />
            {activeTab === 'kundali' ? 'Kundali AI Insights' : 'Practice Insights'}
          </h4>
          <div className="markdown-content">
            <ReactMarkdown>{insights}</ReactMarkdown>
          </div>
        </div>
      )}

      {!insights && !loading && activeTab === 'practice' && (
        <div className="empty-state">
          <Sparkles size={40} />
          <h3>Ready to analyze</h3>
          <p>Click "Generate Practice Insights" to analyze patterns across all your consultation data</p>
        </div>
      )}

      <style>{`
        .insight-feature-card {
          background: var(--color-bg-white);
          border: 1px solid var(--color-border-light);
          border-radius: var(--radius-lg);
          padding: 28px;
          text-align: center;
          transition: all 0.2s ease;
        }
        .insight-feature-card:hover {
          border-color: var(--color-gold);
          box-shadow: var(--shadow-gold);
          transform: translateY(-2px);
        }
        .insight-icon {
          width: 56px; height: 56px;
          background: var(--color-gold-lighter);
          color: var(--color-gold);
          border-radius: 14px;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 16px;
        }
        .insight-feature-card h4 {
          font-family: var(--font-body);
          font-size: 1rem;
          color: var(--color-text);
          margin-bottom: 8px;
          font-weight: 600;
        }
        .insight-feature-card p {
          font-size: 0.8125rem;
          color: var(--color-text-light);
          line-height: 1.5;
        }
        .tabs { border-bottom: 1px solid var(--color-border-light); padding-bottom: 8px; }
        .tab-btn {
          background: none; border: none; padding: 8px 16px; font-size: 1rem; color: var(--color-text-light);
          cursor: pointer; display: flex; align-items: center; gap: 8px; border-bottom: 2px solid transparent; transition: all 0.2s;
        }
        .tab-btn:hover { color: var(--color-gold); }
        .tab-btn.active { color: var(--color-gold); border-bottom-color: var(--color-gold); font-weight: 600; }
        .text-gold { color: var(--color-gold); }
      `}</style>
    </div>
  );
}
