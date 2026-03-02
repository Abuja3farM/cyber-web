import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Shield, Terminal, Loader2, Globe, AlertCircle, UserPlus } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { toast } from 'sonner';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const user = await login(username, password);
        if (user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
      } else {
        // Register
        const response = await axios.post(`${API}/auth/register`, {
          username,
          password,
          email
        });
        localStorage.setItem('token', response.data.token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
        toast.success(t('registerSuccess'));
        navigate('/dashboard');
        window.location.reload();
      }
    } catch (err) {
      setError(err.response?.data?.detail || t('invalidCredentials'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] cyber-grid relative overflow-hidden">
      <div className="noise-overlay" />
      <div className="scanline" />

      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(0, 255, 148, 0.08) 0%, transparent 70%)'
        }}
      />

      <div className="absolute top-4 right-4 z-20">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleLanguage}
          className="text-gray-400 hover:text-[#00FF94] hover:bg-[#1A1A1A] rounded-none gap-2"
          data-testid="login-language-toggle"
        >
          <Globe className="w-4 h-4" />
          <span className="font-mono text-xs uppercase">
            {language === 'en' ? 'العربية' : 'English'}
          </span>
        </Button>
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="flex flex-col items-center mb-12 fade-in">
            <div className="w-20 h-20 bg-[#00FF94] flex items-center justify-center mb-6 glow-green">
              <Shield className="w-10 h-10 text-black" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tighter mb-2">
              <span className="text-[#00FF94] glitch-text">CYBER</span>
              <span className="text-white">TOOLS</span>
            </h1>
            <p className="text-gray-500 font-mono text-sm uppercase tracking-widest">
              {t('loginSubtitle')}
            </p>
          </div>

          <div className="bg-[#0A0A0A] border border-[#222222] p-8 cyber-card fade-in stagger-1">
            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-[#222222]">
              {isLogin ? (
                <Terminal className="w-5 h-5 text-[#00FF94]" />
              ) : (
                <UserPlus className="w-5 h-5 text-[#00FF94]" />
              )}
              <span className="font-mono text-xs text-gray-400 uppercase tracking-widest">
                {isLogin ? t('welcomeBack') : t('createAccount')}
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="flex items-center gap-2 p-3 bg-[#FF3B30]/10 border border-[#FF3B30]/20 text-[#FF3B30]">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm font-mono">{error}</span>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                  {t('username')}
                </label>
                <Input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="cyber-input h-12 px-4 rounded-none w-full"
                  placeholder="username"
                  required
                  data-testid="username-input"
                />
              </div>

              {!isLogin && (
                <div className="space-y-2">
                  <label className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                    {t('email')}
                  </label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="cyber-input h-12 px-4 rounded-none w-full"
                    placeholder="email@example.com"
                    required
                    data-testid="email-input"
                  />
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                  {t('password')}
                </label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="cyber-input h-12 px-4 rounded-none w-full"
                  placeholder="********"
                  required
                  data-testid="password-input"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 cyber-btn-primary rounded-none text-sm"
                data-testid="login-submit-button"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Terminal className="w-4 h-4 me-2" />
                    {isLogin ? t('loginButton') : t('register')}
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 pt-4 border-t border-[#222222]">
              <button
                type="button"
                onClick={() => { setIsLogin(!isLogin); setError(''); }}
                className="text-sm font-mono text-[#00FF94] hover:underline w-full text-center"
                data-testid="toggle-auth-mode"
              >
                {isLogin ? t('dontHaveAccount') : t('alreadyHaveAccount')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
