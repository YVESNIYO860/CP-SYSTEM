import { 
  BookOpen, 
  Users, 
  Building2, 
  CheckCircle2, 
  TrendingUp, 
  TrendingDown, 
  BarChart3,
  AlertCircle,
  Calendar,
  Maximize2,
  Info
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { Card, StatCard } from '../../components/ui/Card';
import { Badge, Button } from '../../components/ui/FormElements';
import { timeAgo, cn } from '../../lib/utils';
import { useState, useMemo } from 'react';

export default function AdminDashboard() {
  const { 
    getClasses, 
    getCPs, 
    getColleges, 
    getReports, 
    getWeeklyUsage, 
    getUsageStats,
    getPeakDayStats,
    getPeakHourStats,
    getCapacityEfficiency 
  } = useData();

  const [activeTab, setActiveTab] = useState('overview'); // overview, analytics

  const classes = getClasses();
  const cps = getCPs();
  const colleges = getColleges();
  const reports = getReports();
  const weeklyUsage = getWeeklyUsage();
  const usageStats = getUsageStats();
  const peakDayStats = getPeakDayStats();
  const peakHourStats = getPeakHourStats();
  const efficiency = getCapacityEfficiency();

  const bookedClasses = classes.filter(c => c.bookedById).length;
  const bookingRate = classes.length > 0 ? Math.round((bookedClasses / classes.length) * 100) : 0;

  const topRooms = useMemo(() => usageStats.slice(0, 4), [usageStats]);
  const underutilizedRooms = useMemo(() => usageStats.filter(s => s.totalBookings === 0).slice(0, 4), [usageStats]);

  // Max values for chart scaling
  const maxWeeklyCount = Math.max(...weeklyUsage.map(d => d.count), 1);
  const maxPeakDay = Math.max(...peakDayStats.map(d => d.count), 1);
  const maxPeakHour = Math.max(...peakHourStats.map(h => h.count), 1);

  return (
    <div className="space-y-8 pb-12 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-surface-900 tracking-tight">System Analytics</h1>
          <p className="text-surface-500 mt-1 font-medium">Real-time campus orchestration and asset intelligence.</p>
        </div>
        
        <div className="flex p-1 bg-surface-100 rounded-xl border border-surface-200">
          <button 
            onClick={() => setActiveTab('overview')}
            className={cn(
              "px-5 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all",
              activeTab === 'overview' ? "bg-white text-primary-600 shadow-sm border border-surface-200" : "text-surface-500 hover:text-surface-700"
            )}
          >
            OVERVIEW
          </button>
          <button 
            onClick={() => setActiveTab('analytics')}
            className={cn(
              "px-5 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all",
              activeTab === 'analytics' ? "bg-white text-primary-600 shadow-sm border border-surface-200" : "text-surface-500 hover:text-surface-700"
            )}
          >
            ANALYTICS
          </button>
        </div>
      </div>

      {activeTab === 'overview' ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard 
              icon={<Building2 size={24} />} 
              label="Total Colleges" 
              value={colleges.length} 
              color="primary" 
            />
            <StatCard 
              icon={<BookOpen size={24} />} 
              label="Total Rooms" 
              value={classes.length} 
              color="warning" 
            />
            <StatCard 
              icon={<Users size={24} />} 
              label="Active CPs" 
              value={cps.length} 
              color="success" 
            />
            <StatCard 
              icon={<CheckCircle2 size={24} />} 
              label="Live Booking Rate" 
              value={`${bookingRate}%`} 
              color="danger" 
              trend={`${bookedClasses} / ${classes.length} Occupied`}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
               <Card className="overflow-hidden bg-white">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary-50 rounded-lg text-primary-600 border border-primary-100">
                      <BarChart3 size={20} />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-surface-900 leading-none">Usage Trends</h3>
                      <p className="text-[10px] font-bold text-surface-400 uppercase tracking-widest mt-1.5">Last 7 Days Mobility</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-end justify-between gap-2 h-48 mt-4 px-2">
                  {weeklyUsage.map((day, idx) => {
                    const heightPercent = (day.count / maxWeeklyCount) * 100;
                    const date = new Date(day.date);
                    const dayLabel = date.toLocaleDateString('en-US', { weekday: 'short' });
                    
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-3 group">
                        <div className="relative w-full flex justify-center items-end">
                          <div 
                            className="w-full max-w-[40px] bg-primary-500 rounded-t-xl transition-all duration-700 ease-out group-hover:bg-primary-600 relative shadow-sm"
                            style={{ height: `${Math.max(heightPercent, 8)}%` }}
                          >
                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-surface-900 text-surface-50 text-[10px] font-black px-2 py-1 rounded shadow-xl">
                              {day.count}
                            </div>
                          </div>
                        </div>
                        <span className="text-[10px] font-black text-surface-400 uppercase tracking-tighter">{dayLabel}</span>
                      </div>
                    );
                  })}
                </div>
              </Card>

              <Card className="bg-white">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-black text-surface-900">Coordination Alerts</h3>
                  <Button variant="ghost" size="sm" className="text-[10px] font-black uppercase text-surface-400 hover:text-primary-600">Archive</Button>
                </div>
                {reports.length === 0 ? (
                  <div className="py-12 border-2 border-dashed border-surface-100 rounded-2xl flex flex-col items-center justify-center text-surface-300">
                    <AlertCircle size={32} className="mb-3 opacity-20" />
                    <p className="text-sm font-bold">No system reports</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {reports.slice(0, 3).map(report => {
                      const author = cps.find(c => c.id === report.authorId);
                      return (
                        <div key={report.id} className="p-4 rounded-xl bg-surface-50 border border-surface-200/50 hover:border-primary-100 transition-all group overflow-hidden relative">
                           <div className="absolute top-0 right-0 w-1 bg-primary-500 h-0 group-hover:h-full transition-all" />
                           <div className="flex justify-between items-start mb-2">
                            <h4 className="font-bold text-surface-900 group-hover:text-primary-600 transition-colors uppercase tracking-tight text-sm">{report.title}</h4>
                            <Badge variant={report.status === 'pending' ? 'warning' : 'success'} className="text-[9px] px-2 py-0.5">
                              {report.status}
                            </Badge>
                          </div>
                          <p className="text-xs text-surface-600 mb-4 line-clamp-1 italic font-medium leading-relaxed">"{report.body}"</p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                               <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-surface-400 border border-surface-200 shadow-sm">
                                  <Users size={12} />
                               </div>
                               <span className="text-[10px] font-black text-surface-500 uppercase tracking-widest">{author?.name || 'Unknown CP'}</span>
                            </div>
                            <span className="text-[10px] font-bold text-surface-400">{timeAgo(report.createdAt)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="bg-primary-600 text-surface-50 shadow-xl shadow-primary-900/10 border-primary-500">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-white/20 rounded-lg text-surface-50 border border-white/20">
                    <TrendingUp size={18} />
                  </div>
                  <h3 className="text-sm font-black uppercase tracking-widest text-surface-50/90">Top Traffic Hubs</h3>
                </div>
                <div className="space-y-6">
                  {topRooms.map((room, idx) => (
                    <div key={room.id} className="flex items-center justify-between group">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-xs font-black text-surface-50/40 w-4">0{idx + 1}</span>
                        <div className="truncate">
                          <p className="text-sm font-bold text-surface-50 truncate">{room.name}</p>
                          <p className="text-[10px] font-black text-surface-50/60 uppercase">{room.capacity} Capacity</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black text-surface-50">{room.totalBookings}</p>
                        <p className="text-[10px] font-bold text-surface-50/50">SLOTS</p>
                      </div>
                    </div>
                  ))}
                </div>
                <Button className="w-full mt-8 bg-white/10 hover:bg-white/20 text-surface-50 text-[10px] font-black border-white/10 py-3 rounded-xl uppercase tracking-[0.2em] h-auto backdrop-blur-sm">Intelligence Log</Button>
              </Card>

              <Card className="bg-white border-warning-100">
                 <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-warning-50 rounded-lg text-warning-600 border border-warning-100">
                    <TrendingDown size={18} />
                  </div>
                  <h3 className="text-sm font-black text-surface-900 uppercase tracking-widest">Low Rotation</h3>
                </div>
                <div className="space-y-3">
                  {underutilizedRooms.length === 0 ? (
                    <p className="text-xs text-surface-400 text-center py-4 italic font-medium leading-relaxed">High campus rotation detected across all assets.</p>
                  ) : (
                    underutilizedRooms.map(room => (
                      <div key={room.id} className="flex items-center justify-between p-3 rounded-xl bg-surface-50 border border-surface-100 hover:border-warning-200 transition-colors">
                        <div className="min-w-0">
                          <p className="text-xs font-black text-surface-900 truncate">{room.name}</p>
                          <p className="text-[9px] font-bold text-surface-400 uppercase leading-none mt-1">Status: Silent</p>
                        </div>
                        <AlertCircle size={14} className="text-warning-300" />
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </div>
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
           <Card className="lg:col-span-2 bg-white border border-primary-100 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                   <div className="w-16 h-16 rounded-2xl bg-primary-50 flex items-center justify-center text-primary-600 border border-primary-100 shadow-inner">
                      <Maximize2 size={32} />
                   </div>
                   <div>
                      <h2 className="text-2xl font-black text-surface-900 tracking-tight">Utilization Index</h2>
                      <p className="text-sm font-medium text-surface-400 mt-0.5">Campus-wide space management efficiency score</p>
                   </div>
                </div>
                <div className="flex items-center gap-12 mr-4">
                   <div className="text-center">
                      <p className="text-5xl font-black text-primary-600 tracking-tighter">{efficiency}%</p>
                      <p className="text-[10px] font-black text-surface-400 uppercase tracking-widest mt-1">Accuracy</p>
                   </div>
                   <div className="h-14 w-[1px] bg-surface-100 hidden md:block" />
                   <div className="text-center">
                      <div className="flex items-center justify-center gap-2 text-surface-900">
                        <BarChart3 size={20} className="text-primary-500" />
                        <span className="text-2xl font-black">{usageStats.reduce((sum, s) => sum + s.totalBookings, 0)}</span>
                      </div>
                      <p className="text-[10px] font-black text-surface-400 uppercase tracking-widest mt-1">Gross Bookings</p>
                   </div>
                </div>
              </div>
           </Card>

           {/* PEAK DAYS ANALYTICS */}
           <Card className="bg-white">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-lg font-black text-surface-900 uppercase tracking-tight flex items-center gap-3">
                  <Calendar size={20} className="text-primary-600" />
                  Peak Booking Days
                </h3>
              </div>
              <div className="space-y-5">
                 {peakDayStats.map((item, i) => {
                   const percentage = maxPeakDay > 0 ? (item.count / maxPeakDay) * 100 : 0;
                   return (
                    <div key={i} className="space-y-2 group">
                        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                          <span className={cn("transition-colors", item.count === maxPeakDay ? "text-primary-600" : "text-surface-400")}>{item.day}</span>
                          <span className="text-surface-900">{item.count} Bookings</span>
                        </div>
                        <div className="h-2.5 w-full bg-surface-100 rounded-full overflow-hidden">
                          <div 
                            className={cn(
                              "h-full rounded-full transition-all duration-1000 ease-out shadow-sm",
                              item.count === maxPeakDay ? "bg-primary-500" : "bg-primary-200"
                            )} 
                            style={{ width: `${Math.max(percentage, 2)}%` }} 
                          />
                        </div>
                    </div>
                   );
                 })}
              </div>
           </Card>

           {/* PEAK HOURS ANALYTICS */}
           <Card className="bg-white">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-lg font-black text-surface-900 uppercase tracking-tight flex items-center gap-3">
                  <Info size={20} className="text-primary-600" />
                  Peak Booking Hours
                </h3>
              </div>
              
              <div className="h-64 flex items-end justify-between gap-1.5 px-2">
                {peakHourStats.filter((_, i) => i % 2 === 0).map((item, i) => {
                   const percentage = maxPeakHour > 0 ? (item.count / maxPeakHour) * 100 : 0;
                   return (
                     <div key={i} className="flex-1 flex flex-col items-center gap-3 group relative h-full justify-end">
                       <div className="relative w-full flex flex-col items-center justify-end h-full">
                          <div 
                            className={cn(
                              "w-full rounded-t-lg transition-all duration-500",
                              item.count === maxPeakHour ? "bg-primary-500" : "bg-primary-100 group-hover:bg-primary-200"
                            )}
                            style={{ height: `${Math.max(percentage, 5)}%` }}
                          />
                          {item.count > 0 && (
                            <div className="absolute -top-6 text-[10px] font-black text-primary-700 opacity-0 group-hover:opacity-100 transition-opacity">
                              {item.count}
                            </div>
                          )}
                       </div>
                       <span className="text-[8px] font-black text-surface-400 uppercase transform -rotate-45 md:rotate-0 mt-1">{item.label}</span>
                     </div>
                   );
                })}
              </div>

              <div className="mt-12 p-5 rounded-2xl bg-primary-50 border border-primary-100">
                 <div className="flex items-start gap-4">
                    <div className="p-2 bg-white rounded-xl text-primary-600 shadow-sm shrink-0 border border-primary-100">
                       <TrendingUp size={18} />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-primary-900 mb-1">
                          Peak Period Intelligence
                        </p>
                        <p className="text-[10px] text-primary-700/80 font-medium leading-relaxed">
                          Historically, the highest booking density occurs at <span className="font-black">10:00 AM</span>. Capacity adjustments are recommended during this window.
                        </p>
                    </div>
                 </div>
              </div>
           </Card>
        </div>
      )}
    </div>
  );
}

