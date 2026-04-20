import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/FormElements';
import {
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  BookOpen,
  GraduationCap,
  Phone,
  Mail,
  Building2,
  Wifi,
  WifiOff,
} from 'lucide-react';

function getInitials(name = '') {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

const AVATAR_COLORS = [
  'from-primary-400 to-primary-600',
  'from-accent-400 to-accent-600',
  'from-purple-400 to-purple-600',
  'from-pink-400 to-pink-600',
  'from-orange-400 to-orange-600',
  'from-teal-400 to-teal-600',
  'from-indigo-400 to-indigo-600',
  'from-rose-400 to-rose-600',
];

function colorForId(id = '') {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export default function CPsOverview() {
  const { user: currentUser } = useAuth();
  const { getCPs, getClasses, getDepartments, getColleges } = useData();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' | 'available' | 'occupied' | 'no-class'

  const allCPs = getCPs();
  const classes = getClasses();
  const departments = getDepartments();
  const colleges = getColleges();

  // Enrich each CP with their class info
  const enrichedCPs = allCPs.map(cp => {
    const assignedClass = classes.find(c => c.id === cp.assignedClassId);
    const currentBooking = classes.find(c => c.bookedById === cp.id && c.id !== cp.assignedClassId);
    const dept = departments.find(d => d.id === cp.departmentId);
    const college = colleges.find(col => col.id === (dept?.collegeId || cp.collegeId));

    let status = 'no-class';
    let statusLabel = 'No Classroom';
    let statusColor = 'neutral';

    if (assignedClass) {
      if (cp.website !== 'marked') {
        status = 'not-marked';
        statusLabel = 'Not Yet Marked';
        statusColor = 'warning';
      } else if (assignedClass.isAvailable) {
        status = 'available';
        statusLabel = 'Available';
        statusColor = 'success';
      } else if (assignedClass.bookedById) {
        status = 'occupied';
        statusLabel = 'Occupied';
        statusColor = 'danger';
      } else {
        status = 'private';
        statusLabel = 'Private';
        statusColor = 'warning';
      }
    } else if (currentBooking) {
      status = 'temp-booked';
      statusLabel = 'Temp. Booked';
      statusColor = 'warning';
    }

    return { ...cp, assignedClass, currentBooking, dept, college, status, statusLabel, statusColor };
  });

  // Search + filter
  const filtered = enrichedCPs.filter(cp => {
    const matchesSearch =
      !search ||
      cp.name?.toLowerCase().includes(search.toLowerCase()) ||
      cp.email?.toLowerCase().includes(search.toLowerCase()) ||
      cp.regNo?.toLowerCase().includes(search.toLowerCase()) ||
      cp.classGroup?.toLowerCase().includes(search.toLowerCase()) ||
      cp.assignedClass?.name?.toLowerCase().includes(search.toLowerCase()) ||
      cp.dept?.name?.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === 'all' ||
      (filter === 'available' && cp.status === 'available') ||
      (filter === 'occupied' && (cp.status === 'occupied' || cp.status === 'temp-booked')) ||
      (filter === 'no-class' && cp.status === 'no-class');

    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: allCPs.length,
    available: enrichedCPs.filter(c => c.status === 'available').length,
    occupied: enrichedCPs.filter(c => c.status === 'occupied' || c.status === 'temp-booked').length,
    noClass: enrichedCPs.filter(c => c.status === 'no-class').length,
  };

  const filterBtns = [
    { key: 'all', label: `All (${stats.total})`, icon: Users },
    { key: 'available', label: `Available (${stats.available})`, icon: Wifi },
    { key: 'occupied', label: `Occupied (${stats.occupied})`, icon: WifiOff },
    { key: 'no-class', label: `No Room (${stats.noClass})`, icon: XCircle },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-surface-900 tracking-tight flex items-center gap-3">
          <div className="p-2.5 bg-primary-50 border border-primary-100 rounded-xl text-primary-600">
            <Users size={24} />
          </div>
          CPs Overview
        </h1>
        <p className="text-surface-500 mt-2 font-medium ml-1">
          Live view of all Class Representatives and their classroom availability.
        </p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total CPs', value: stats.total, icon: <GraduationCap size={20} />, color: 'bg-primary-50 text-primary-600 border-primary-100' },
          { label: 'Available', value: stats.available, icon: <CheckCircle2 size={20} />, color: 'bg-green-50 text-green-600 border-green-100' },
          { label: 'Occupied', value: stats.occupied, icon: <Clock size={20} />, color: 'bg-orange-50 text-orange-600 border-orange-100' },
          { label: 'No Room', value: stats.noClass, icon: <XCircle size={20} />, color: 'bg-surface-100 text-surface-500 border-surface-200' },
        ].map(s => (
          <div key={s.label} className="bg-white border border-surface-200 rounded-2xl p-4 flex items-center gap-4 shadow-sm hover:-translate-y-0.5 transition-transform duration-200">
            <div className={`p-2.5 rounded-xl border ${s.color}`}>{s.icon}</div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-surface-400">{s.label}</p>
              <p className="text-2xl font-black text-surface-900 mt-0.5 tracking-tighter">{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-surface-400" />
          <input
            type="text"
            placeholder="Search by name, email, reg number, class or department…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 h-11 rounded-xl border border-surface-200 text-sm font-medium text-surface-800 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent bg-white shadow-sm"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex bg-surface-100 rounded-xl p-1 gap-1 shrink-0">
          {filterBtns.map(btn => {
            const Icon = btn.icon;
            return (
              <button
                key={btn.key}
                onClick={() => setFilter(btn.key)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-[11px] font-black uppercase tracking-wider transition-all duration-200 ${
                  filter === btn.key
                    ? 'bg-white shadow-sm text-primary-700'
                    : 'text-surface-500 hover:text-surface-700'
                }`}
              >
                <Icon size={13} />
                <span className="hidden sm:inline">{btn.label}</span>
                <span className="sm:hidden">{btn.key === 'all' ? 'All' : btn.key === 'available' ? '✓' : btn.key === 'occupied' ? '⏳' : '✗'}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* CP Cards Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="p-5 rounded-2xl bg-surface-50 border border-surface-200 mb-6">
            <Users size={36} className="text-surface-300" />
          </div>
          <h3 className="text-lg font-black text-surface-700 mb-1">No CPs Found</h3>
          <p className="text-sm text-surface-400 font-medium max-w-xs">
            Try adjusting your search or filter to find Class Representatives.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(cp => {
            const isMe = currentUser && cp.id === currentUser.id;
            return (
              <div
                key={cp.id}
                className={`bg-white border rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 group relative ${
                  isMe
                    ? 'border-primary-300 ring-2 ring-primary-200'
                    : 'border-surface-200 hover:border-primary-200'
                }`}
              >
                {/* Status bar at top */}
                <div
                  className={`h-1.5 w-full ${
                    cp.status === 'available'
                      ? 'bg-green-400'
                      : cp.status === 'occupied' || cp.status === 'temp-booked'
                      ? 'bg-orange-400'
                      : cp.status === 'private'
                      ? 'bg-yellow-400'
                      : 'bg-surface-200'
                  }`}
                />

                <div className="p-5">
                  {/* Avatar + Name row */}
                  <div className="flex items-start gap-4 mb-4">
                    {/* Avatar */}
                    <div className={`relative shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br ${colorForId(cp.id)} flex items-center justify-center text-white font-black text-lg shadow-lg`}>
                      {getInitials(cp.name)}
                      {/* Online dot */}
                      <span className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${
                        cp.status === 'available' ? 'bg-green-400' :
                        cp.status === 'occupied' || cp.status === 'temp-booked' ? 'bg-orange-400' :
                        cp.status === 'private' ? 'bg-yellow-400' :
                        'bg-surface-300'
                      }`} />
                    </div>

                    {/* Name + Reg + Class Group */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-black text-surface-900 text-base leading-tight truncate">
                          {cp.name}
                        </h3>
                        {isMe && (
                          <span className="text-[9px] font-black uppercase tracking-widest bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full border border-primary-200">
                            You
                          </span>
                        )}
                      </div>
                      {cp.regNo && (
                        <p className="text-[11px] text-surface-400 font-bold mt-0.5 font-mono">
                          #{cp.regNo}
                        </p>
                      )}

                      {/* Class Group — prominent pill, shown just like the status badge */}
                      {cp.classGroup ? (
                        <div className="mt-1.5">
                          <span className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-1 rounded-full bg-primary-50 text-primary-700 border border-primary-200">
                            <GraduationCap size={11} />
                            {cp.classGroup}
                          </span>
                        </div>
                      ) : (
                        <p className="text-[10px] text-orange-400 italic mt-1">
                          Class group not set
                        </p>
                      )}

                      {/* Status badge */}
                      <div className="mt-1.5">
                        <span className={`inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                          cp.status === 'available'
                            ? 'bg-green-50 text-green-700 border-green-200'
                            : cp.status === 'occupied' || cp.status === 'temp-booked'
                            ? 'bg-orange-50 text-orange-700 border-orange-200'
                            : cp.status === 'private'
                            ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
                            : 'bg-surface-100 text-surface-500 border-surface-200'
                        }`}>
                          {cp.status === 'available' && <CheckCircle2 size={11} />}
                          {(cp.status === 'occupied' || cp.status === 'temp-booked') && <Clock size={11} />}
                          {cp.status === 'private' && <XCircle size={11} />}
                          {cp.status === 'no-class' && <XCircle size={11} />}
                          {cp.statusLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-surface-100 my-4" />

                  {/* Info rows */}
                  <div className="space-y-2.5">
                    {/* Class room */}
                    <div className="flex items-center gap-3 text-sm">
                      <div className="w-7 h-7 rounded-lg bg-primary-50 border border-primary-100 flex items-center justify-center shrink-0">
                        <BookOpen size={13} className="text-primary-500" />
                      </div>
                      {cp.assignedClass ? (
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mt-0.5">
                            <p className="text-xs text-surface-500 font-medium">{cp.classGroup || 'No Group'}</p>
                            {cp.yearOfStudy && (
                              <span className="text-[9px] font-black bg-primary-50 text-primary-600 px-1.5 py-0.5 rounded border border-primary-100 uppercase">{cp.yearOfStudy}</span>
                            )}
                          </div>
                          <p className="text-[10px] text-surface-400 font-bold bg-surface-100 w-fit px-1.5 py-0.5 rounded mt-1">{cp.studentCount || 0} Students</p>
                          <p className="font-bold text-surface-800 truncate text-[13px]">{cp.assignedClass.name}</p>
                          <p className="text-[10px] text-surface-400 font-medium">
                            Owned Classroom · Capacity: {cp.assignedClass.capacity || 'N/A'}
                          </p>
                        </div>
                      ) : cp.currentBooking ? (
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-orange-700 truncate text-[13px]">{cp.currentBooking.name}</p>
                          <p className="text-[10px] text-surface-400 font-medium">
                            Temp. Booking · {cp.currentBooking.startTime} — {cp.currentBooking.endTime}
                          </p>
                        </div>
                      ) : (
                        <p className="text-surface-400 text-[13px] font-medium italic">No classroom assigned</p>
                      )}
                    </div>

                    {/* Department */}
                    {cp.dept && (
                      <div className="flex items-center gap-3 text-sm">
                        <div className="w-7 h-7 rounded-lg bg-accent-50 border border-accent-100 flex items-center justify-center shrink-0">
                          <GraduationCap size={13} className="text-accent-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-surface-800 truncate text-[13px]">{cp.dept.name}</p>
                          {cp.college && (
                            <p className="text-[10px] text-surface-400 font-medium truncate">{cp.college.name}</p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Year of study + student count */}
                    {(cp.yearOfStudy || cp.studentCount) && (
                      <div className="flex items-center gap-3 text-sm">
                        <div className="w-7 h-7 rounded-lg bg-primary-50 border border-primary-100 flex items-center justify-center shrink-0">
                          <GraduationCap size={13} className="text-primary-400" />
                        </div>
                        <p className="text-surface-500 font-medium text-[12px]">
                          {cp.yearOfStudy && <span>{cp.yearOfStudy}</span>}
                          {cp.yearOfStudy && cp.studentCount && <span className="mx-1">·</span>}
                          {cp.studentCount && <span>{cp.studentCount} students</span>}
                        </p>
                      </div>
                    )}

                    {/* Email */}
                    {cp.email && (
                      <div className="flex items-center gap-3 text-sm">
                        <div className="w-7 h-7 rounded-lg bg-surface-50 border border-surface-100 flex items-center justify-center shrink-0">
                          <Mail size={13} className="text-surface-400" />
                        </div>
                        <p className="text-surface-500 font-medium truncate text-[12px]">{cp.email}</p>
                      </div>
                    )}

                    {/* Phone */}
                    {cp.phone && (
                      <div className="flex items-center gap-3 text-sm">
                        <div className="w-7 h-7 rounded-lg bg-surface-50 border border-surface-100 flex items-center justify-center shrink-0">
                          <Phone size={13} className="text-surface-400" />
                        </div>
                        <p className="text-surface-500 font-medium truncate text-[12px]">{cp.phone}</p>
                      </div>
                    )}

                    {/* Bio snippet */}
                    {cp.bio && (
                      <p className="text-[11px] text-surface-400 italic line-clamp-2 mt-1 leading-relaxed border-t border-surface-100 pt-2">
                        "{cp.bio}"
                      </p>
                    )}
                  </div>

                  {/* Availability indicator bar */}
                  {cp.assignedClass && (
                    <div className="mt-4 pt-4 border-t border-surface-100">
                      <div className="flex items-center justify-between mb-1.5">
                        <p className="text-[10px] font-black uppercase tracking-wider text-surface-400">Class Status</p>
                        <p className={`text-[10px] font-black uppercase tracking-wider ${
                          cp.status === 'available' ? 'text-green-600' :
                          cp.status === 'occupied' ? 'text-orange-600' :
                          cp.status === 'private' ? 'text-yellow-600' : 'text-surface-400'
                        }`}>{cp.statusLabel}</p>
                      </div>
                      <div className="h-2 w-full bg-surface-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${
                            cp.status === 'available'
                              ? 'w-full bg-green-400'
                              : cp.status === 'occupied' || cp.status === 'temp-booked'
                              ? 'w-3/4 bg-orange-400'
                              : cp.status === 'private'
                              ? 'w-1/2 bg-yellow-400'
                              : 'w-0 bg-surface-300'
                          }`}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
