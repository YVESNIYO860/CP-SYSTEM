import { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Card, StatCard } from '../../components/ui/Card';
import { Badge, Button, Input } from '../../components/ui/FormElements';
import Modal from '../../components/ui/Modal';
import { 
  Activity, 
  LogIn, 
  Database, 
  UserPlus, 
  Trash2, 
  Clock, 
  ShieldAlert,
  Search,
  RefreshCw,
  MessageSquare,
  ShieldCheck,
  Plus,
  Trash
} from 'lucide-react';
import { formatDate } from '../../lib/utils';

export default function SystemBuilderDashboard() {
  const { 
    getSystemLogs, 
    getCPs, 
    getClasses, 
    getReports, 
    getAdmins, 
    getColleges,
    getDepartments,
    addUser,
    deleteUser
  } = useData();
  
  const logs = getSystemLogs();
  const cps = getCPs();
  const admins = getAdmins();
  const classes = getClasses();
  const reports = getReports();

  const colleges = getColleges();
  const departments = getDepartments();

  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [userForm, setUserForm] = useState({ 
    role: 'ADMIN', 
    name: '', 
    email: '', 
    phone: '',
    whatsapp: '',
    regNo: '',
    classGroup: '',
    studentCount: '',
    yearOfStudy: '',
    college: '', 
    department: '',
    password: 'User@2026' 
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const filteredLogs = logs.filter(log => {
    const matchesFilter = filter === 'ALL' || log.type === filter;
    const matchesSearch = log.user?.toLowerCase().includes(search.toLowerCase()) || 
                          log.details?.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getLogIcon = (type) => {
    switch (type) {
      case 'LOGIN': return <LogIn size={16} className="text-primary-600" />;
      case 'DATA': return <Database size={16} className="text-accent-600" />;
      case 'ACTION': return <Activity size={16} className="text-success-600" />;
      default: return <Clock size={16} className="text-surface-400" />;
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...userForm };
      payload.studentCount = parseInt(payload.studentCount, 10) || 0;
      await addUser(payload);
      setIsUserModalOpen(false);
      setUserForm({ 
        role: 'ADMIN', 
        name: '', 
        email: '', 
        phone: '',
        whatsapp: '',
        regNo: '',
        classGroup: '',
        studentCount: '',
        yearOfStudy: '',
        college: '', 
        department: '',
        password: 'User@2026' 
      });
      setError('');
      setSuccess('User successfully enrolled!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCollegeSelected = (collegeName) => {
     const parentCol = colleges.find(c => c.name === collegeName);
     const childDepts = parentCol ? departments.filter(d => d.collegeId === parentCol.id) : [];
     setUserForm({
       ...userForm,
       college: collegeName,
       department: childDepts.length > 0 ? childDepts[0].name : ''
     });
  };

  const openUserModal = () => {
    if (colleges.length > 0 && userForm.college === '') {
       const firstCol = colleges[0];
       const childDepts = departments.filter(d => d.collegeId === firstCol.id);
       setUserForm({ ...userForm, college: firstCol.name, department: childDepts.length > 0 ? childDepts[0].name : '' });
    }
    setIsUserModalOpen(true);
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-surface-900 tracking-tight">System Builder</h1>
          <p className="text-surface-500 mt-2 font-medium flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-success-500 animate-pulse" />
            Live Infrastructure Monitoring & Audit
          </p>
        </div>
        <div className="flex items-center gap-3">
           <Button 
            onClick={openUserModal}
            className="shadow-xl shadow-primary-600/20 bg-primary-600 text-surface-50"
           >
             <Plus size={18} /> Register User
           </Button>
           <div className="badge bg-surface-900 text-surface-50 border-surface-800 px-4 py-2 font-bold uppercase tracking-widest text-[10px]">
             Master Access Level 4
           </div>
        </div>
      </div>

      {success && (
        <div className="p-4 bg-success-50 text-success-700 border border-success-200 rounded-xl font-bold flex items-center gap-2 animate-fade-in shadow-sm">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          {success}
        </div>
      )}

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="Administrator Pool" 
          value={admins.length} 
          icon={<ShieldCheck />}
          trend="Verified"
        />
        <StatCard 
          label="Active Database Records" 
          value={cps.length + classes.length} 
          icon={<Database />}
          trend="Synced"
        />
        <StatCard 
          label="Total System Events" 
          value={logs.length} 
          icon={<Activity />}
          trend="Live"
        />
        <StatCard 
          label="System Health" 
          value="100%" 
          icon={<ShieldAlert />}
          color="success"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Live Audit Logs */}
        <Card className="lg:col-span-2 !p-0 overflow-hidden border-surface-200">
          <div className="p-6 border-b border-surface-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-50/30">
            <h3 className="text-xl font-bold text-surface-900 flex items-center gap-2">
              <Clock size={20} className="text-primary-600" /> Administrative Audit
            </h3>
            
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" size={14} />
                <input 
                  type="text" 
                  placeholder="Filter logs..." 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 pr-4 py-2 bg-white border border-surface-200 rounded-xl text-xs focus:ring-2 focus:ring-primary-500/20 outline-none w-full md:w-48"
                />
              </div>
              <select 
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="px-3 py-2 bg-white border border-surface-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-primary-500/20 outline-none"
              >
                <option value="ALL">All Types</option>
                <option value="LOGIN">Logins</option>
                <option value="DATA">Data Fixes</option>
                <option value="ACTION">Admin Actions</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto h-[500px] custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 z-10 bg-surface-50">
                <tr>
                  <th className="px-6 py-4 text-[10px] font-black text-surface-400 uppercase tracking-widest border-b border-surface-100">Event</th>
                  <th className="px-6 py-4 text-[10px] font-black text-surface-400 uppercase tracking-widest border-b border-surface-100">Identity</th>
                  <th className="px-6 py-4 text-[10px] font-black text-surface-400 uppercase tracking-widest border-b border-surface-100">Details</th>
                  <th className="px-6 py-4 text-[10px] font-black text-surface-400 uppercase tracking-widest border-b border-surface-100 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100">
                {filteredLogs.length > 0 ? (
                  filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-surface-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white rounded-lg border border-surface-100 shadow-sm group-hover:shadow transition-all">
                            {getLogIcon(log.type)}
                          </div>
                          <span className="text-xs font-bold text-surface-900 tracking-tight">{log.type}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-[11px] font-bold text-surface-900">{log.user}</span>
                          <span className="text-[9px] font-medium text-surface-500 tracking-wider uppercase">{log.role}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-[11px] text-surface-600 font-medium max-w-xs">{log.details}</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-[10px] font-bold text-surface-400 font-mono italic">
                          {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center opacity-40">
                         <Activity size={40} className="mb-4 text-surface-300" />
                         <p className="text-sm font-black uppercase tracking-widest text-surface-400">Empty Logs Repository</p>
                         <p className="text-[10px] font-medium text-surface-400 mt-2">Waiting for master infrastructure activity...</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Right: Managed Assets */}
        <div className="space-y-8">
           <Card className="!p-6 border-primary-100">
              <h4 className="text-sm font-black text-surface-900 uppercase tracking-[0.15em] mb-6 flex items-center gap-2">
                <ShieldCheck size={16} className="text-primary-600" /> Administrator Registry
              </h4>
              <div className="space-y-4">
                {admins.length === 0 ? (
                  <div className="bg-surface-50 p-6 rounded-2xl border border-dashed border-surface-200 text-center">
                    <p className="text-[10px] font-black text-surface-400 uppercase tracking-widest">No secondary administrators enrolled yet</p>
                  </div>
                ) : (
                  admins.map(admin => (
                    <div key={admin.id} className="flex items-center justify-between p-4 bg-surface-50 rounded-2xl border border-surface-100 group">
                      <div>
                        <p className="text-[11px] font-black text-surface-900">{admin.name}</p>
                        <p className="text-[9px] text-surface-500">{admin.email}</p>
                      </div>
                      <button 
                        onClick={() => deleteUser(admin.id)}
                        className="p-2 text-surface-300 hover:text-danger-600 hover:bg-danger-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash size={14} />
                      </button>
                    </div>
                  ))
                )}
              </div>
           </Card>

           <Card className="!p-6">
              <h4 className="text-sm font-black text-surface-900 uppercase tracking-[0.15em] mb-4 flex items-center gap-2">
                <ShieldAlert size={16} className="text-primary-600" /> Access Intel
              </h4>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-surface-50 rounded-xl border border-surface-100">
                  <span className="text-[11px] font-bold text-surface-600">Master Secret</span>
                  <span className="text-[11px] font-mono font-black text-primary-600">@ gestural</span>
                </div>
                <div className="flex flex-col gap-1.5 p-3 bg-surface-900 rounded-xl">
                  <span className="text-[8px] font-black text-surface-400 uppercase tracking-widest">Authorized Email</span>
                  <span className="text-[10px] font-black text-primary-400 truncate">yvesniyonkuru2022@gmail.com</span>
                </div>
              </div>
           </Card>

           <Card className="!p-6 border-danger-100 bg-danger-50/10">
              <h4 className="text-sm font-black text-surface-900 uppercase tracking-[0.15em] mb-4 flex items-center gap-2">
                <Trash2 size={16} className="text-danger-500" /> Operations
              </h4>
              <div className="space-y-3">
                <button 
                  className="w-full py-3 bg-danger-600 text-surface-50 text-[10px] font-black uppercase rounded-xl hover:bg-danger-700 transition-all shadow-lg shadow-danger-600/20"
                  onClick={() => localStorage.removeItem('ur_cp_initialized_v4_prod')}
                >
                  Hard Reset Database
                </button>
              </div>
           </Card>
        </div>
      </div>

      <Modal isOpen={isUserModalOpen} onClose={() => setIsUserModalOpen(false)} title="Register New User">
         <form onSubmit={handleAddUser} className="space-y-4 p-1">
            {error && <div className="p-3 bg-danger-50 border border-danger-100 text-danger-700 text-xs font-bold rounded-xl">{error}</div>}
            
            <div className="space-y-1">
              <label className="text-xs font-bold text-surface-700 ml-1">Access Level (Role)</label>
              <select 
                value={userForm.role}
                onChange={e => setUserForm({...userForm, role: e.target.value})}
                className="w-full px-4 py-2.5 bg-surface-50 border border-surface-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm font-medium"
              >
                <option value="ADMIN">Secondary Administrator</option>
                <option value="CP">Class Representative (CP)</option>
              </select>
            </div>

            <Input 
              label="Full Name" 
              required
              value={userForm.name}
              onChange={e => setUserForm({...userForm, name: e.target.value})}
              placeholder="e.g. John Doe"
            />
            <div className="grid grid-cols-2 gap-4">
              <Input 
                label="Email Address" 
                type="email"
                required
                value={userForm.email}
                onChange={e => setUserForm({...userForm, email: e.target.value})}
                placeholder="name@ur.ac.rw"
              />
              <Input 
                label="Initial Access Key" 
                required
                value={userForm.password}
                onChange={e => setUserForm({...userForm, password: e.target.value})}
              />
            </div>

            {userForm.role === 'CP' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Registration Number" required value={userForm.regNo} onChange={e => setUserForm({...userForm, regNo: e.target.value})} placeholder="e.g. 219012345" />
                  <Input label="WhatsApp Number" required value={userForm.whatsapp} onChange={e => setUserForm({...userForm, whatsapp: e.target.value})} placeholder="25078..." />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-surface-700 ml-1">College</label>
                    <select
                      value={userForm.college}
                      onChange={(e) => handleCollegeSelected(e.target.value)}
                      className="w-full px-4 py-2.5 bg-surface-50 border border-surface-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm font-medium"
                    >
                      {colleges.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-surface-700 ml-1">School / Dept</label>
                    <select
                      value={userForm.department}
                      onChange={(e) => setUserForm({ ...userForm, department: e.target.value })}
                      className="w-full px-4 py-2.5 bg-surface-50 border border-surface-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm font-medium"
                    >
                      {departments.filter(d => d.collegeId === colleges.find(c => c.name === userForm.college)?.id).map(d => (
                        <option key={d.id} value={d.name}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input 
                    label="My Class Group Name" 
                    required 
                    value={userForm.classGroup} 
                    onChange={e => setUserForm({...userForm, classGroup: e.target.value})} 
                    placeholder="e.g. BSIT Year 2 Group A" 
                  />
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-surface-700 ml-1">Year of Study</label>
                    <select
                      value={userForm.yearOfStudy}
                      onChange={(e) => setUserForm({ ...userForm, yearOfStudy: e.target.value })}
                      className="w-full px-4 py-2.5 bg-surface-50 border border-surface-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm font-medium"
                    >
                      <option value="">Select Year</option>
                      <option>Year 1</option>
                      <option>Year 2</option>
                      <option>Year 3</option>
                      <option>Year 4</option>
                      <option>Year 5</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1">
                  <Input label="Student Count" type="number" required value={userForm.studentCount} onChange={e => setUserForm({...userForm, studentCount: e.target.value})} placeholder="Total students in this class group" />
                </div>
              </>
            )}

            <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-surface-100">
               <Button variant="secondary" type="button" onClick={() => setIsUserModalOpen(false)}>Cancel</Button>
               <Button type="submit">Complete Enrollment</Button>
            </div>
         </form>
      </Modal>
    </div>
  );
}
