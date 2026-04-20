import { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';

export default function DashboardLayout({ requireRole }) {
  const { user, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireRole) {
    const isAllowed = Array.isArray(requireRole) ? requireRole.includes(user.role) : user.role === requireRole;
    if (!isAllowed) {
      const roles = {
        'SYSTEM_BUILDER': '/builder',
        'ADMIN': '/admin',
        'CP': '/cp'
      };
      return <Navigate to={roles[user.role] || '/login'} replace />;
    }
  }

  return (
    <div className="flex h-screen bg-surface-50 overflow-hidden font-sans relative">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-surface-900/40 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 md:p-8 z-10 custom-scrollbar page-enter">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
