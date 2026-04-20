import { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Building2, 
  Users, 
  BookOpen, 
  LayoutDashboard, 
  Library, 
  Bell, 
  ShieldCheck, 
  UserCheck, 
  Clock, 
  CheckCircle2,
  X,
  BarChart2
} from 'lucide-react';
import { cn } from '../../lib/utils';

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const location = useLocation();

  const adminLinks = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Manage CPs', path: '/admin/cps', icon: Users },
    { name: 'Announcements', path: '/admin/notifications', icon: Bell },
  ];

  const builderLinks = [
    { name: 'Coordination Logs', path: '/builder', icon: LayoutDashboard },
    { name: 'Colleges', path: '/infra/colleges', icon: Building2 },
    { name: 'Departments', path: '/infra/departments', icon: Library },
    { name: 'Traffic Intel', path: '/builder/traffic', icon: ShieldCheck },
  ];

  const cpLinks = [
    { name: 'Dashboard', path: '/cp', icon: LayoutDashboard },
    { name: 'CPs Overview', path: '/cp/overview', icon: Users },
    { name: 'Available Rooms', path: '/cp/available', icon: Library },
    { name: 'Active Bookings', path: '/cp/booked', icon: CheckCircle2 },
    { name: 'My Profile', path: '/cp/profile', icon: UserCheck },
  ];

  const links = user?.role === 'SYSTEM_BUILDER' 
    ? builderLinks 
    : user?.role === 'ADMIN' 
      ? adminLinks 
      : cpLinks;

  return (
    <>
      <aside 
        className={cn(
          "fixed inset-y-0 left-0 w-72 bg-white border-r border-surface-200 z-50 flex flex-col transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 lg:z-auto",
          isOpen ? "translate-x-0 shadow-2xl lg:shadow-none" : "-translate-x-full"
        )}
      >
        <div className="h-16 flex items-center justify-between px-6 border-b border-surface-100 shrink-0">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center text-surface-50 shadow-lg shadow-primary-600/20">
              <ShieldCheck size={18} />
            </div>
            <span className="font-black text-lg tracking-tight text-surface-900">UR <span className="text-primary-600">BOOKING</span></span>
          </Link>
          <button 
            onClick={onClose}
            className="p-1.5 text-surface-400 hover:text-surface-600 hover:bg-surface-50 rounded-lg lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-1.5 custom-scrollbar">
          <p className="px-3 pb-2 text-[10px] font-black text-surface-400 uppercase tracking-[0.2em]">Menu</p>
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              onClick={() => {
                if (window.innerWidth < 1024) onClose();
              }}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative",
                isActive 
                  ? "bg-primary-50 text-primary-700 font-bold shadow-sm" 
                  : "text-surface-500 hover:bg-surface-50 hover:text-surface-700"
              )}
            >
              {({ isActive }) => {
                const Icon = link.icon;
                return (
                  <>
                    <Icon size={20} className={cn(
                      "transition-colors",
                      isActive ? "text-primary-600" : "group-hover:text-surface-700"
                    )} />
                    <span className="text-sm tracking-tight">{link.name}</span>
                    {isActive && (
                      <div className="absolute left-0 w-1 h-5 bg-primary-600 rounded-r-full" />
                    )}
                  </>
                );
              }}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
