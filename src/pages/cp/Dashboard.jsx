import { BookOpen, CheckCircle2, Clock, AlertCircle, Users, Edit3, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/FormElements';
import { Link } from 'react-router-dom';
import { computeCompletion, getCompletionColor } from '../../lib/profileUtils';

export default function CPDashboard() {
  const { user } = useAuth();
  const { getClasses, getAnnouncements } = useData();

  const classes = getClasses();
  // Get active temporary booking OR assigned class depending on what we want to highlight.
  // Actually, we should highlight their owned class if they have one, OR their temporary booking.
  // Let's check for owned class:
  const ownedClass = classes.find(c => c.id === user?.assignedClassId);
  // Let's check for temporary booking:
  const tempBookedClass = classes.find(c => c.bookedById === user?.id && c.id !== user?.assignedClassId);

  const announcements = getAnnouncements();
  const recentAnnouncements = announcements.slice(0, 3);

  const completion = computeCompletion(user);
  const colors = getCompletionColor(completion);
  const isClassGroupMissing = !user?.classGroup;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-surface-900 tracking-tight">Welcome back, {user?.name?.split(' ')[0] || 'CP'}!</h1>
        <p className="text-surface-500 mt-2 font-medium">Here is your CP activity overview and daily status.</p>
      </div>

      {completion < 100 && (
        <div className={`rounded-2xl border p-5 flex flex-col md:flex-row items-center gap-6 animate-slide-in shadow-sm ${colors.bg} ${colors.border}`}>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <div className={`p-2 rounded-lg bg-white/80 ${colors.text}`}>
                <Edit3 size={20} />
              </div>
              <h3 className="font-black text-surface-900 tracking-tight">Complete Your Profile</h3>
              <Badge variant="primary" className="ml-auto md:ml-0 font-black">{completion}% Done</Badge>
            </div>
            <p className="text-surface-600 text-sm font-medium">
              {isClassGroupMissing 
                ? "Your class group is missing! Add it so other CPs can identify you in the overview."
                : "A complete profile helps the administration and other CPs coordinate with you better."
              }
            </p>
            <div className="h-2 w-full bg-white/50 rounded-full mt-4 overflow-hidden border border-white/50">
              <div 
                className={`h-full transition-all duration-1000 ${colors.bar}`} 
                style={{ width: `${completion}%` }}
              />
            </div>
          </div>
          <Link 
            to="/cp/profile" 
            className="flex items-center gap-2 bg-white px-6 py-3 rounded-xl border border-surface-200 shadow-sm hover:shadow-md hover:border-primary-300 hover:text-primary-700 transition-all font-black text-sm text-surface-700 whitespace-nowrap group"
          >
            Go to Profile <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      )}

      {!ownedClass && !tempBookedClass && (
        <div className="bg-warning-50 border border-warning-200 rounded-2xl p-5 flex items-start gap-4 animate-slide-in shadow-sm">
          <AlertCircle className="text-warning-500 mt-0.5 shrink-0" size={24} />
          <div>
            <h3 className="text-warning-900 font-bold mb-1">Action Suggested: No Active Room</h3>
            <p className="text-warning-700 text-sm mb-3 font-medium">You don't own a classroom and haven't temporarily booked one. Browse available classrooms if you need space today.</p>
            <Link to="/cp/available" className="inline-flex items-center text-sm font-bold text-warning-600 hover:text-warning-800 transition-colors bg-white px-3 py-1.5 rounded-lg border border-warning-200 shadow-sm">
              Browse Available Rooms <span className="ml-1">→</span>
            </Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {ownedClass && (
          <Card className="bg-white border-primary-200 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50 rounded-full blur-3xl -mx-10 -my-10 pointer-events-none" />
            <div className="relative z-10 flex flex-col h-full justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary-50 text-primary-600 rounded-xl border border-primary-100 shrink-0">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-surface-400 uppercase tracking-widest mb-1">My Owned Class</p>
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl font-black text-surface-900">{ownedClass.name}</h2>
                  </div>
                  <div className="flex gap-2 mt-2">
                     <Badge variant="primary">Level {ownedClass.year}</Badge>
                     <Badge variant={ownedClass.isAvailable ? "success" : "neutral"}>
                       {ownedClass.isAvailable ? "Available" : "Private"}
                     </Badge>
                  </div>
                </div>
              </div>
              <Link to={`/cp/profile`} className="w-full text-center py-2.5 bg-surface-50 hover:bg-primary-50 border border-surface-200 hover:border-primary-200 rounded-xl text-sm font-bold text-surface-700 hover:text-primary-700 transition-all shadow-sm">Manage Configuration</Link>
            </div>
          </Card>
        )}

        {tempBookedClass && (
          <Card className="bg-white border-warning-200 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-warning-50 rounded-full blur-3xl -mx-10 -my-10 pointer-events-none" />
            <div className="relative z-10 flex flex-col h-full justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-warning-50 text-warning-600 rounded-xl border border-warning-100 shrink-0">
                  <Clock size={24} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-surface-400 uppercase tracking-widest mb-1">Active Temporary Booking</p>
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl font-black text-surface-900">{tempBookedClass.name}</h2>
                  </div>
                  {tempBookedClass.startTime && (
                    <p className="text-sm font-bold text-surface-700 mt-2 flex items-center gap-1.5">
                      <Clock size={14} className="text-warning-500" />
                      {tempBookedClass.startTime} — {tempBookedClass.endTime}
                    </p>
                  )}
                </div>
              </div>
              <Link to={`/cp/booked`} className="w-full text-center py-2.5 bg-surface-50 hover:bg-warning-50 border border-surface-200 hover:border-warning-200 rounded-xl text-sm font-bold text-surface-700 hover:text-warning-700 transition-all shadow-sm">View Details</Link>
            </div>
          </Card>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-white border-surface-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-surface-900">Recent Announcements</h3>
            <Link to="/cp/booked" className="text-sm font-bold text-primary-600 hover:text-primary-700">View All</Link>
          </div>
          {recentAnnouncements.length === 0 ? (
            <p className="text-surface-500 font-medium text-sm p-4 bg-surface-50 rounded-xl border border-surface-100 text-center">No announcements available.</p>
          ) : (
            <div className="space-y-4">
              {recentAnnouncements.map(ann => (
                <div key={ann.id} className="pb-4 border-b border-surface-100 last:border-0 last:pb-0">
                  <div className="flex justify-between items-start mb-1.5">
                    <h4 className="text-sm font-bold text-surface-900 leading-tight">{ann.title}</h4>
                    {ann.priority === 'high' && <Badge variant="danger" className="shrink-0 ml-2">Important</Badge>}
                  </div>
                  <p className="text-xs text-surface-500 font-medium line-clamp-2 leading-relaxed">{ann.body}</p>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="bg-white border-surface-200">
          <h3 className="text-lg font-bold text-surface-900 mb-6">Quick Links</h3>
          <div className="grid grid-cols-2 gap-4">
            <Link to="/cp/available" className="p-6 rounded-2xl border border-surface-200 bg-surface-50 hover:bg-white hover:border-primary-200 hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-center text-center gap-3 group">
              <div className="w-12 h-12 rounded-full bg-white border border-surface-200 flex items-center justify-center group-hover:border-primary-200 group-hover:bg-primary-50 transition-colors shadow-sm">
                 <BookOpen className="text-surface-400 group-hover:text-primary-600 transition-colors" size={20} />
              </div>
              <span className="text-sm font-bold text-surface-700 group-hover:text-primary-700">Find Rooms</span>
            </Link>
            <Link to="/cp/overview" className="p-6 rounded-2xl border border-surface-200 bg-surface-50 hover:bg-white hover:border-primary-200 hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-center text-center gap-3 group">
              <div className="w-12 h-12 rounded-full bg-white border border-surface-200 flex items-center justify-center group-hover:border-primary-200 group-hover:bg-primary-50 transition-colors shadow-sm">
                 <Users className="text-surface-400 group-hover:text-primary-600 transition-colors" size={20} />
              </div>
              <span className="text-sm font-bold text-surface-700 group-hover:text-primary-700">CPs Overview</span>
            </Link>
            <Link to="/cp/profile" className="p-6 rounded-2xl border border-surface-200 bg-surface-50 hover:bg-white hover:border-primary-200 hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-center text-center gap-3 group">
              <div className="w-12 h-12 rounded-full bg-white border border-surface-200 flex items-center justify-center group-hover:border-primary-200 group-hover:bg-primary-50 transition-colors shadow-sm">
                 <AlertCircle className="text-surface-400 group-hover:text-primary-600 transition-colors" size={20} />
              </div>
              <span className="text-sm font-bold text-surface-700 group-hover:text-primary-700">My Profile</span>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
