import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { ShieldCheck, UserCheck, Eye, EyeOff, CheckCircle2, Mail, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { TermsOfService, PrivacyPolicy } from '../components/auth/PolicyModals';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('CP');
  const [showPassword, setShowPassword] = useState(false);
  const [showToS, setShowToS] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [requestStatus, setRequestStatus] = useState(''); // '' | 'sending' | 'sent' | 'magic_sent'

  const { login, user, loading, requestMagicLink, MASTER_EMAIL } = useAuth();
  const { addNotification } = useData();
  const navigate = useNavigate();

  const [builderClicks, setBuilderClicks] = useState(0);

  if (loading) return null;
  if (user) {
    if (user.role === 'SYSTEM_BUILDER') return <Navigate to="/builder" replace />;
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/cp'} replace />;
  }

  const handleHiddenAccess = () => {
    const newClicks = builderClicks + 1;
    setBuilderClicks(newClicks);
    if (newClicks >= 5) {
      setActiveTab('SYSTEM_BUILDER');
      setEmail(MASTER_EMAIL);
      setError('');
      setBuilderClicks(0);
    }
  };

  const handleMagicLink = async () => {
    if (!email || email.toLowerCase() !== MASTER_EMAIL) {
      setError('Please enter the authorized master email address.');
      return;
    }
    setIsLoading(true);
    try {
      await requestMagicLink(email);
      setRequestStatus('magic_sent');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (activeTab === 'SYSTEM_BUILDER') {
       handleMagicLink();
       return;
    }

    setError('');
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 600));
      const loggedInUser = await login(email, password);
      navigate(loggedInUser.role === 'ADMIN' ? '/admin' : '/cp');
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-surface-50 font-sans selection:bg-primary-100 selection:text-primary-900">
      <div className="absolute inset-0 flex transition-opacity duration-1000">
        <div
          className="hidden md:block w-1/2 h-full bg-cover bg-center transition-transform duration-[20s] hover:scale-105"
          style={{ backgroundImage: "url('/classroom_bg.png')" }}
        />
        <div
          className="w-full md:w-1/2 h-full bg-cover bg-center transition-transform duration-[20s] hover:scale-105"
          style={{ backgroundImage: "url('/desk_bg.png')" }}
        />
        <div className="absolute inset-0 bg-surface-900/10 pointer-events-none" />
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center px-6 py-12 animate-iphone-slide">
        <div className="w-full max-w-[420px] glass-card overflow-hidden">
          {activeTab !== 'SYSTEM_BUILDER' && (
            <div className="flex bg-surface-50/50 p-1.5 rounded-t-[24px]">
              <button
                type="button"
                onClick={() => setActiveTab('CP')}
                className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-[10px] font-black uppercase tracking-[0.15em] rounded-2xl transition-all duration-500 ${
                  activeTab === 'CP' 
                  ? 'bg-white shadow-sm text-primary-600' 
                  : 'text-surface-500 hover:text-surface-900'
                }`}
              >
                <UserCheck size={16} />
                Class Rep
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('ADMIN')}
                className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-[10px] font-black uppercase tracking-[0.15em] rounded-2xl transition-all duration-500 ${
                  activeTab === 'ADMIN' 
                  ? 'bg-white shadow-sm text-accent-500' 
                  : 'text-surface-500 hover:text-surface-900'
                }`}
              >
                <ShieldCheck size={16} />
                Admin
              </button>
            </div>
          )}

          <div className="p-8 md:p-10 pt-12">
            <div className="flex flex-col items-center mb-10">
              <div className="flex items-center gap-4 mb-5">
                <img
                  src="/logo.png"
                  alt="UR Logo"
                  className="h-16 w-auto drop-shadow-xl"
                />
                <div className="text-left">
                   <p className="text-[10px] font-black uppercase tracking-[0.25em] text-surface-400">University of</p>
                   <p className="text-2xl font-black uppercase tracking-widest text-surface-900 -mt-1 font-sans">Rwanda</p>
                </div>
              </div>
              <div className={`badge ${activeTab === 'SYSTEM_BUILDER' ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-primary-50 text-primary-600 border-primary-100'}`}>
                {activeTab === 'SYSTEM_BUILDER' ? 'Master Registry Verification' : 'Secure Portal Access'}
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-surface-500 ml-1">Identity Information</label>
                <input
                  type="text"
                  required
                  placeholder={activeTab === 'CP' ? "Reg Number or Email" : "Administrator Email"}
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="input-field h-14"
                  autoComplete="username"
                  disabled={requestStatus === 'magic_sent'}
                />
              </div>

              {activeTab !== 'SYSTEM_BUILDER' && (
                <div className="space-y-2 relative">
                  <label className="text-[10px] font-black uppercase tracking-widest text-surface-500 ml-1">Secure Key</label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter access key"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="input-field pr-12 h-14"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-[38px] text-surface-400 hover:text-primary-600 transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              )}

              {error && (
                <div className="p-4 rounded-2xl bg-danger-50 border border-danger-100 text-danger-700 text-[11px] font-bold animate-shake flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-danger-500 animate-pulse" />
                  {error}
                </div>
              )}

              {requestStatus === 'magic_sent' && (
                <div className="p-6 rounded-3xl bg-primary-50 border border-primary-100 text-primary-700 text-[11px] font-bold animate-fade-in flex flex-col items-center text-center gap-4">
                  <div className="h-12 w-12 bg-primary-600 rounded-full flex items-center justify-center text-surface-50 shadow-lg">
                    <Mail size={20} />
                  </div>
                  <p>Verification Link Sent to <br/><span className="text-primary-900 font-black">{email}</span></p>
                  <p className="text-[9px] text-surface-400 font-medium">Please check your inbox to complete the master login sequence.</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || requestStatus === 'magic_sent'}
                className="btn-primary w-full h-14 shadow-lg active:scale-95 transition-transform"
              >
                {isLoading ? (
                  'Constructing Session...'
                ) : activeTab === 'SYSTEM_BUILDER' ? (
                  <span className="flex items-center justify-center gap-2">Request Magic Link <ArrowRight size={16}/></span>
                ) : (
                  'Authorize Access'
                )}
              </button>
            </form>

            {activeTab === 'SYSTEM_BUILDER' && (
               <button 
                 onClick={() => { setActiveTab('CP'); setRequestStatus(''); }} 
                 className="w-full mt-6 text-[10px] font-black text-surface-400 uppercase tracking-widest hover:text-primary-600 transition-colors"
               >
                 Cancel Master Verification
               </button>
            )}
          </div>

          <div className="px-8 py-5 bg-surface-50/50 border-t border-surface-100 flex items-center justify-between">
            <p className="text-[9px] font-bold text-surface-400 uppercase tracking-tighter">
              <span 
                className="cursor-pointer hover:text-primary-600 transition-colors p-2 -ml-2 select-none" 
                onClick={handleHiddenAccess}
              >@</span> 2026 CPs booking classe system
            </p>
            <div className="flex items-center gap-5">
              <span className="text-[9px] font-black text-primary-600 uppercase tracking-tighter hover:underline cursor-pointer" onClick={() => setShowToS(true)}>Terms</span>
              <span className="text-[9px] font-black text-primary-600 uppercase tracking-tighter hover:underline cursor-pointer" onClick={() => setShowPrivacy(true)}>Security</span>
            </div>
          </div>
        </div>
      </div>

      <TermsOfService isOpen={showToS} onClose={() => setShowToS(false)} />
      <PrivacyPolicy isOpen={showPrivacy} onClose={() => setShowPrivacy(false)} />
    </div>
  );
}
