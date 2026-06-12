import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { User, Shield } from 'lucide-react';
import './CrudPages.css';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || '', email: user.email || '', password: '' });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const dataToUpdate = { name: form.name, email: form.email };
      if (form.password) {
        dataToUpdate.password = form.password;
      }
      
      const res = await authAPI.updateProfile(dataToUpdate);
      setUser(res.data);
      setMessage('Profile updated successfully!');
      setForm(prev => ({ ...prev, password: '' }));
      
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <div className="loading-state">Loading profile...</div>;

  return (
    <div className="crud-page animate-slide-up">
      <div className="page-header">
        <div>
          <h1>My Profile</h1>
          <p className="page-subtitle">Manage your account settings and credentials</p>
        </div>
      </div>

      <div className="content-split" style={{ maxWidth: 800 }}>
        <div className="table-container" style={{ padding: 30, background: 'var(--color-bg-white)', borderRadius: 'var(--radius-lg)' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 30, paddingBottom: 30, borderBottom: '1px solid var(--color-border-light)' }}>
            <div className="detail-avatar" style={{ width: 80, height: 80, fontSize: '2rem' }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 style={{ margin: 0, color: 'var(--color-text)' }}>{user.name}</h2>
              <p style={{ color: 'var(--color-text-light)', margin: 0 }}>Astrologer Account</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="modal-form">
            <h3 style={{ fontSize: '1.1rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <User size={18} style={{ color: 'var(--color-gold)' }} /> Personal Information
            </h3>
            
            <div className="form-row">
              <div className="form-group">
                <label>Full Name</label>
                <input 
                  required 
                  value={form.name} 
                  onChange={e => setForm({...form, name: e.target.value})} 
                  placeholder="Your Name" 
                />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input 
                  required 
                  type="email" 
                  value={form.email} 
                  onChange={e => setForm({...form, email: e.target.value})} 
                  placeholder="your@email.com" 
                />
              </div>
            </div>

            <h3 style={{ fontSize: '1.1rem', marginTop: 24, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Shield size={18} style={{ color: 'var(--color-gold)' }} /> Security
            </h3>

            <div className="form-group" style={{ maxWidth: '50%' }}>
              <label>New Password</label>
              <input 
                type="password" 
                value={form.password} 
                onChange={e => setForm({...form, password: e.target.value})} 
                placeholder="Leave blank to keep current" 
              />
              <p style={{ fontSize: '0.8rem', color: 'var(--color-text-lighter)', marginTop: 4 }}>
                Only fill this if you want to change your password.
              </p>
            </div>

            {message && <div style={{ padding: 12, background: 'var(--color-success-light)', color: 'var(--color-success)', borderRadius: 'var(--radius-sm)', marginTop: 16, fontSize: '0.9rem' }}>{message}</div>}
            {error && <div style={{ padding: 12, background: 'var(--color-danger-light)', color: 'var(--color-danger)', borderRadius: 'var(--radius-sm)', marginTop: 16, fontSize: '0.9rem' }}>{error}</div>}

            <div className="modal-actions" style={{ marginTop: 30, paddingTop: 20, borderTop: '1px solid var(--color-border-light)' }}>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}
