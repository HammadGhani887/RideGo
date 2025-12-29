import React, { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Car, 
  DollarSign, 
  Navigation, 
  Monitor, 
  Bell,
  Menu,
  X,
  LogOut,
  MapPin
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/drivers', icon: Users, label: 'Manage Drivers' },
  { path: '/vehicles', icon: Car, label: 'Manage Vehicles' },
  { path: '/pricing', icon: DollarSign, label: 'Pricing' },
  { path: '/rides', icon: Navigation, label: 'Manage Rides' },
  { path: '/monitoring', icon: Monitor, label: 'Monitoring' },
  { path: '/notifications', icon: Bell, label: 'Notifications' },
];

function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { admin, logout } = useAdmin();
  const location = useLocation();

  const getPageTitle = () => {
    const item = navItems.find(item => item.path === location.pathname);
    return item ? item.label : 'Dashboard';
  };

  return (
    <div className="app-container">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <MapPin size={28} color="#FBBF24" />
            <div>
              <h1>RideGo</h1>
              <span>Admin</span>
            </div>
          </div>
        </div>
        
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
              end={item.path === '/'}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        
        <div className="sidebar-footer">
          <button className="nav-item" onClick={logout} style={{ width: '100%', border: 'none', background: 'none', cursor: 'pointer' }}>
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
      
      {sidebarOpen && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 99,
          }}
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button 
              className="menu-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <h2 className="page-title">{getPageTitle()}</h2>
          </div>
          
          <div className="topbar-right">
            <div className="admin-profile">
              <div className="admin-avatar">
                {admin?.name?.charAt(0) || 'A'}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: 500 }}>{admin?.name}</span>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {admin?.role === 'super_admin' ? 'Super Admin' : 'Admin'}
                </span>
              </div>
            </div>
          </div>
        </header>
        
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default Layout;
