import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { Card, EmptyState } from '../../components/ui/Card';
import { Badge, Avatar, Button } from '../../components/ui/FormElements';
import { Users, GraduationCap, CheckCircle2, Clock, MessageSquare, LogOut } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function BookedClasses() {
  const { user, refreshUser } = useAuth();
  const { getClasses, getDepartments, getCPs, unbookClass } = useData();

  const allClasses = getClasses();
  const departments = getDepartments();
  const cps = getCPs();
  
  // Show booked classes
  const bookedClasses = allClasses.filter(c => c.bookedById !== null);

  const handleRelease = (classId) => {
    if (confirm("Are you sure you want to release this temporary room? Anyone else can book it afterwards.")) {
      unbookClass(classId, user.id);
      refreshUser();
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-surface-900 tracking-tight">Active Bookings Log</h1>
          <p className="text-surface-500 mt-2 font-medium">Directory of currently borrowed or active rooms across campus.</p>
        </div>
      </div>

      {bookedClasses.length === 0 ? (
        <Card className="py-24 border border-surface-200">
          <EmptyState
            icon={<GraduationCap size={48} className="text-surface-300" />}
            title="No Active Rooms"
            description="All rooms are currently empty or waiting for representatives."
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-staggered-fade-in">
          {bookedClasses.map(cls => {
            const dept = departments.find(d => d.id === cls.departmentId);
            const assignedCp = cps.find(c => c.id === cls.bookedById);
            const isMyTempBooking = cls.bookedById === user?.id && cls.id !== user?.assignedClassId;
            const isMyOwnedClass = cls.id === user?.assignedClassId;

            return (
              <Card 
                key={cls.id} 
                className={cn(
                  "relative h-full flex flex-col bg-white border",
                  isMyTempBooking ? 'border-primary-300 shadow-md ring-1 ring-primary-100' : 
                  isMyOwnedClass ? 'border-accent-300 shadow-md ring-1 ring-accent-100' : 'border-surface-200'
                )}
              >
                <div className="flex justify-between items-start mb-4">
                  {isMyTempBooking ? (
                     <Badge variant="primary" className="px-2.5 py-1 text-[10px] font-bold tracking-widest uppercase">Your Borrowed</Badge>
                  ) : isMyOwnedClass ? (
                     <Badge variant="success" className="px-2.5 py-1 text-[10px] font-bold tracking-widest uppercase">Your Owned Room</Badge>
                  ) : (
                     <Badge variant="neutral" className="px-2.5 py-1 text-[10px] font-bold tracking-widest uppercase">Booked</Badge>
                  )}
                  <span className="flex items-center gap-1.5 text-xs font-bold text-surface-500 bg-surface-50 px-2 py-0.5 rounded border border-surface-200">
                    <GraduationCap size={12} className="text-primary-500" />
                    LVL {cls.year}
                  </span>
                </div>
                
                <h3 className="text-xl font-black text-surface-900 mb-1 line-clamp-1">{cls.name}</h3>
                <p className="text-xs font-bold text-surface-500 uppercase tracking-widest mb-6 line-clamp-1">{dept?.name || 'Unknown Dept'}</p>
                
                <div className="mt-auto space-y-4">
                  <div className="p-4 bg-surface-50 rounded-xl border border-surface-200 flex items-center gap-3">
                    <Avatar name={assignedCp?.name} src={assignedCp?.avatar} size="sm" className="shadow-sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-surface-500 uppercase tracking-widest">Active User</p>
                      <p className="text-sm font-bold text-surface-900 truncate">{assignedCp?.name || 'Unknown'}</p>
                    </div>
                  </div>
                  
                  {cls.startTime && (
                    <div className="flex items-center justify-center py-2 bg-surface-50 rounded-lg text-xs font-bold text-surface-700 border border-surface-200">
                      <Clock size={14} className="text-primary-500 mr-2" />
                      {cls.startTime} - {cls.endTime}
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-2 border-t border-surface-100">
                    {assignedCp?.whatsapp && !isMyTempBooking && !isMyOwnedClass && (
                      <a 
                        href={`https://wa.me/${assignedCp.whatsapp.replace(/\D/g, '')}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-success-50 hover:bg-success-100 text-success-700 border border-success-200 rounded-xl transition-all text-sm font-semibold shadow-sm"
                      >
                        <MessageSquare size={16} /> Contact
                      </a>
                    )}
                    
                    {isMyTempBooking && (
                      <Button 
                        variant="secondary" 
                        className="flex-1 justify-center shadow-sm hover:border-danger-200 hover:text-danger-600 hover:bg-danger-50"
                        onClick={() => handleRelease(cls.id)}
                      >
                        <LogOut size={16} /> Release Room
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
