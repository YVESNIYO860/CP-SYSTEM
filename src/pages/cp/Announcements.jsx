import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { Card } from '../../components/ui/Card';
import { Button, Input, Textarea, Badge } from '../../components/ui/FormElements';
import { Bell, Send, MessageSquare } from 'lucide-react';
import { formatDateTime } from '../../lib/utils';
import Modal from '../../components/ui/Modal';

export default function Announcements() {
  const { user } = useAuth();
  const { getAnnouncements, getReports, addReport } = useData();

  const announcements = getAnnouncements();
  const myReports = getReports().filter(r => r.authorId === user.id);

  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportData, setReportData] = useState({ title: '', body: '' });

  const handleReportSubmit = (e) => {
    e.preventDefault();
    if (!reportData.title || !reportData.body) return;
    addReport({ ...reportData, authorId: user.id });
    setReportData({ title: '', body: '' });
    setIsReportModalOpen(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-surface-900 tracking-tight">Communications</h1>
          <p className="text-surface-500 mt-2 font-medium">System announcements and your issue reports.</p>
        </div>
        <Button onClick={() => setIsReportModalOpen(true)} className="shadow-sm">
          <Send size={18} /> Submit Report
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-1 lg:col-span-2 space-y-4">
          <h3 className="text-xl font-bold text-surface-900 mb-4 flex items-center gap-2">
            <Bell size={22} className="text-primary-600" /> Official Announcements
          </h3>
          
          {announcements.length === 0 ? (
            <Card className="text-center py-16 bg-white border-surface-200 shadow-sm">
              <div className="w-16 h-16 bg-surface-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-surface-100">
                <Bell className="text-surface-300" size={24} />
              </div>
              <h4 className="text-lg font-bold text-surface-700 mb-1">No Announcements</h4>
              <p className="text-surface-500 text-sm">You're all caught up for now.</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {announcements.map(ann => (
                <Card key={ann.id} className="relative overflow-hidden group hover:border-surface-300 transition-colors bg-white border-surface-200 shadow-sm">
                  {ann.priority === 'high' && (
                    <div className="absolute top-0 left-0 w-1 h-full bg-danger-500" />
                  )}
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="text-lg font-black text-surface-900">{ann.title}</h4>
                    <div className="flex items-center gap-2">
                      {ann.priority === 'high' && <Badge variant="danger" className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5">High Priority</Badge>}
                      <span className="text-[10px] uppercase tracking-widest font-bold text-surface-400">{formatDateTime(ann.createdAt)}</span>
                    </div>
                  </div>
                  <p className="text-sm text-surface-600 font-medium leading-relaxed whitespace-pre-wrap">{ann.body}</p>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="col-span-1 space-y-4">
          <h3 className="text-xl font-bold text-surface-900 mb-4 flex items-center gap-2">
            <MessageSquare size={22} className="text-accent-500" /> My Reports
          </h3>

          {myReports.length === 0 ? (
            <Card className="text-center py-12 bg-white border-surface-200 shadow-sm">
              <MessageSquare className="mx-auto text-surface-300 mb-3" size={32} />
              <p className="text-surface-500 text-sm font-medium">You haven't submitted any reports yet.</p>
            </Card>
          ) : (
            <div className="space-y-4">
               {myReports.map(report => (
                 <div key={report.id} className="p-5 rounded-2xl bg-white border border-surface-200 shadow-sm hover:border-surface-300 transition-colors">
                   <div className="flex justify-between items-start mb-3">
                     <h5 className="font-bold text-surface-900 text-sm">{report.title}</h5>
                     <Badge variant={report.status === 'pending' ? 'warning' : 'success'} className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest">
                       {report.status}
                     </Badge>
                   </div>
                   <p className="text-xs text-surface-600 line-clamp-2 mb-3 leading-relaxed font-medium">{report.body}</p>
                   <p className="text-[10px] uppercase tracking-widest font-bold text-surface-400">{formatDateTime(report.createdAt)}</p>
                 </div>
               ))}
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={isReportModalOpen} onClose={() => setIsReportModalOpen(false)} title="Submit an Issue Report">
        <form onSubmit={handleReportSubmit} className="space-y-5 pt-2">
          <div className="bg-primary-50 border border-primary-100 text-primary-800 p-4 rounded-xl text-sm mb-6 leading-relaxed font-medium">
            Use this form to report issues requiring Administrator attention (e.g., timetable conflicts, missing resources, facility problems).
          </div>
          
          <Input
            label="Report Title"
            required
            value={reportData.title}
            onChange={(e) => setReportData({ ...reportData, title: e.target.value })}
            placeholder="Briefly state the issue"
            className="h-12"
          />
          <Textarea
            label="Details"
            required
            value={reportData.body}
            onChange={(e) => setReportData({ ...reportData, body: e.target.value })}
            placeholder="Explain the situation in detail..."
            rows={5}
            className="w-full bg-white border border-surface-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary-500/20"
          />
          <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-surface-100">
            <Button variant="secondary" type="button" onClick={() => setIsReportModalOpen(false)}>Cancel</Button>
            <Button type="submit"><Send size={16} /> Submit Status Report</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
