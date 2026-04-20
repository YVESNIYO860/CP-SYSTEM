import { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Card } from '../../components/ui/Card';
import { Button, Input, Textarea, Select, Badge } from '../../components/ui/FormElements';
import { Bell, Send, Trash2, AlertTriangle, Info, Megaphone } from 'lucide-react';
import { cn, formatDate } from '../../lib/utils';

export default function ManageNotifications() {
  const { getNotifications, addNotification, deleteNotification } = useData();
  const notifications = getNotifications();

  const [formData, setFormData] = useState({
    title: '',
    message: '',
    type: 'info'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.message) return;
    
    addNotification(formData);
    setFormData({ title: '', message: '', type: 'info' });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-50 tracking-tight">System Notifications</h1>
        <p className="text-surface-400 mt-1">Send emergency alerts and system updates to all Class Representatives.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Create Notification */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24 border-primary-500/20">
            <h2 className="text-lg font-bold text-surface-50 mb-6 flex items-center gap-2">
              <div className="p-2 bg-primary-600/20 rounded-lg">
                <Send size={18} className="text-primary-400" />
              </div>
              Push Alert
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <Select 
                label="Alert Level"
                value={formData.type}
                onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
              >
                <option value="info">Information (Blue)</option>
                <option value="warning">Warning (Yellow)</option>
                <option value="error">Emergency (Red)</option>
              </Select>

              <Input 
                label="Title"
                placeholder="Short descriptive title..."
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                required
              />

              <Textarea 
                label="Message Body"
                placeholder="What do the CPs need to know?"
                value={formData.message}
                onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                required
              />

              <Button type="submit" className="w-full justify-center gap-2 shadow-xl shadow-primary-900/40">
                <Bell size={18} /> Broadcast Now
              </Button>
            </form>
          </Card>
        </div>

        {/* Notification History */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between mb-2 px-2">
            <h2 className="text-lg font-bold text-surface-50 tracking-tight uppercase text-[10px] tracking-widest text-surface-500">History Log</h2>
            <span className="text-xs text-surface-400">{notifications.length} Sent</span>
          </div>

          {notifications.length === 0 ? (
            <Card className="flex flex-col items-center justify-center py-20 text-center">
              <div className="h-16 w-16 bg-surface-800 rounded-3xl flex items-center justify-center mb-4 border border-surface-700">
                <Bell size={32} className="text-surface-600" />
              </div>
              <h3 className="text-surface-50 font-bold">No active notifications</h3>
              <p className="text-surface-500 text-sm max-w-xs mt-1">Your sent history will appear here. CPs can see these in their top bar.</p>
            </Card>
          ) : (
            notifications.map((notif) => (
              <Card key={notif.id} className="group hover:border-surface-600 transition-colors">
                <div className="flex gap-4">
                  <div className={cn(
                    "h-12 w-12 rounded-2xl shrink-0 flex items-center justify-center border",
                    notif.type === 'error' ? "bg-danger-500/10 text-danger-400 border-danger-500/20" : 
                    notif.type === 'warning' ? "bg-warning-500/10 text-warning-400 border-warning-500/20" : 
                    "bg-primary-500/10 text-primary-400 border-primary-500/20"
                  )}>
                    {notif.type === 'error' ? <AlertTriangle size={24} /> : 
                     notif.type === 'warning' ? <AlertTriangle size={24} /> : 
                     <Info size={24} />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-lg font-bold text-surface-50">{notif.title}</h3>
                          <Badge variant={notif.type === 'error' ? 'danger' : notif.type === 'warning' ? 'warning' : 'primary'}>
                            {notif.type.toUpperCase()}
                          </Badge>
                        </div>
                        <p className="text-surface-400 text-sm leading-relaxed">{notif.message}</p>
                      </div>
                      <button 
                        onClick={() => deleteNotification(notif.id)}
                        className="p-2 text-surface-600 hover:text-danger-400 hover:bg-danger-500/10 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                    <div className="mt-4 pt-4 border-t border-surface-800 flex items-center justify-between">
                      <div className="flex items-center gap-4 text-xs text-surface-500">
                        <span className="flex items-center gap-1.5"><Bell size={14} /> Sent to All CPs</span>
                        <span>•</span>
                        <span>{formatDate(notif.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
