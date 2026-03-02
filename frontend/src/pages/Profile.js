import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import Header from '../components/Header';
import { User, Lock, Loader2, ArrowLeft, Check } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { toast } from 'sonner';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Profile() {
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  
  const [profileData, setProfileData] = useState({
    username: user?.username || '',
    email: user?.email || ''
  });
  
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoadingProfile(true);
    try {
      await axios.put(`${API}/profile`, profileData);
      toast.success(t('profileUpdated'));
    } catch (error) {
      toast.error(error.response?.data?.detail || t('error'));
    } finally {
      setLoadingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    
    setLoadingPassword(true);
    try {
      await axios.post(`${API}/profile/change-password`, {
        current_password: passwordData.currentPassword,
        new_password: passwordData.newPassword
      });
      toast.success(t('passwordChanged'));
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error.response?.data?.detail || t('error'));
    } finally {
      setLoadingPassword(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505]">
      <div className="noise-overlay" />
      <Header />

      <main className="max-w-2xl mx-auto px-4 md:px-8 py-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="text-gray-400 hover:text-white hover:bg-[#1A1A1A] rounded-none mb-6 gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('back')}
        </Button>

        <h1 className="text-2xl font-bold text-white mb-8">{t('profile')}</h1>

        {/* Profile Update Form */}
        <div className="bg-[#0A0A0A] border border-[#222222] p-6 mb-6 cyber-card">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-[#222222]">
            <User className="w-5 h-5 text-[#00FF94]" />
            <span className="font-mono text-xs text-gray-400 uppercase tracking-widest">
              {t('profile')}
            </span>
          </div>

          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                {t('username')}
              </label>
              <Input
                value={profileData.username}
                onChange={(e) => setProfileData({ ...profileData, username: e.target.value })}
                className="cyber-input rounded-none"
                data-testid="profile-username"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                {t('email')}
              </label>
              <Input
                type="email"
                value={profileData.email}
                onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                className="cyber-input rounded-none"
                data-testid="profile-email"
              />
            </div>

            <Button
              type="submit"
              disabled={loadingProfile}
              className="cyber-btn-primary rounded-none h-10"
              data-testid="profile-submit"
            >
              {loadingProfile ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Check className="w-4 h-4 me-2" />
                  {t('save')}
                </>
              )}
            </Button>
          </form>
        </div>

        {/* Password Change Form */}
        <div className="bg-[#0A0A0A] border border-[#222222] p-6 cyber-card">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-[#222222]">
            <Lock className="w-5 h-5 text-[#00FF94]" />
            <span className="font-mono text-xs text-gray-400 uppercase tracking-widest">
              {t('changePassword')}
            </span>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                {t('currentPassword')}
              </label>
              <Input
                type="password"
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                className="cyber-input rounded-none"
                required
                data-testid="current-password"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                {t('newPassword')}
              </label>
              <Input
                type="password"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                className="cyber-input rounded-none"
                required
                data-testid="new-password"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                {t('confirmPassword')}
              </label>
              <Input
                type="password"
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                className="cyber-input rounded-none"
                required
                data-testid="confirm-password"
              />
            </div>

            <Button
              type="submit"
              disabled={loadingPassword}
              className="cyber-btn-primary rounded-none h-10"
              data-testid="password-submit"
            >
              {loadingPassword ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Lock className="w-4 h-4 me-2" />
                  {t('changePassword')}
                </>
              )}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
