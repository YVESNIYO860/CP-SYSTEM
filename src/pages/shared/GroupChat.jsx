import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { Card } from '../../components/ui/Card';
import { Avatar, Button } from '../../components/ui/FormElements';
import { Send, Trash2, ShieldCheck, MoreVertical, Search, Phone, Video, MessageSquare, Users } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function GroupChat() {
  const { user } = useAuth();
  const { getMessages, sendMessage, deleteMessage, getUsers, clearChat } = useData();
  const [inputText, setInputText] = useState('');
  const messages = getMessages();
  const users = getUsers();
  const scrollRef = useRef(null);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  // Mark as read on entry and update
  useEffect(() => {
    if (messages.length > 0) {
      const lastId = messages[messages.length - 1].id;
      localStorage.setItem(`ur_cp_last_seen_${user?.id}`, lastId);
    }
    scrollToBottom();
  }, [messages, user?.id]);



  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    
    sendMessage(inputText.trim(), user.id, user.role === 'ADMIN');
    setInputText('');
  };

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear all messages? This cannot be undone.')) {
      clearChat();
    }
  };

  // Group messages by date
  const groupedMessages = messages.reduce((acc, msg) => {
    const date = new Date(msg.createdAt).toDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(msg);
    return acc;
  }, {});

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col gap-4 animate-fade-in">
      
      {/* Chat Header */}
      <Card className="p-4 flex items-center justify-between border-b-none rounded-b-none shrink-0 border-primary-500/20 bg-surface-900/80 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center border-2 border-surface-700 shadow-lg">
              <Users className="text-surface-50" size={24} />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 bg-green-500 border-2 border-surface-900 rounded-full shadow-sm"></div>
          </div>
          <div>
            <h2 className="text-lg font-bold text-surface-50 tracking-tight">UR CP Community</h2>
            <p className="text-xs text-green-400 font-medium flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              Official Group Chat • {users.length} members
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {user.role === 'ADMIN' && (
            <button 
              onClick={handleClear}
              className="p-2 text-surface-400 hover:text-danger-400 hover:bg-danger-500/10 rounded-lg transition-all"
              title="Clear Chat History"
            >
              <Trash2 size={20} />
            </button>
          )}
          <button className="p-2 text-surface-400 hover:text-surface-50 hover:bg-surface-700/50 rounded-lg transition-all">
            <Search size={20} />
          </button>
          <button className="p-2 text-surface-400 hover:text-surface-50 hover:bg-surface-700/50 rounded-lg transition-all">
            <MoreVertical size={20} />
          </button>
        </div>
      </Card>

      {/* Message Stream */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 space-y-8 scroll-smooth py-4 bg-surface-900/40 relative rounded-2xl border border-surface-700/30 custom-scrollbar overflow-x-hidden"
      >
        {/* WhatsApp-style pattern overlay */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://transparenttextures.com/patterns/doodles.png')] mix-blend-overlay"></div>
        
        <div className="relative z-10 space-y-8">
        {Object.keys(groupedMessages).length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <div className="h-20 w-20 rounded-3xl bg-surface-800 flex items-center justify-center mb-4 border border-surface-700 shadow-inner">
              <MessageSquare size={40} className="text-surface-500" />
            </div>
            <h3 className="text-lg font-semibold text-surface-50">No messages yet</h3>
            <p className="text-surface-400 text-sm max-w-xs mt-1">Start the conversation! Only Admins and Class Representatives can see this chat.</p>
          </div>
        ) : (
          Object.entries(groupedMessages).map(([date, dateMessages]) => (
            <div key={date} className="space-y-4">
              <div className="flex justify-center">
                <span className="bg-surface-800/80 backdrop-blur-sm text-surface-400 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border border-surface-700/50 shadow-sm">
                  {date === new Date().toDateString() ? 'Today' : date}
                </span>
              </div>
              
              <div className="space-y-4">
                {dateMessages.map((msg) => {
                  const isMe = msg.senderId === user.id;
                  const sender = users.find(u => u.id === msg.senderId);
                  
                  return (
                    <div 
                      key={msg.id} 
                      className={cn(
                        "flex flex-col max-w-[85%]",
                        isMe ? "ml-auto items-end" : "items-start"
                      )}
                    >
                      {!isMe && (
                        <div className="flex items-center gap-2 mb-1.5 ml-1">
                          <span className={cn(
                            "text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-tighter",
                            sender?.role === 'ADMIN' ? "bg-primary-900/50 text-primary-300 border border-primary-500/20" : "bg-surface-700 text-surface-300"
                          )}>
                            {sender?.role === 'ADMIN' ? 'Admin' : 'CP'}
                          </span>
                          <span className="text-xs font-semibold text-surface-300">{sender?.name || 'Unknown User'}</span>
                        </div>
                      )}
                      
                      <div className="flex items-end gap-2 group">
                        {isMe && user.role === 'ADMIN' && (
                          <button 
                            onClick={() => deleteMessage(msg.id)}
                            className="opacity-0 group-hover:opacity-100 p-1.5 text-surface-500 hover:text-danger-400 transition-all rounded-lg"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}

                        <div className={cn(
                          "relative p-3.5 rounded-2xl shadow-lg transition-all hover:shadow-xl",
                          isMe 
                            ? "bg-primary-600 text-surface-50 rounded-tr-none" 
                            : "bg-surface-800 border border-surface-700/50 text-surface-100 rounded-tl-none",
                          msg.isOfficial && !isMe && "border-l-4 border-l-primary-500"
                        )}>
                          {/* Chat bubble tail */}
                          <div className={cn(
                            "absolute top-0 w-2 h-2",
                            isMe ? "-right-2 bg-primary-600 [clip-path:polygon(0_0,0_100%,100%_0)]" : "-left-2 bg-surface-800 [clip-path:polygon(100%_0,100%_100%,0_0)]"
                          )}></div>

                          {msg.isOfficial && (
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-primary-300 mb-1 uppercase tracking-wider">
                              <ShieldCheck size={12} /> Official Announcement
                            </div>
                          )}
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                          <div className={cn(
                            "text-[9px] mt-1.5 font-medium opacity-60 flex items-center gap-1",
                            isMe ? "justify-end" : "justify-start"
                          )}>
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>

                        {!isMe && user.role === 'ADMIN' && (
                          <button 
                            onClick={() => deleteMessage(msg.id)}
                            className="opacity-0 group-hover:opacity-100 p-1.5 text-surface-500 hover:text-danger-400 transition-all rounded-lg"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
        </div>
      </div>

      {/* Input Bar */}
      <Card className="p-3 shrink-0 rounded-t-none border-t border-surface-700/50 bg-surface-900/50 backdrop-blur-md">
        <form onSubmit={handleSend} className="flex items-center gap-3">
          <input 
            type="text" 
            placeholder="Type your message..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 bg-surface-800/80 border border-surface-700/50 rounded-xl px-4 py-3 text-sm text-surface-50 focus:border-primary-500 outline-none transition-all placeholder:text-surface-500"
          />
          <Button 
            type="submit" 
            disabled={!inputText.trim()}
            className="h-11 w-11 !p-0 flex items-center justify-center shrink-0 rounded-xl"
            variant="primary"
          >
            <Send size={18} />
          </Button>
        </form>
      </Card>

    </div>
  );
}
