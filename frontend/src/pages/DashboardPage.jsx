import { useState, useEffect } from 'react';
import { dashboardAPI, aiAPI } from '../services/api';
import { Users, Calendar, FileText, Bell, TrendingUp, Sparkles, Sun, Star } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import './DashboardPage.css';

const COLORS = ['#5A0F1A', '#FC5732', '#C8A44D', '#059669'];

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [chartData, setChartData] = useState(null);
  const [insights, setInsights] = useState('');
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [statsRes, activityRes, chartRes] = await Promise.all([
        dashboardAPI.getStats(),
        dashboardAPI.getRecentActivity(),
        dashboardAPI.getChartData(),
      ]);
      setStats(statsRes.data);
      setActivity(activityRes.data);
      setChartData(chartRes.data);
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateInsights = async () => {
    setLoadingInsights(true);
    try {
      const res = await aiAPI.extractInsights();
      setInsights(res.data.insights);
    } catch (err) {
      setInsights('Unable to generate insights at this time.');
    } finally {
      setLoadingInsights(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <Sun className="loading-icon" size={32} />
        <p>Loading your cosmic dashboard...</p>
      </div>
    );
  }

  const kpiCards = [
    { label: 'Total Clients', value: stats?.total_clients || 0, icon: Users, color: 'primary' },
    { label: 'Upcoming Sessions', value: stats?.upcoming_appointments || 0, icon: Calendar, color: 'accent' },
    { label: 'Consultations', value: stats?.completed_consultations || 0, icon: FileText, color: 'gold' },
    { label: 'Pending Follow-Ups', value: stats?.pending_followups || 0, icon: Bell, color: 'warning' },
  ];

  const statusData = chartData?.appointment_status
    ? Object.entries(chartData.appointment_status).map(([name, value]) => ({ name, value }))
    : [];

  const typeData = chartData?.consultation_types || [];

  const getActivityIcon = (type) => {
    switch (type) {
      case 'client': return <Users size={16} />;
      case 'appointment': return <Calendar size={16} />;
      case 'consultation': return <FileText size={16} />;
      default: return <Star size={16} />;
    }
  };

  return (
    <div className="dashboard-page animate-slide-up">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="page-subtitle">Your astrological practice at a glance</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        {kpiCards.map((card) => (
          <div key={card.label} className={`kpi-card kpi-${card.color}`}>
            <div className="kpi-icon-wrap">
              <card.icon size={22} />
            </div>
            <div className="kpi-info">
              <span className="kpi-value">{card.value}</span>
              <span className="kpi-label">{card.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="charts-row">
        <div className="chart-card">
          <h3>Appointment Status</h3>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" paddingAngle={4}>
                  {statusData.map((entry, i) => (
                    <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-chart">No appointment data yet</div>
          )}
          <div className="chart-legend">
            {statusData.map((entry, i) => (
              <div key={entry.name} className="legend-item">
                <div className="legend-dot" style={{ background: COLORS[i % COLORS.length] }}></div>
                <span>{entry.name}: {entry.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-card">
          <h3>Consultation Types</h3>
          {typeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={typeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-chart">No consultation type data yet</div>
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="bottom-row">
        {/* Recent Activity */}
        <div className="activity-card">
          <h3>Recent Activity</h3>
          {activity.length > 0 ? (
            <div className="activity-list">
              {activity.map((item, i) => (
                <div key={i} className="activity-item">
                  <div className={`activity-icon ${item.type}`}>
                    {getActivityIcon(item.type)}
                  </div>
                  <div className="activity-info">
                    <span className="activity-message">{item.message}</span>
                    <span className="activity-date">{item.date}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state-small">
              <Star size={24} />
              <p>No recent activity</p>
            </div>
          )}
        </div>

        {/* AI Insights */}
        <div className="insights-card">
          <div className="insights-header">
            <h3><Sparkles size={20} /> AI Insights</h3>
            <button className="btn-gold" onClick={handleGenerateInsights} disabled={loadingInsights}>
              {loadingInsights ? 'Generating...' : 'Generate Insights'}
            </button>
          </div>
          {insights ? (
            <div className="insights-content">
              <pre className="insights-text">{insights}</pre>
            </div>
          ) : (
            <div className="empty-state-small">
              <Sparkles size={24} />
              <p>Click "Generate Insights" to analyze your practice data with AI</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
