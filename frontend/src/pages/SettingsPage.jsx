import { useState } from 'react';
import { Settings, Bell, Palette, Calendar as CalendarIcon, Shield } from 'lucide-react';
import './CrudPages.css';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: false,
    darkMode: false,
    googleCalendarSync: true,
    twoFactorAuth: false,
  });

  const handleToggle = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="crud-page animate-slide-up">
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p className="page-subtitle">Manage your app preferences and integrations</p>
        </div>
      </div>

      <div className="content-split" style={{ maxWidth: 800 }}>
        <div className="table-container" style={{ padding: 30, background: 'var(--color-bg-white)', borderRadius: 'var(--radius-lg)' }}>
          
          {/* Notifications Section */}
          <div style={{ marginBottom: 40 }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid var(--color-border-light)', paddingBottom: 10 }}>
              <Bell size={18} style={{ color: 'var(--color-gold)' }} /> Notifications
            </h3>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
              <div>
                <strong style={{ display: 'block', color: 'var(--color-text)' }}>Email Summaries</strong>
                <span style={{ fontSize: '0.85rem', color: 'var(--color-text-light)' }}>Receive daily AI summaries of your appointments</span>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" checked={settings.emailNotifications} onChange={() => handleToggle('emailNotifications')} />
                <span className="slider round"></span>
              </label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
              <div>
                <strong style={{ display: 'block', color: 'var(--color-text)' }}>Push Notifications</strong>
                <span style={{ fontSize: '0.85rem', color: 'var(--color-text-light)' }}>Get notified for upcoming consultations</span>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" checked={settings.pushNotifications} onChange={() => handleToggle('pushNotifications')} />
                <span className="slider round"></span>
              </label>
            </div>
          </div>

          {/* Appearance Section */}
          <div style={{ marginBottom: 40 }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid var(--color-border-light)', paddingBottom: 10 }}>
              <Palette size={18} style={{ color: 'var(--color-gold)' }} /> Appearance
            </h3>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
              <div>
                <strong style={{ display: 'block', color: 'var(--color-text)' }}>Dark Mode</strong>
                <span style={{ fontSize: '0.85rem', color: 'var(--color-text-light)' }}>Switch to dark theme (Coming Soon)</span>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" checked={settings.darkMode} disabled onChange={() => handleToggle('darkMode')} />
                <span className="slider round disabled"></span>
              </label>
            </div>
          </div>

          {/* Integrations Section */}
          <div style={{ marginBottom: 40 }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid var(--color-border-light)', paddingBottom: 10 }}>
              <CalendarIcon size={18} style={{ color: 'var(--color-gold)' }} /> Integrations
            </h3>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
              <div>
                <strong style={{ display: 'block', color: 'var(--color-text)' }}>Google Calendar Sync</strong>
                <span style={{ fontSize: '0.85rem', color: 'var(--color-text-light)' }}>Automatically sync AstroCRM appointments to your Google Calendar</span>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" checked={settings.googleCalendarSync} onChange={() => handleToggle('googleCalendarSync')} />
                <span className="slider round"></span>
              </label>
            </div>
          </div>

          {/* Security Section */}
          <div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid var(--color-border-light)', paddingBottom: 10 }}>
              <Shield size={18} style={{ color: 'var(--color-gold)' }} /> Security
            </h3>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
              <div>
                <strong style={{ display: 'block', color: 'var(--color-text)' }}>Two-Factor Authentication</strong>
                <span style={{ fontSize: '0.85rem', color: 'var(--color-text-light)' }}>Add an extra layer of security to your account</span>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" checked={settings.twoFactorAuth} onChange={() => handleToggle('twoFactorAuth')} />
                <span className="slider round"></span>
              </label>
            </div>
          </div>

        </div>
      </div>

      <style>{`
        .toggle-switch {
          position: relative;
          display: inline-block;
          width: 44px;
          height: 24px;
        }
        .toggle-switch input {
          opacity: 0;
          width: 0;
          height: 0;
        }
        .slider {
          position: absolute;
          cursor: pointer;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: #ccc;
          transition: .4s;
        }
        .slider:before {
          position: absolute;
          content: "";
          height: 18px;
          width: 18px;
          left: 3px;
          bottom: 3px;
          background-color: white;
          transition: .4s;
        }
        input:checked + .slider {
          background-color: var(--color-success);
        }
        input:checked + .slider:before {
          transform: translateX(20px);
        }
        .slider.round {
          border-radius: 24px;
        }
        .slider.round:before {
          border-radius: 50%;
        }
        .slider.disabled {
          background-color: #e5e7eb;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}
