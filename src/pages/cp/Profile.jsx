import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { Card } from '../../components/ui/Card';
import { Avatar, Badge } from '../../components/ui/FormElements';
import {
  Mail, Phone, Building2, User, AlertTriangle, Edit3,
  MessageSquare, Camera, Users, Settings2, CheckCircle2,
  Globe, BookOpen, GraduationCap,
  MapPin, Flag, Calendar, Hash, Pencil, Save, X as XIcon,
  Info, Star, Award, Percent
} from 'lucide-react';
import { formatDate } from '../../lib/utils';
import { Link } from 'react-router-dom';
import { useState, useRef } from 'react';
import Modal from '../../components/ui/Modal';
import { Input, Button as FormButton } from '../../components/ui/FormElements';
import { PROFILE_FIELDS, computeCompletion, getCompletionColor } from '../../lib/profileUtils';



// ── Inline editable field ─────────────────────────────────────────────────────
function InlineEdit({ label, value, onSave, placeholder = 'Click to add…', type = 'text', icon: Icon }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value || '');

  const handleSave = () => {
    onSave(draft);
    setEditing(false);
  };

  return (
    <div className="group flex items-start gap-3 py-3 border-b border-surface-100 last:border-0">
      {Icon && (
        <div className="w-8 h-8 rounded-lg bg-surface-50 border border-surface-100 flex items-center justify-center shrink-0 mt-0.5">
          <Icon size={14} className="text-surface-400" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-black uppercase tracking-widest text-surface-400 mb-0.5">{label}</p>
        {editing ? (
          <div className="flex items-center gap-2 mt-1">
            <input
              type={type}
              value={draft}
              autoFocus
              onChange={e => setDraft(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') setEditing(false); }}
              className="flex-1 h-9 px-3 rounded-lg border border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-400 text-sm font-medium text-surface-800 bg-white shadow-sm"
              placeholder={placeholder}
            />
            <button
              type="button"
              onClick={handleSave}
              className="h-9 w-9 flex items-center justify-center rounded-lg bg-green-500 hover:bg-green-600 text-white transition-colors shrink-0"
            >
              <Save size={14} />
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="h-9 w-9 flex items-center justify-center rounded-lg bg-surface-100 hover:bg-surface-200 text-surface-500 transition-colors shrink-0"
            >
              <XIcon size={14} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => { setDraft(value || ''); setEditing(true); }}
            className="flex items-center gap-2 w-full text-left group/edit"
          >
            <span className={`text-sm font-semibold ${value ? 'text-surface-800' : 'text-surface-400 italic'}`}>
              {value || placeholder}
            </span>
            <Pencil size={12} className="text-surface-300 group-hover/edit:text-primary-500 transition-colors opacity-0 group-hover:opacity-100 shrink-0" />
          </button>
        )}
      </div>
    </div>
  );
}

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const { getClasses, getDepartments, getColleges, addClass, updateUser, updateClass, updateClassCapacity, toggleAvailability, toggleOccupancy } = useData();

  const classes    = getClasses() || [];
  const myClass    = classes.find(c => c?.id === user?.assignedClassId);
  const collegeName    = user?.college || 'University of Rwanda';
  const departmentName = user?.department || 'General';

  const [isEditModalOpen,  setIsEditModalOpen]  = useState(false);
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  const [editForm, setEditForm] = useState({
    name:         user?.name        || '',
    email:        user?.email       || '',
    phone:        user?.phone       || '',
    whatsapp:     user?.whatsapp    || '',
    avatar:       user?.avatar      || null,
    classGroup:   user?.classGroup  || '',
    bio:          user?.bio         || '',
    gender:       user?.gender      || '',
    yearOfStudy:  user?.yearOfStudy || '',
    studentCount: user?.studentCount|| '',
    linkedin:     user?.linkedin    || '',
    twitter:      user?.twitter     || '',
    website:      user?.website     || '',
    regNo:        user?.regNo       || '',
  });

  const [classForm, setClassForm] = useState({
    name:        myClass?.name        || '',
    capacity:    myClass?.capacity    || 0,
    isAvailable: myClass?.isAvailable || false,
    isOccupied:  myClass?.isOccupied  || false,
  });

  const fileInputRef = useRef(null);

  const completion = user ? computeCompletion({ ...user, ...editForm }) : 0;
  const colors = getCompletionColor(completion);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 800000) { alert('Image too large. Max 800KB.'); return; }
    const reader = new FileReader();
    reader.onloadend = () => setEditForm(prev => ({ ...prev, avatar: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await updateUser(user?.id, editForm);
      refreshUser();
      setIsEditModalOpen(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) { alert(err.message); }
  };

  // Save a single field inline without opening the modal
  const handleInlineSave = async (field, value) => {
    try {
      const update = { [field]: value };
      setEditForm(prev => ({ ...prev, ...update }));
      await updateUser(user.id, update);
      refreshUser();
    } catch (err) { alert(err.message); }
  };

  const handleSaveClass = async (e) => {
    e.preventDefault();
    try {
      if (myClass) {
        if (classForm.name && classForm.name !== myClass.name) {
          await updateClass(myClass.id, { name: classForm.name });
        }
        await updateClassCapacity(myClass.id, classForm.capacity);
        await toggleAvailability(myClass.id, classForm.isAvailable);
        await updateUser(user.id, { website: 'marked' });
        refreshUser();
      } else {
        const newClass = await addClass({
          name: classForm.name,
          capacity: classForm.capacity,
          year: user.yearOfStudy || 'Unknown',
          departmentId: user.departmentId,
          collegeId: user.collegeId
        });
        await toggleAvailability(newClass.id, classForm.isAvailable);
        await updateUser(user.id, { assignedClassId: newClass.id, website: 'marked' });
        refreshUser();
      }
      setIsClassModalOpen(false);
    } catch (err) { alert(err.message); }
  };

  const handleToggleOccupancy = async () => {
    if (!myClass) return;
    const newState = !classForm.isOccupied;
    setClassForm(prev => ({ ...prev, isOccupied: newState }));
    await toggleOccupancy(myClass.id, newState);
  };

  // Missing fields hint
  const missingFields = PROFILE_FIELDS.filter(f => {
    const val = editForm[f.key] || user[f.key];
    return !val || String(val).trim() === '';
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in relative z-10 pb-12">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-surface-900 tracking-tight">My Profile</h1>
          <p className="text-surface-500 mt-1 font-medium">Manage your personal info, classroom and public contact details.</p>
        </div>
        {saved && (
          <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 text-sm font-bold px-4 py-2 rounded-xl animate-fade-in">
            <CheckCircle2 size={16} /> Profile saved!
          </div>
        )}
      </div>

      {/* ── Profile Completion Banner ───────────────────────────────────────── */}
      <div className={`rounded-2xl border p-5 ${colors.bg} ${colors.border}`}>
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Percent size={16} className={colors.text} />
            <p className="font-black text-surface-800 text-sm">Profile Completion</p>
          </div>
          <span className={`text-2xl font-black ${colors.text}`}>{completion}%</span>
        </div>

        {/* Progress bar */}
        <div className="h-3 w-full bg-white/70 rounded-full overflow-hidden border border-white/50 mb-3">
          <div
            className={`h-full rounded-full transition-all duration-700 ${colors.bar}`}
            style={{ width: `${completion}%` }}
          />
        </div>

        {completion < 100 && missingFields.length > 0 && (
          <div className="flex items-start gap-2 mt-2">
            <Info size={13} className="text-surface-400 shrink-0 mt-0.5" />
            <p className="text-[11px] font-semibold text-surface-500">
              Complete{' '}
              <button
                type="button"
                onClick={() => setIsEditModalOpen(true)}
                className="underline text-primary-600 hover:text-primary-800 font-bold"
              >
                {missingFields.slice(0, 3).map(f => f.label).join(', ')}
                {missingFields.length > 3 ? ` + ${missingFields.length - 3} more` : ''}
              </button>
              {' '}to reach 100%.
            </p>
          </div>
        )}
        {completion === 100 && (
          <p className="text-[11px] font-bold text-green-700 flex items-center gap-1.5">
            <Award size={13} /> Your profile is fully complete. 
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* ── Left Column: Avatar & Quick Info ───────────────────────────────── */}
        <div className="col-span-1 space-y-5">

          {/* Avatar card */}
          <Card className="flex flex-col items-center text-center !p-8 bg-white border-surface-200">
            <div className="relative group mb-5">
              <Avatar name={user.name} src={editForm.avatar || user.avatar} size="xl" className="shadow-lg border-4 border-white w-24 h-24 text-2xl" />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 flex items-center justify-center bg-surface-900/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-sm"
              >
                <Camera className="text-white" size={24} />
              </button>
            </div>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />

            <h2 className="text-xl font-black text-surface-900 leading-tight">{user.name}</h2>
            {user.regNo && <p className="text-[11px] font-bold text-surface-400 font-mono mt-1">#{user.regNo}</p>}
            <Badge variant="primary" className="mt-2">{user.role === 'ADMIN' ? 'Admin' : 'Class Representative'}</Badge>

            {/* Star rating for completion */}
            <div className="flex items-center gap-1 mt-3">
              {[1,2,3,4,5].map(star => (
                <Star
                  key={star}
                  size={14}
                  className={completion >= star * 20 ? 'text-yellow-400 fill-yellow-400' : 'text-surface-200 fill-surface-200'}
                />
              ))}
            </div>

            <div className="w-full mt-6 pt-6 border-t border-surface-100 space-y-1.5 text-left">
              {/* My Class Group — prominent, same UX as phone */}
              <div className="mb-2">
                <InlineEdit
                  label="My Class Group"
                  value={editForm.classGroup}
                  icon={GraduationCap}
                  onSave={v => handleInlineSave('classGroup', v)}
                  placeholder="e.g. BSIT Year 2 Group A…"
                />
                {!editForm.classGroup && (
                  <p className="text-[10px] text-orange-500 font-bold ml-11 -mt-1 mb-1">
                    ⚠ Add your class group — it appears on your public card
                  </p>
                )}
              </div>
              <InlineEdit label="Full Name"    value={editForm.name}    icon={User}  onSave={v => handleInlineSave('name', v)} placeholder="Enter full name" />
              <InlineEdit label="Phone"        value={editForm.phone}   icon={Phone} onSave={v => handleInlineSave('phone', v)} placeholder="+250 7..." type="tel" />
              <InlineEdit label="WhatsApp"     value={editForm.whatsapp} icon={MessageSquare} onSave={v => handleInlineSave('whatsapp', v)} placeholder="e.g. 25078..." />
              <div className="group flex items-start gap-3 py-3">
                <div className="w-8 h-8 rounded-lg bg-surface-50 border border-surface-100 flex items-center justify-center shrink-0 mt-0.5">
                  <Mail size={14} className="text-surface-400" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-surface-400 mb-0.5">Email</p>
                  <p className="text-sm font-semibold text-surface-600 truncate">{user.email}</p>
                </div>
              </div>

            </div>

            <FormButton className="w-full mt-6 justify-center" variant="secondary" onClick={() => setIsEditModalOpen(true)}>
              <Edit3 size={16} /> Edit Full Profile
            </FormButton>
          </Card>


        </div>

        {/* ── Right Column ───────────────────────────────────────────────────── */}
        <div className="col-span-1 md:col-span-2 space-y-6">

          {/* Bio */}
          <Card className="bg-white border-surface-200 !p-7">
            <h3 className="text-lg font-black text-surface-900 mb-5 flex items-center gap-2">
              <User size={20} className="text-primary-600" /> About Me
            </h3>
            {editForm.bio ? (
              <div className="group relative">
                <p className="text-surface-700 text-sm font-medium leading-relaxed whitespace-pre-wrap">{editForm.bio}</p>
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(true)}
                  className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg bg-surface-50 hover:bg-primary-50 hover:text-primary-600 text-surface-400 border border-surface-200"
                >
                  <Pencil size={13} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditModalOpen(true)}
                className="w-full p-6 rounded-xl border-2 border-dashed border-surface-200 hover:border-primary-300 hover:bg-primary-50/30 transition-all text-center group"
              >
                <p className="text-surface-400 text-sm font-medium group-hover:text-primary-600 transition-colors">
                  ✍️ Click to add a short bio — tell others who you are!
                </p>
              </button>
            )}
          </Card>

          {/* Academic + Personal details */}
          <Card className="bg-white border-primary-200 !p-7 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-primary-50 rounded-full blur-3xl -mx-8 -my-8 pointer-events-none" />
            <h3 className="text-lg font-black text-surface-900 mb-1 flex items-center gap-2 relative z-10">
              <GraduationCap size={20} className="text-primary-600" /> Academic & Personal Details
            </h3>
            <p className="text-[11px] text-surface-400 font-medium mb-4 relative z-10">
              Your class group name appears on your public card in the CPs Overview.
            </p>

            {/* CLASS GROUP — most important, full-width highlighted box */}
            <div className="relative z-10 mb-5 p-4 rounded-2xl border-2 border-primary-200 bg-primary-50">
              <InlineEdit
                label="My Class Group ✱  (shown publicly on your card)"
                value={editForm.classGroup}
                icon={GraduationCap}
                onSave={v => handleInlineSave('classGroup', v)}
                placeholder="e.g. BSIT Year 2 Group A, CSE-L3-B…"
              />
              {!editForm.classGroup && (
                <p className="text-[10px] text-orange-500 font-bold ml-11 mt-1">
                  ⚠ Empty — click above to add your class group name
                </p>
              )}
              {editForm.classGroup && (
                <p className="text-[10px] text-green-600 font-bold ml-11 mt-1 flex items-center gap-1">
                  <CheckCircle2 size={10} /> Visible on your public CP card
                </p>
              )}
            </div>

            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-x-8">
              <div>
                <InlineEdit label="Registration No." value={editForm.regNo} icon={Hash} onSave={v => handleInlineSave('regNo', v)} placeholder="e.g. 222000123" />
                <InlineEdit label="Year of Study"   value={editForm.yearOfStudy} icon={BookOpen} onSave={v => handleInlineSave('yearOfStudy', v)} placeholder="e.g. Year 2" />
                <InlineEdit label="Students in Class" value={editForm.studentCount} icon={Users} onSave={v => handleInlineSave('studentCount', v)} placeholder="e.g. 45" type="number" />
              </div>
              <div>
                <InlineEdit label="Gender"      value={editForm.gender}      icon={User}  onSave={v => handleInlineSave('gender', v)} placeholder="e.g. Male / Female" />
                <div className="group flex items-start gap-3 py-3 border-b border-surface-100">
                  <div className="w-8 h-8 rounded-lg bg-accent-50 border border-accent-100 flex items-center justify-center shrink-0 mt-0.5">
                    <Building2 size={14} className="text-accent-500" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-surface-400 mb-0.5">College</p>
                    <p className="text-sm font-semibold text-surface-800">{collegeName}</p>
                  </div>
                </div>
                <div className="group flex items-start gap-3 py-3 border-b border-surface-100">
                  <div className="w-8 h-8 rounded-lg bg-accent-50 border border-accent-100 flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin size={14} className="text-accent-500" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-surface-400 mb-0.5">Department</p>
                    <p className="text-sm font-semibold text-surface-800">{departmentName}</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Classroom Management */}
          <Card className="!p-7 overflow-hidden relative border-primary-200 shadow-sm bg-white">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary-50 rounded-full blur-3xl -mx-10 -my-10 pointer-events-none" />

            <div className="flex items-center justify-between mb-6 relative z-10 flex-wrap gap-3">
              <h3 className="text-lg font-black text-surface-900 flex items-center gap-2">
                <BookOpen size={20} className="text-primary-600" /> My Owned Classroom
              </h3>
              {myClass && (
                <FormButton variant="secondary" onClick={() => setIsClassModalOpen(true)} className="!py-1.5 !px-3 text-sm">
                  <Settings2 size={16} /> Configure
                </FormButton>
              )}
            </div>

            <div className="relative z-10">
              {myClass ? (
                <div className="p-6 bg-white border border-primary-100 rounded-2xl shadow-sm">
                  {user?.website !== 'marked' && (
                     <div className="mb-5 p-4 bg-warning-50 text-warning-800 rounded-xl border border-warning-200 flex items-start gap-4">
                       <AlertTriangle className="shrink-0 mt-0.5 text-warning-600" size={20} />
                       <div>
                         <p className="font-bold text-sm">Action Required: Availability Not Marked</p>
                         <p className="text-xs font-medium mt-1 opacity-90">Please click Configure to mark your classroom as available or not.</p>
                       </div>
                     </div>
                  )}
                  <div className="flex items-start justify-between mb-4 pb-4 border-b border-surface-100 flex-wrap gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-2xl font-black text-surface-900 tracking-tight">{myClass.name}</h4>
                        <button
                          type="button"
                          onClick={() => setIsClassModalOpen(true)}
                          className="p-1 rounded-lg hover:bg-primary-50 text-surface-400 hover:text-primary-600 transition-colors border border-transparent hover:border-primary-200"
                          title="Edit class name"
                        >
                          <Pencil size={14} />
                        </button>
                      </div>
                      <p className="text-surface-500 font-medium mt-1 text-sm">Level {myClass.year} Classroom</p>
                    </div>
                    <Badge variant={myClass.isAvailable ? 'success' : 'neutral'} className="px-3 py-1 font-bold text-xs uppercase">
                      {myClass.isAvailable ? 'Publicly Available' : 'Owned & Private'}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 mb-4">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-surface-500 mb-1">Capacity</p>
                      <p className="text-xl font-black text-surface-800">{myClass.capacity} <span className="text-sm font-medium text-surface-500">seats</span></p>
                    </div>
                    <div className="w-px h-10 bg-surface-200" />
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-surface-500 mb-1">Daily Status</p>
                      {myClass.bookedById ? (
                        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-warning-600">
                          <span className="w-2 h-2 rounded-full bg-warning-500" /> In Use
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-green-600">
                          <CheckCircle2 size={14} /> Free
                        </span>
                      )}
                    </div>
                    <div className="w-px h-10 bg-surface-200" />
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-surface-500 mb-1">Students</p>
                      <p className="text-xl font-black text-surface-800">{editForm.studentCount || user.studentCount || '—'}</p>
                    </div>
                  </div>

                  {myClass.isAvailable && (
                    <div className="p-4 bg-primary-50 text-primary-800 rounded-xl border border-primary-100 text-[11px] font-bold flex items-start gap-3 mb-4">
                      <CheckCircle2 className="shrink-0 mt-0.5 text-primary-600" size={16} />
                      <p>Your room is <strong>publicly available</strong> — other CPs can book it for their sessions.</p>
                    </div>
                  )}

                  {/* Occupancy toggle */}
                  <div className="flex items-center justify-between p-4 bg-surface-50 rounded-xl border border-surface-100">
                    <div className="flex items-center gap-3">
                      <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${classForm.isOccupied ? 'bg-danger-100 text-danger-600' : 'bg-green-100 text-green-600'}`}>
                        <AlertTriangle size={18} />
                      </div>
                      <div>
                        <p className="text-[11px] font-black uppercase tracking-widest text-surface-900">Manual Occupancy Override</p>
                        <p className="text-[10px] font-medium text-surface-500">Block room even when not system-booked.</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleToggleOccupancy}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${classForm.isOccupied ? 'bg-danger-500' : 'bg-surface-300'}`}
                    >
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ${classForm.isOccupied ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-8 bg-warning-50 border border-warning-200 rounded-2xl flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-warning-100 text-warning-600 rounded-full flex items-center justify-center mb-4">
                    <AlertTriangle size={32} />
                  </div>
                  <h4 className="text-lg font-bold text-warning-800 mb-2">No Room Owned</h4>
                  <p className="text-warning-700 mb-6 max-w-md text-sm font-medium">You haven't setup your classroom yet! Please add your classroom to start managing it.</p>
                  <FormButton variant="primary" onClick={() => {
                     setClassForm({ name: '', capacity: 40, isAvailable: false, isOccupied: false });
                     setIsClassModalOpen(true);
                  }}>Create My Classroom</FormButton>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* ══════════════ FULL EDIT MODAL ══════════════════════════════════════════ */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Full Profile">
        <form onSubmit={handleSaveProfile} className="space-y-6 pt-2 max-h-[80vh] overflow-y-auto pr-1">

          {/* Avatar */}
          <div className="flex flex-col items-center gap-3 mb-2">
            <div className="relative group">
              <Avatar name={user.name} src={editForm.avatar} size="xl" className="border-4 border-surface-100 shadow-sm w-20 h-20 text-xl" />
              <button type="button" onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 flex items-center justify-center bg-surface-900/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                <Camera className="text-white" size={22} />
              </button>
            </div>
            <p className="text-xs text-surface-500 font-medium">Click image to upload (max 800KB)</p>
          </div>

          {/* Completion mini bar in modal */}
          <div className={`p-3 rounded-xl border flex items-center gap-3 ${colors.bg} ${colors.border}`}>
            <div className="flex-1 h-2 bg-white/70 rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${colors.bar} transition-all duration-500`} style={{ width: `${computeCompletion({ ...user, ...editForm })}%` }} />
            </div>
            <span className={`text-sm font-black ${colors.text} shrink-0`}>{computeCompletion({ ...user, ...editForm })}%</span>
          </div>

          {/* Section: Identity */}
          <fieldset className="border border-surface-200 rounded-xl p-4 space-y-4">
            <legend className="text-[10px] font-black uppercase tracking-widest text-surface-400 px-2">Identity</legend>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Full Name *" value={editForm.name}
                onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))} required className="h-11" />
              <Input label="Reg. Number" value={editForm.regNo} placeholder="222000123"
                onChange={e => setEditForm(p => ({ ...p, regNo: e.target.value }))} className="h-11" />
            </div>
            <Input label="Email (read-only)" value={editForm.email} disabled className="h-11 opacity-60 bg-surface-50 cursor-not-allowed" />
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-surface-500">Gender</label>
                <select value={editForm.gender} onChange={e => setEditForm(p => ({ ...p, gender: e.target.value }))}
                  className="input-field h-11 bg-white">
                  <option value="">— select —</option>
                  <option>Male</option><option>Female</option><option>Prefer not to say</option>
                </select>
              </div>
            </div>
          </fieldset>

          {/* Section: Contact */}
          <fieldset className="border border-surface-200 rounded-xl p-4 space-y-4">
            <legend className="text-[10px] font-black uppercase tracking-widest text-surface-400 px-2">Contact</legend>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Phone Number" placeholder="+250 7..." value={editForm.phone} type="tel"
                onChange={e => setEditForm(p => ({ ...p, phone: e.target.value }))} className="h-11" />
              <Input label="WhatsApp Number *" placeholder="e.g. 25078..." value={editForm.whatsapp}
                onChange={e => setEditForm(p => ({ ...p, whatsapp: e.target.value }))} required className="h-11" />
            </div>
            <p className="text-[10px] text-surface-400 font-medium">* WhatsApp is shown to other CPs when you book a room.</p>
          </fieldset>

          {/* Section: Academic */}
          <fieldset className="border border-primary-200 bg-primary-50/30 rounded-xl p-4 space-y-4">
            <legend className="text-[10px] font-black uppercase tracking-widest text-primary-600 px-2">Academic Info</legend>

            {/* Class Group — most important field */}
            <div>
              <Input
                label="My Class Group Name ✱"
                value={editForm.classGroup}
                placeholder="e.g. BSIT Year 2 Group A, CSE-L3-B…"
                onChange={e => setEditForm(p => ({ ...p, classGroup: e.target.value }))}
                className="h-11"
              />
              <p className="text-[10px] text-surface-500 font-medium mt-1">
                This is the academic class you represent (not the room). It shows on your public profile card.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-surface-500">Year of Study</label>
                <select value={editForm.yearOfStudy} onChange={e => setEditForm(p => ({ ...p, yearOfStudy: e.target.value }))}
                  className="input-field h-11 bg-white">
                  <option value="">— select —</option>
                  <option>Year 1</option><option>Year 2</option><option>Year 3</option>
                  <option>Year 4</option><option>Year 5</option><option>Masters 1</option><option>Masters 2</option>
                </select>
              </div>
              <Input label="Students in Your Class" type="number" min="1" max="500" value={editForm.studentCount}
                placeholder="e.g. 45"
                onChange={e => setEditForm(p => ({ ...p, studentCount: e.target.value }))} className="h-11" />
            </div>
          </fieldset>

          {/* Section: Bio */}
          <fieldset className="border border-surface-200 rounded-xl p-4">
            <legend className="text-[10px] font-black uppercase tracking-widest text-surface-400 px-2">Bio / About Me</legend>
            <textarea
              rows={3}
              value={editForm.bio}
              onChange={e => setEditForm(p => ({ ...p, bio: e.target.value }))}
              placeholder="Write a short bio about yourself — your major, interests, or role as CP…"
              className="input-field resize-none mt-2 text-sm"
            />
          </fieldset>



          <div className="flex justify-end gap-3 pt-4 border-t border-surface-200 sticky bottom-0 bg-white pb-1">
            <FormButton variant="secondary" type="button" onClick={() => setIsEditModalOpen(false)}>Cancel</FormButton>
            <FormButton type="submit"><Save size={16} /> Save Profile</FormButton>
          </div>
        </form>
      </Modal>

      {/* ══════════════ CLASS CONFIG MODAL ═══════════════════════════════════════ */}
      <Modal isOpen={isClassModalOpen} onClose={() => setIsClassModalOpen(false)} title="Configure My Classroom">
        <form onSubmit={handleSaveClass} className="space-y-5 pt-2">
          <div className="bg-primary-50 p-4 border border-primary-100 rounded-xl">
            <p className="text-sm text-primary-800 font-medium">
              You are configuring your classroom. Set its name, total capacity, and choose whether to make it publicly available.
            </p>
          </div>

          <Input
            label="Classroom Name (editable)"
            value={classForm.name}
            onChange={e => setClassForm(p => ({ ...p, name: e.target.value }))}
            placeholder="e.g. ICT-101, LT-A, Room 204…"
            required
            className="h-12"
          />

          <Input
            label="Total Seat Capacity"
            type="number" min="5" max="500"
            value={classForm.capacity}
            onChange={e => setClassForm(p => ({ ...p, capacity: e.target.value }))}
            required
            className="h-12"
          />

          <div
            className="p-5 border border-surface-200 rounded-xl flex items-start gap-4 cursor-pointer hover:bg-surface-50 transition-colors"
            onClick={() => setClassForm(p => ({ ...p, isAvailable: !p.isAvailable }))}
          >
            <div className="mt-1 shrink-0">
              <input type="checkbox" checked={classForm.isAvailable} readOnly
                className="w-5 h-5 rounded text-primary-600 focus:ring-primary-500 cursor-pointer pointer-events-none" />
            </div>
            <div>
              <h4 className="font-bold text-surface-900 mb-1">Make Room Publicly Available</h4>
              <p className="text-sm text-surface-500 font-medium">Allow other CPs to book this room when you are not using it.</p>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-surface-200">
            <FormButton variant="secondary" type="button" onClick={() => setIsClassModalOpen(false)}>Cancel</FormButton>
            <FormButton type="submit"><Save size={16} /> Save Changes</FormButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
