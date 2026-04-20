import { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import { generateId } from '../lib/store';
import { supabase } from '../lib/supabase';
import { Loader2 } from 'lucide-react';

const DataContext = createContext(null);

// Utility to convert Supabase snake_case to UI camelCase
function toCamel(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(v => toCamel(v));
  return Object.keys(obj).reduce((result, key) => {
    const camelKey = key.replace(/([-_][a-z])/ig, ($1) => $1.toUpperCase().replace('-', '').replace('_', ''));
    result[camelKey] = obj[key] !== null && typeof obj[key] === 'object' && !(obj[key] instanceof Date) ? toCamel(obj[key]) : obj[key];
    return result;
  }, {});
}

// Utility to convert UI camelCase to Supabase snake_case
function toSnake(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(v => toSnake(v));
  return Object.keys(obj).reduce((result, key) => {
    const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
    result[snakeKey] = obj[key] !== null && typeof obj[key] === 'object' && !(obj[key] instanceof Date) ? toSnake(obj[key]) : obj[key];
    return result;
  }, {});
}

// Utility to sanitize data types for Supabase (prevents "invalid input syntax for type integer")
function sanitizePayload(obj) {
  const numericFields = ['capacity', 'year', 'studentCount', 'student_count', 'studentcount'];
  const sanitized = { ...obj };
  
  Object.keys(sanitized).forEach(key => {
    if (numericFields.includes(key)) {
      const val = parseInt(sanitized[key], 10);
      sanitized[key] = isNaN(val) ? 0 : val;
    }
    // Convert empty strings to null for optional references (to prevent foreign key errors)
    if (sanitized[key] === '') sanitized[key] = null;
  });
  
  return sanitized;
}

export function DataProvider({ children }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    colleges: [],
    departments: [],
    classes: [],
    users: [],
    announcements: [],
    reports: [],
    bookingHistory: [],
    systemLogs: [],
    systemNotifications: []
  });

  const fetchData = useCallback(async () => {
    const [
      collegesRes, deptsRes, classesRes, usersRes, 
      annRes, reportsRes, historyRes, logsRes, notifRes
    ] = await Promise.all([
      supabase.from('colleges').select('*'),
      supabase.from('departments').select('*'),
      supabase.from('classes').select('*'),
      supabase.from('users').select('*'),
      supabase.from('announcements').select('*'),
      supabase.from('reports').select('*'),
      supabase.from('booking_history').select('*').order('booked_at', { ascending: false }),
      supabase.from('system_logs').select('*').order('timestamp', { ascending: false }).limit(500),
      supabase.from('system_notifications').select('*').order('created_at', { ascending: false })
    ]);

    let fetchedUsers = usersRes.data || [];
    
    // Auto-seed the Master Account if the database is completely empty to prevent lockout
    if (fetchedUsers.length === 0) {
      const masterUser = {
        id: 'builder_01',
        name: 'System Builder',
        email: 'yvesniyonkuru2022@gmail.com',
        password: 'UR-Master-2026',
        role: 'SYSTEM_BUILDER',
        created_at: new Date().toISOString(),
        is_verified: true
      };
      await supabase.from('users').insert([masterUser]);
      fetchedUsers = [masterUser];
    }

    setData({
      colleges: toCamel(collegesRes.data || []),
      departments: toCamel(deptsRes.data || []),
      classes: toCamel(classesRes.data || []),
      users: toCamel(fetchedUsers),
      announcements: toCamel(annRes.data || []),
      reports: toCamel(reportsRes.data || []),
      bookingHistory: toCamel(historyRes.data || []),
      systemLogs: toCamel(logsRes.data || []),
      systemNotifications: toCamel(notifRes.data || [])
    });
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refresh = useCallback(() => fetchData(), [fetchData]);

  /* ── Getters ── */
  const getColleges = useCallback(() => data.colleges, [data.colleges]);
  const getDepartments = useCallback(() => data.departments, [data.departments]);
  const getClasses = useCallback(() => data.classes, [data.classes]);
  const getUsers = useCallback(() => data.users, [data.users]);
  const getCPs = useCallback(() => data.users.filter(u => u.role === 'CP'), [data.users]);
  const getAdmins = useCallback(() => data.users.filter(u => u.role === 'ADMIN'), [data.users]);
  const getAnnouncements = () => [...data.announcements].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const getReports = () => [...data.reports].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const getSystemLogs = () => [...data.systemLogs].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  const getNotifications = () => [...data.systemNotifications].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const getBookingHistory = () => [...data.bookingHistory].sort((a, b) => new Date(b.bookedAt) - new Date(a.bookedAt));

  /* ── Mutators (Optimistic + Supabase Sync) ── */
  
  const addCollege = async (collegeData) => {
    const newItem = { id: generateId('c'), ...collegeData, createdAt: new Date().toISOString() };
    setData(prev => ({ ...prev, colleges: [...prev.colleges, newItem] }));
    const { error } = await supabase.from('colleges').insert([toSnake(sanitizePayload(newItem))]);
    if (error) { 
      console.error("Supabase College Insert Error:", error); 
      refresh(); 
      throw new Error(`Database Error: ${error.message || 'Check RLS policies or schema mismatch'}`); 
    }
    else logEvent('DATA', { name: 'Admin' }, `Added new college: ${newItem.name}`);
    return newItem;
  };

  const updateCollege = async (id, collegeData) => {
    setData(prev => ({ ...prev, colleges: prev.colleges.map(c => c.id === id ? { ...c, ...collegeData } : c) }));
    const { error } = await supabase.from('colleges').update(toSnake(collegeData)).eq('id', id);
    if (error) { console.error(error); refresh(); }
    else logEvent('DATA', { name: 'Admin' }, `Updated college ID: ${id}`);
  };

  const deleteCollege = async (id) => {
    setData(prev => ({ ...prev, colleges: prev.colleges.filter(c => c.id !== id) }));
    const { error } = await supabase.from('colleges').delete().eq('id', id);
    if (error) { console.error(error); refresh(); }
    else logEvent('DATA', { name: 'Admin' }, `Deleted college ID: ${id}`);
  };

  const addDepartment = async (deptData) => {
    const newItem = { id: generateId('d'), ...deptData, createdAt: new Date().toISOString() };
    setData(prev => ({ ...prev, departments: [...prev.departments, newItem] }));
    const { error } = await supabase.from('departments').insert([toSnake(sanitizePayload(newItem))]);
    if (error) { 
      console.error("Supabase Department Insert Error:", error); 
      refresh(); 
      throw new Error(`Database Error: ${error.message || 'Check RLS policies or schema mismatch'}`); 
    }
    else logEvent('DATA', { name: 'Admin' }, `Added new department: ${newItem.name}`);
    return newItem;
  };

  const updateDepartment = async (id, deptData) => {
    setData(prev => ({ ...prev, departments: prev.departments.map(d => d.id === id ? { ...d, ...deptData } : d) }));
    const { error } = await supabase.from('departments').update(toSnake(deptData)).eq('id', id);
    if (error) { console.error(error); refresh(); }
    else logEvent('DATA', { name: 'Admin' }, `Updated department ID: ${id}`);
  };

  const deleteDepartment = async (id) => {
    setData(prev => ({ ...prev, departments: prev.departments.filter(d => d.id !== id) }));
    const { error } = await supabase.from('departments').delete().eq('id', id);
    if (error) { console.error(error); refresh(); }
    else logEvent('DATA', { name: 'Admin' }, `Deleted department ID: ${id}`);
  };

  const addClass = async (classData) => {
    const newItem = { id: generateId('cl'), ...classData, bookedById: null, ownerId: null, isAvailable: false, isOccupied: false, createdAt: new Date().toISOString() };
    setData(prev => ({ ...prev, classes: [...prev.classes, newItem] }));
    const { error } = await supabase.from('classes').insert([toSnake(sanitizePayload(newItem))]);
    if (error) { 
      console.error("Supabase Class Insert Error:", error); 
      refresh(); 
      throw new Error(`Database Error: ${error.message || 'Check RLS policies or schema mismatch'}`); 
    }
    else logEvent('DATA', { name: 'Admin' }, `Added new classroom: ${newItem.name}`);
    return newItem;
  };

  const updateClass = async (id, classData) => {
    setData(prev => ({ ...prev, classes: prev.classes.map(c => c.id === id ? { ...c, ...classData } : c) }));
    const { error } = await supabase.from('classes').update(toSnake(classData)).eq('id', id);
    if (error) { console.error(error); refresh(); }
    else logEvent('DATA', { name: 'Admin' }, `Updated classroom ID: ${id}`);
  };

  const deleteClass = async (id) => {
    setData(prev => ({ ...prev, classes: prev.classes.filter(c => c.id !== id) }));
    const { error } = await supabase.from('classes').delete().eq('id', id);
    if (error) { console.error(error); refresh(); }
    else logEvent('DATA', { name: 'Admin' }, `Deleted classroom ID: ${id}`);
  };

  const bookClass = async (classId, userId, startTime, endTime) => {
    const user = data.users.find(u => u.id === userId);
    const cls = data.classes.find(c => c.id === classId);
    
    if (data.classes.find(c => c.bookedById === userId)) {
      throw new Error('You already have an active booking.');
    }
    if (!cls || (!cls.isAvailable && cls.ownerId !== userId)) {
      throw new Error('Room not available.');
    }
    if (cls.bookedById) {
      throw new Error('Room already booked.');
    }

    const updates = { bookedById: userId, startTime: startTime || '08:00 AM', endTime: endTime || '12:00 PM' };
    
    // Optimistic Update
    setData(prev => ({ ...prev, classes: prev.classes.map(c => c.id === classId ? { ...c, ...updates } : c) }));
    
    // Push updates
    const { error } = await supabase.from('classes').update(toSnake(updates)).eq('id', classId);
    
    if (!error) {
       const historyEntry = {
          id: generateId('h'), classId, userId, className: cls.name, cpName: user.name,
          date: new Date().toISOString().split('T')[0], startTime: updates.startTime, endTime: updates.endTime, bookedAt: new Date().toISOString()
       };
       setData(prev => ({ ...prev, bookingHistory: [historyEntry, ...prev.bookingHistory] }));
       await supabase.from('booking_history').insert([toSnake(historyEntry)]);
       logEvent('ACTION', user, `Booked room: ${cls.name}`);
    } else {
       console.error(error); refresh();
    }
  };

  const unbookClass = async (classId, userId) => {
    const user = data.users.find(u => u.id === userId);
    setData(prev => ({ ...prev, classes: prev.classes.map(c => c.id === classId ? { ...c, bookedById: null } : c) }));
    const { error } = await supabase.from('classes').update({ booked_by_id: null }).eq('id', classId);
    if (error) { console.error(error); refresh(); }
    else logEvent('ACTION', user, `Released room booking ID: ${classId}`);
  };

  const updateClassCapacity = async (classId, capacity) => {
    const num = parseInt(capacity, 10);
    setData(prev => ({ ...prev, classes: prev.classes.map(c => c.id === classId ? { ...c, capacity: num } : c) }));
    await supabase.from('classes').update({ capacity: num }).eq('id', classId);
  };

  const toggleAvailability = async (classId, isAvailable) => {
    setData(prev => ({ 
      ...prev, 
      classes: prev.classes.map(c => c.id === classId ? { ...c, isAvailable, bookedById: !isAvailable ? null : c.bookedById } : c) 
    }));
    await supabase.from('classes').update({ is_available: isAvailable, booked_by_id: !isAvailable ? null : undefined }).eq('id', classId);
  };

  const toggleOccupancy = async (classId, isOccupied) => {
    setData(prev => ({ ...prev, classes: prev.classes.map(c => c.id === classId ? { ...c, isOccupied } : c) }));
    await supabase.from('classes').update({ is_occupied: isOccupied }).eq('id', classId);
  };

  const addUser = async (userData) => {
    if (data.users.find(u => u.email.toLowerCase() === userData.email.toLowerCase())) {
      throw new Error('A user with this email already exists.');
    }
    const newItem = { id: generateId('u'), assignedClassId: null, isVerified: true, createdAt: new Date().toISOString(), ...userData };
    setData(prev => ({ ...prev, users: [...prev.users, newItem] }));
    const { error } = await supabase.from('users').insert([toSnake(sanitizePayload(newItem))]);
    if (error) { 
      console.error("Supabase User Insert Error:", error); 
      refresh(); 
      throw new Error(`Database Error: ${error.message || 'Check RLS policies or schema mismatch'}`); 
    }
    else logEvent('DATA', { name: 'Admin' }, `Registered new user (${userData.role}): ${userData.name}`);
    return newItem;
  };

  const addAdmin = (userData) => addUser({ ...userData, role: 'ADMIN' });

  const updateUser = async (id, userData) => {
    setData(prev => ({ ...prev, users: prev.users.map(u => u.id === id ? { ...u, ...userData } : u) }));
    const { error } = await supabase.from('users').update(toSnake(userData)).eq('id', id);
    if (error) { console.error(error); refresh(); }
    else logEvent('DATA', { name: 'Admin' }, `Modified user metadata for ID: ${id}`);
  };

  const deleteUser = async (id) => {
    const user = data.users.find(u => u.id === id);
    if (user?.assignedClassId) {
      await supabase.from('classes').update({ booked_by_id: null }).eq('id', user.assignedClassId);
    }
    setData(prev => ({ 
      ...prev, 
      classes: prev.classes.map(c => c.id === user.assignedClassId ? { ...c, bookedById: null } : c),
      users: prev.users.filter(u => u.id !== id) 
    }));
    const { error } = await supabase.from('users').delete().eq('id', id);
    if (error) { console.error(error); refresh(); }
    else logEvent('DATA', { name: 'Admin' }, `Terminated user affiliation for ID: ${id}`);
  };

  const deleteAdmin = (id) => deleteUser(id);

  const resetCPPassword = async (userId) => {
    const chars = 'abcdefghijkmnpqrstuvwxyz23456789';
    let newPassword = '';
    for (let i = 0; i < 10; i++) newPassword += chars.charAt(Math.floor(Math.random() * chars.length));
    
    setData(prev => ({ ...prev, users: prev.users.map(u => u.id === userId ? { ...u, password: newPassword } : u) }));
    await supabase.from('users').update({ password: newPassword }).eq('id', userId);
    return newPassword;
  };

  const addAnnouncement = async (annData) => {
    const newItem = { id: generateId('a'), ...annData, createdAt: new Date().toISOString() };
    setData(prev => ({ ...prev, announcements: [newItem, ...prev.announcements] }));
    await supabase.from('announcements').insert([toSnake(newItem)]);
    return newItem;
  };

  const deleteAnnouncement = async (id) => {
    setData(prev => ({ ...prev, announcements: prev.announcements.filter(a => a.id !== id) }));
    await supabase.from('announcements').delete().eq('id', id);
  };

  const addReport = async (reportData) => {
    const newItem = { id: generateId('r'), ...reportData, status: 'pending', createdAt: new Date().toISOString() };
    setData(prev => ({ ...prev, reports: [newItem, ...prev.reports] }));
    await supabase.from('reports').insert([toSnake(newItem)]);
    return newItem;
  };

  const updateReport = async (id, reportData) => {
    setData(prev => ({ ...prev, reports: prev.reports.map(r => r.id === id ? { ...r, ...reportData } : r) }));
    await supabase.from('reports').update(toSnake(reportData)).eq('id', id);
  };

  const deleteReport = async (id) => {
    setData(prev => ({ ...prev, reports: prev.reports.filter(r => r.id !== id) }));
    await supabase.from('reports').delete().eq('id', id);
  };

  const logEvent = useCallback(async (type, user, details) => {
    const newLog = {
      id: generateId('log'), type, user: user?.name || user?.email || 'Unknown',
      role: user?.role || 'Guest', details, timestamp: new Date().toISOString()
    };
    setData(prev => ({ ...prev, systemLogs: [newLog, ...prev.systemLogs].slice(0, 500) }));
    await supabase.from('system_logs').insert([toSnake(newLog)]);
  }, []);

  const addNotification = async (notifData) => {
    const newItem = { id: generateId('n'), ...notifData, createdAt: new Date().toISOString() };
    setData(prev => ({ ...prev, systemNotifications: [newItem, ...prev.systemNotifications] }));
    await supabase.from('system_notifications').insert([toSnake(newItem)]);
    return newItem;
  };

  const deleteNotification = async (id) => {
    setData(prev => ({ ...prev, systemNotifications: prev.systemNotifications.filter(n => n.id !== id) }));
    await supabase.from('system_notifications').delete().eq('id', id);
  };

  /* ── Stats ── */
  const getUsageStats = useCallback(() => {
    return data.classes.map(cls => {
      const bookings = data.bookingHistory.filter(h => h.classId === cls.id);
      return {
        id: cls.id, name: cls.name, capacity: cls.capacity,
        totalBookings: bookings.length, lastUsed: bookings.length > 0 ? bookings[0].date : 'Never'
      };
    }).sort((a, b) => b.totalBookings - a.totalBookings);
  }, [data.classes, data.bookingHistory]);

  const getWeeklyUsage = () => {
    const last7Days = [...Array(7)].map((_, i) => {
      const d = new Date(); d.setDate(d.getDate() - i); return d.toISOString().split('T')[0];
    }).reverse();
    return last7Days.map(date => ({ date, count: data.bookingHistory.filter(h => h.date === date).length }));
  };

  const getPeakDayStats = () => {
    const distribution = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(day => ({ day, count: 0 }));
    data.bookingHistory.forEach(h => { distribution[new Date(h.date).getDay()].count++; });
    return distribution;
  };

  const getPeakHourStats = () => {
    const hours = [...Array(24)].map((_, i) => ({ 
      hour: `${i}:00`, count: 0, label: i >= 12 ? `${i === 12 ? 12 : i - 12} PM` : `${i === 0 ? 12 : i} AM`
    }));
    data.bookingHistory.forEach(h => {
      const matches = h.startTime?.match(/(\d+):(\d+)\s*(AM|PM)/i);
      if (matches) {
        let hour = parseInt(matches[1], 10);
        if (matches[3].toUpperCase() === 'PM' && hour < 12) hour += 12;
        if (matches[3].toUpperCase() === 'AM' && hour === 12) hour = 0;
        if (hour >= 0 && hour < 24) hours[hour].count++;
      }
    });
    return hours;
  };

  const getCapacityEfficiency = useCallback(() => {
    const currentlyBooked = data.classes.filter(c => c.bookedById);
    if (currentlyBooked.length === 0) return 0;
    return Math.round(currentlyBooked.reduce((sum, c) => sum + parseInt(c.capacity || 0), 0) / currentlyBooked.length);
  }, [data.classes]);

  const value = useMemo(() => ({
    tick: data.colleges.length,
    getColleges, addCollege, updateCollege, deleteCollege,
    getDepartments, addDepartment, updateDepartment, deleteDepartment,
    getClasses, addClass, updateClass, deleteClass, bookClass, unbookClass, updateClassCapacity, toggleAvailability, toggleOccupancy,
    getUsers, getCPs, getAdmins, addUser, addAdmin, updateUser, deleteUser, deleteAdmin, resetCPPassword,
    getAnnouncements, addAnnouncement, deleteAnnouncement,
    getSystemLogs, logEvent,
    getReports, addReport, updateReport, deleteReport,
    getNotifications, addNotification, deleteNotification,
    getBookingHistory, getUsageStats, getWeeklyUsage, getPeakDayStats, getPeakHourStats, getCapacityEfficiency,
    refresh
  }), [data, getColleges, getDepartments, getUsers, getCPs, getAdmins, getClasses, getAnnouncements, getReports, getNotifications, getSystemLogs, getBookingHistory, getUsageStats, getWeeklyUsage, getPeakDayStats, getPeakHourStats, getCapacityEfficiency, refresh]);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-900 flex flex-col items-center justify-center animate-fade-in relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/desk_bg.png')] opacity-10 bg-cover bg-center" />
        <Loader2 className="w-16 h-16 text-primary-500 animate-spin mb-6" />
        <h1 className="text-2xl font-black text-surface-50 tracking-widest uppercase relative z-10">Syncing Master Infrastructure</h1>
        <p className="text-surface-400 font-medium text-xs mt-2 uppercase tracking-[0.2em] relative z-10">Establishing Secure Connection to Supabase</p>
      </div>
    );
  }

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}
