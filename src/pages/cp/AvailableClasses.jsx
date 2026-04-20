import { useState, useMemo } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { Card, EmptyState } from '../../components/ui/Card';
import { Button, Badge, ConfirmDialog, Input, Avatar } from '../../components/ui/FormElements';
import { 
  BookmarkPlus, 
  GraduationCap, 
  Users, 
  Clock, 
  Search, 
  Phone, 
  User as UserIcon,
  ChevronRight,
  Info
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../../lib/utils';

export default function CampusOverview() {
  const { user, refreshUser } = useAuth();
  const { 
    getClasses, 
    getUsers, 
    bookClass, 
    updateUser 
  } = useData();
  const navigate = useNavigate();

  const allClasses = getClasses();
  const allUsers = getUsers();

  const [searchQuery, setSearchQuery] = useState('');
  const [bookingId, setBookingId] = useState(null);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('10:00');
  const [whatsapp, setWhatsapp] = useState(user?.whatsapp || '');

  // Tripartite Logic
  const availableClasses = allClasses.filter(c => c.isAvailable && !c.bookedById && !c.isOccupied);
  const bookedClasses = allClasses.filter(c => c.bookedById || c.isOccupied);
  const directoryClasses = allClasses.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleBook = async () => {
    try {
      const formatTime = (t) => {
        const [h, m] = t.split(':');
        const hour = parseInt(h);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const h12 = hour % 12 || 12;
        return `${h12}:${m} ${ampm}`;
      };

      if (!whatsapp) {
        alert('Please provide your WhatsApp number for coordination.');
        return;
      }

      if (user?.whatsapp !== whatsapp) {
        if (user?.id) updateUser(user.id, { whatsapp });
      }

      bookClass(bookingId, user.id, formatTime(startTime), formatTime(endTime));
      refreshUser();
      setBookingId(null);
      navigate('/cp');
    } catch (err) {
      alert(err.message);
    }
  };

  const RoomCard = ({ cls, showBookBtn = false }) => {
    const owner = allUsers.find(u => u.assignedClassId === cls.id || u.id === cls.ownerId);
    const bookedBy = allUsers.find(u => u.id === cls.bookedById);
    const isOwner = user && (user.assignedClassId === cls.id || cls.ownerId === user.id);

    return (
      <Card className="glass-card group hover:-translate-y-1 transition-all duration-300">
        <div className="flex justify-between items-start mb-4">
          <Badge 
            className={`px-3 py-1 font-black text-[9px] tracking-[0.15em] uppercase ${
              cls.isOccupied || cls.bookedById 
              ? 'bg-danger-50 text-danger-600 border-danger-100' 
              : cls.isAvailable 
                ? 'bg-success-50 text-success-600 border-success-100' 
                : 'bg-surface-50 text-surface-500 border-surface-200'
            }`}
          >
            {cls.isOccupied || cls.bookedById ? 'Occupied' : cls.isAvailable ? 'Available' : 'General'}
          </Badge>
          <div className="text-[10px] font-black text-surface-400 uppercase tracking-tighter">
            Cap: {cls.capacity}
          </div>
        </div>

        <h3 className="text-xl font-black text-surface-900 mb-1">{cls.name}</h3>
        <p className="text-[10px] font-black text-primary-600 uppercase tracking-widest mb-6">Class Assignment</p>

        <div className="space-y-4 pt-6 mt-auto border-t border-surface-50">
          <div className="flex items-center gap-3">
             <Avatar name={owner?.name} size="sm" className="ring-2 ring-surface-100" />
             <div className="flex-1 min-w-0">
                <p className="text-[9px] font-black text-surface-400 uppercase tracking-[0.1em]">Assigned CP</p>
                <p className="text-xs font-bold text-surface-900 truncate">{owner?.name || 'Academic Unit'}</p>
                {owner?.classGroup && (
                  <p className="text-[9px] font-bold text-primary-600 truncate italic">{owner.classGroup}</p>
                )}
             </div>
             {owner?.whatsapp && (
                <a href={`https://wa.me/${owner.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="p-2 bg-success-50 text-success-600 border border-success-100 rounded-xl hover:bg-success-100 transition-colors">
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .018 5.393 0 12.028c0 2.119.554 4.188 1.61 6.01L0 24l6.135-1.61a11.75 11.75 0 005.912 1.599h.005c6.637 0 12.032-5.395 12.035-12.03a11.77 11.77 0 00-3.489-8.502" />
                  </svg>
                </a>
             )}
          </div>

          {showBookBtn && !isOwner && (
            <Button 
              onClick={() => setBookingId(cls.id)}
              className="w-full btn-primary text-[10px] h-11"
            >
              <BookmarkPlus size={16} /> Claim Room Session
            </Button>
          )}
          {cls.bookedById && bookedBy && (
            <div className="bg-primary-50 p-3 rounded-2xl border border-primary-100 animate-fade-in">
              <p className="text-[9px] font-black text-primary-600 uppercase mb-1">Current Borrower</p>
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-surface-900 truncate">{bookedBy?.name || 'Loading...'}</p>
                  {bookedBy?.classGroup && (
                    <p className="text-[9px] font-medium text-primary-700 italic truncate">{bookedBy.classGroup}</p>
                  )}
                </div>
                <span className="text-[10px] font-bold text-primary-700 shrink-0">{cls.startTime?.split(' ')[0]} - {cls.endTime?.split(' ')[0]}</span>
              </div>
            </div>
          )}
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-12 pb-20 animate-fade-in relative z-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-surface-900 tracking-tighter">Campus Overview</h1>
          <p className="text-surface-500 mt-2 font-medium">Real-time classroom occupancy and availability across all colleges.</p>
        </div>
        <div className="relative max-w-sm w-full">
           <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-surface-400" size={18} />
           <input 
             placeholder="Search Class (e.g. KOICA 025)" 
             value={searchQuery}
             onChange={e => setSearchQuery(e.target.value)}
             className="input-field pl-12 h-14"
           />
        </div>
      </div>

      {/* 1. AVAILABLE SECTION */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-2 w-2 rounded-full bg-success-500 animate-pulse" />
          <h2 className="text-[11px] font-black text-surface-900 uppercase tracking-[0.25em]">Shared Available Slots</h2>
        </div>
        {availableClasses.length === 0 ? (
          <div className="p-10 text-center glass-card border-dashed">
             <p className="text-sm text-surface-400 font-bold">No rooms reaching the public pool currently.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableClasses.map(cls => <RoomCard key={cls.id} cls={cls} showBookBtn />)}
          </div>
        )}
      </section>

      {/* 2. BOOKED / OCCUPIED SECTION */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-2 w-2 rounded-full bg-danger-500" />
          <h2 className="text-[11px] font-black text-surface-900 uppercase tracking-[0.25em]">Currently Occupied Assets</h2>
        </div>
        {bookedClasses.length === 0 ? (
          <div className="p-10 text-center glass-card border-dashed">
             <p className="text-sm text-surface-400 font-bold">All classes are currently unclaimed or in transition.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-80">
            {bookedClasses.map(cls => <RoomCard key={cls.id} cls={cls} />)}
          </div>
        )}
      </section>

      {/* 3. MASTER DIRECTORY */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-2 w-2 rounded-full bg-surface-400" />
          <h2 className="text-[11px] font-black text-surface-900 uppercase tracking-[0.25em]">Campus Registry Profile</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
           {directoryClasses.map(cls => (
             <div key={cls.id} className="p-4 bg-white/50 backdrop-blur-sm border border-surface-100 rounded-[20px] flex items-center justify-between group hover:border-primary-200 transition-colors">
                <div>
                   <p className="text-[10px] font-black text-surface-900 tracking-tight">{cls.name}</p>
                   <p className="text-[9px] font-medium text-surface-500 mt-0.5">{allUsers.find(u => u.assignedClassId === cls.id || u.id === cls.ownerId)?.name || 'Unit'}</p>
                </div>
                <div className={`h-2 w-2 rounded-full ${cls.isOccupied || cls.bookedById ? 'bg-danger-500' : cls.isAvailable ? 'bg-success-500' : 'bg-surface-300'}`} />
             </div>
           ))}
        </div>
      </section>

      {/* Booking Dialog */}
      <ConfirmDialog
        isOpen={!!bookingId}
        onClose={() => setBookingId(null)}
        onConfirm={handleBook}
        title="Claim Room Availability"
        message={
          <div className="space-y-6 pt-4 text-left">
            <div className="p-6 bg-primary-50 rounded-3xl border border-primary-100 flex flex-col items-center text-center">
               <div className="h-14 w-14 bg-primary-600 rounded-2xl flex items-center justify-center text-surface-50 mb-4 shadow-xl shadow-primary-600/20">
                  <BookmarkPlus size={28} />
               </div>
               <h3 className="text-xl font-black text-surface-900">{allClasses.find(c => c.id === bookingId)?.name}</h3>
               <p className="text-[11px] font-black text-primary-600 uppercase tracking-widest mt-1">Temporary Usage Claim</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-surface-500 uppercase tracking-widest ml-1">Daily Start</label>
                <input 
                  type="time" 
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="input-field"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-surface-500 uppercase tracking-widest ml-1">Daily End</label>
                <input 
                  type="time" 
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-surface-500 uppercase tracking-widest ml-1">Coordinate via WhatsApp</label>
              <input 
                placeholder="25078..."
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="input-field font-bold"
              />
            </div>
          </div>
        }
        confirmLabel="Confirm Session Claim"
        variant="primary"
      />
    </div>
  );
}
