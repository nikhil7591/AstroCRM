import { useState, useRef, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, Calendar, FileText, Bell, Sparkles,
  LogOut, Menu, X, Search, Sun, Moon, Star, User, Settings, ArrowLeft
} from 'lucide-react';
import './AppLayout.css';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/clients', icon: Users, label: 'Clients' },
  { to: '/appointments', icon: Calendar, label: 'Appointments' },
  { to: '/consultations', icon: FileText, label: 'Consultations' },
  { to: '/followups', icon: Bell, label: 'Follow-Ups' },
  { to: '/ai-insights', icon: Sparkles, label: 'AI Insights' },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-icon">
              <Sun size={20} />
            </div>
            {sidebarOpen && <span className="brand-text">AstroCRM</span>}
          </div>
          <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} />
              {sidebarOpen && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-decorative">
            <Star size={12} className="star star-1" />
            <Moon size={14} className="star star-2" />
            <Star size={10} className="star star-3" />
          </div>
          <button className="nav-item logout-btn" onClick={handleLogout}>
            <LogOut size={20} />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`main-wrapper ${sidebarOpen ? '' : 'expanded'}`}>
        {/* Header */}
        <header className="app-header">
          <div className="header-left" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <button className="mobile-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <Menu size={20} />
            </button>
            <button 
              onClick={() => navigate(-1)} 
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: '50%', border: 'none', background: 'var(--color-bg)', color: 'var(--color-text)', cursor: 'pointer', transition: 'background 0.2s ease' }}
              onMouseOver={(e) => e.currentTarget.style.background = 'var(--color-border-light)'}
              onMouseOut={(e) => e.currentTarget.style.background = 'var(--color-bg)'}
              title="Go Back"
            >
              <ArrowLeft size={18} />
            </button>
          </div>
          <div className="header-right">
            <div className="user-greeting">
              <span className="greeting-text">Namaste,</span>
              <span className="user-name">{user?.name || 'Astrologer'}</span>
            </div>
            <div className="user-menu" ref={dropdownRef}>
              <div className="user-avatar" onClick={() => setDropdownOpen(!dropdownOpen)}>
                {(user?.name || 'A').charAt(0).toUpperCase()}
              </div>
              
              {dropdownOpen && (
                <div className="user-dropdown">
                  <Link to="/profile" className="user-dropdown-item" onClick={() => setDropdownOpen(false)}>
                    <User size={16} /> My Profile
                  </Link>
                  <Link to="/settings" className="user-dropdown-item" onClick={() => setDropdownOpen(false)}>
                    <Settings size={16} /> Settings
                  </Link>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="main-content fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
