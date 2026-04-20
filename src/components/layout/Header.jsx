import { useState } from 'react';
import { Bell, LogOut, User, ShieldCheck, CheckCircle, AlertTriangle, Info, Trash2, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';
import { Avatar } from '../ui/FormElements';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { formatDate } from '../../lib/utils';

export default function Header({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { getNotifications, deleteNotification } = useData();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const notifications = getNotifications();
  const unreadCount = notifications.length;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-white/80 backdrop-blur-md border-b border-surface-200 flex items-center justify-between px-4 md:px-6 shrink-0 z-20 sticky top-0 shadow-sm relative">
      
      <div className="flex items-center gap-4">
        <button 
          onClick={onMenuClick}
          className="p-2 -ml-2 text-surface-500 hover:text-primary-600 hover:bg-primary-50 rounded-xl lg:hidden transition-colors"
        >
          <Menu size={24} />
        </button>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative">
          <button 
            onClick={() => { setNotificationsOpen(!notificationsOpen); setProfileOpen(false); }}
            className={cn(
              "relative p-2 rounded-full transition-all duration-200",
              notificationsOpen ? "bg-primary-50 text-primary-600 shadow-sm border border-primary-100" : "text-surface-500 hover:text-surface-800 hover:bg-surface-50 border border-transparent"
            )}
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 h-2.5 w-2.5 bg-danger-500 rounded-full ring-2 ring-white animate-pulse"></span>
            )}
          </button>

          {notificationsOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setNotificationsOpen(false)}></div>
              <div className="absolute right-0 mt-3 w-80 bg-white border border-surface-200 shadow-lg rounded-2xl z-20 overflow-hidden animate-slide-up origin-top-right">
                <div className="px-4 py-3 border-b border-surface-100 flex items-center justify-between bg-surface-50/50">
                  <h3 className="text-sm font-bold text-surface-900 tracking-wide">Notifications</h3>
                  <span className="text-[10px] font-bold bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full border border-primary-200">
                    {unreadCount} NEW
                  </span>
                </div>
                
                <div className="max-h-[360px] overflow-y-auto custom-scrollbar">
                  {notifications.length === 0 ? (
                    <div className="py-12 px-6 text-center">
                      <div className="h-12 w-12 rounded-2xl bg-surface-50 flex items-center justify-center mx-auto mb-3 border border-surface-200">
                        <Bell className="text-surface-400" size={20} />
                      </div>
                      <p className="text-sm font-medium text-surface-600">No new alerts</p>
                      <p className="text-xs text-surface-400 mt-1">We'll notify you when there's an update.</p>
                    </div>
                  ) : (
                    notifications.map(notif => (
                      <div key={notif.id} className="p-4 border-b border-surface-100 hover:bg-surface-50/80 transition-colors group relative">
                        <div className="flex gap-3">
                          <div className={cn(
                            "h-8 w-8 rounded-lg shrink-0 flex items-center justify-center",
                            notif.type === 'error' ? "bg-danger-50 text-danger-600 border border-danger-100" : 
                            notif.type === 'warning' ? "bg-warning-50 text-warning-600 border border-warning-100" : 
                            "bg-primary-50 text-primary-600 border border-primary-100"
                          )}>
                            {notif.type === 'error' ? <AlertTriangle size={16} /> : 
                             notif.type === 'warning' ? <AlertTriangle size={16} /> : 
                             <Info size={16} />}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-surface-900">{notif.title}</p>
                            <p className="text-xs text-surface-600 mt-0.5 leading-relaxed">{notif.message}</p>
                            <p className="text-[10px] text-surface-400 mt-2 font-semibold uppercase tracking-widest">{formatDate(notif.createdAt)}</p>
                          </div>
                        </div>
                        <button 
                          onClick={() => deleteNotification(notif.id)}
                          className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 p-1.5 bg-white text-surface-400 hover:text-danger-600 hover:bg-danger-50 rounded-lg shadow-sm border border-surface-200 transition-all"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
                
                <button className="w-full py-3 bg-surface-50 text-xs font-bold text-surface-500 hover:text-primary-600 hover:bg-primary-50 transition-all border-t border-surface-200 uppercase tracking-widest">
                  View All Activity
                </button>
              </div>
            </>
          )}
        </div>

        <div className="relative">
          <button 
            className="flex items-center gap-3 hover:bg-surface-50 p-1 bg-white pr-4 rounded-full transition-colors border border-surface-200 shadow-sm hover:shadow"
            onClick={() => setProfileOpen(!profileOpen)}
          >
            <Avatar name={user?.name} email={user?.email} size="sm" className="shadow-sm" />
            <div className="hidden md:block text-left">
              <p className="text-sm font-bold text-surface-900 leading-tight">{user?.name}</p>
              <p className="text-[10px] font-bold text-surface-500 uppercase tracking-widest mt-0.5">{user?.role === 'ADMIN' ? 'Administrator' : 'Class CP'}</p>
            </div>
          </button>

          {profileOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)}></div>
              <div className="absolute right-0 mt-2 w-56 bg-white border border-surface-200 shadow-xl rounded-2xl z-20 py-2 animate-slide-up">
                <div className="px-5 py-3 border-b border-surface-100 mb-2 bg-surface-50/50">
                  <p className="text-sm font-bold text-surface-900 truncate">{user?.name}</p>
                  <p className="text-xs font-medium text-surface-500 truncate mt-0.5">{user?.email}</p>
                </div>
                
                {user?.role === 'CP' && (
                  <button 
                    onClick={() => { setProfileOpen(false); navigate('/cp/profile'); }}
                    className="w-full flex items-center gap-3 px-5 py-2.5 text-sm font-semibold text-surface-600 hover:text-primary-700 hover:bg-primary-50 transition-colors"
                  >
                    <User size={16} /> My Profile
                  </button>
                )}
                
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-5 py-2.5 text-sm font-semibold text-danger-600 hover:text-danger-700 hover:bg-danger-50 transition-colors mt-1"
                >
                  <LogOut size={16} /> Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
