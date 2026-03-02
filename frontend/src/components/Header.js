import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Shield, LogOut, Globe, User, Bell, Settings } from 'lucide-react';
import { Button } from './ui/button';
import { Link, useNavigate } from 'react-router-dom';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Header() {
  const { user, logout, token } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      fetchNotifications();
    }
  }, [token]);

  const fetchNotifications = async () => {
    try {
      const response = await axios.get(`${API}/notifications`);
      setNotifications(response.data);
      setUnreadCount(response.data.filter(n => !n.is_read).length);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  };

  const markAllRead = async () => {
    try {
      await axios.put(`${API}/notifications/read-all`);
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark notifications as read:', error);
    }
  };

  const getMessage = (notif) => language === 'ar' ? notif.message_ar : notif.message;
  const getTitle = (notif) => language === 'ar' ? notif.title_ar : notif.title;

  return (
    <header className="h-16 border-b border-[#222222] bg-[#050505]/95 backdrop-blur-md sticky top-0 z-50">
      <div className="h-full max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between">
        <Link to={user?.role === 'admin' ? '/admin' : '/dashboard'} className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#00FF94] flex items-center justify-center">
            <Shield className="w-6 h-6 text-black" />
          </div>
          <span className="text-xl font-bold tracking-tight">
            <span className="text-[#00FF94]">CYBER</span>
            <span className="text-white">TOOLS</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {/* Language Toggle */}
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleLanguage}
            className="text-gray-400 hover:text-[#00FF94] hover:bg-[#1A1A1A] rounded-none gap-2"
            data-testid="language-toggle"
          >
            <Globe className="w-4 h-4" />
            <span className="font-mono text-xs uppercase hidden sm:inline">
              {language === 'en' ? 'AR' : 'EN'}
            </span>
          </Button>

          {/* Notifications */}
          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-gray-400 hover:text-[#00FF94] hover:bg-[#1A1A1A] rounded-none relative"
                  data-testid="notifications-trigger"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#FF3B30] text-white text-[10px] flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent 
                align={language === 'ar' ? 'start' : 'end'}
                className="bg-[#0A0A0A] border-[#222222] rounded-none w-80 max-h-96 overflow-y-auto"
              >
                <div className="flex items-center justify-between p-3 border-b border-[#222222]">
                  <span className="text-sm font-mono text-[#00FF94]">{t('notifications')}</span>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      className="text-xs text-gray-400 hover:text-[#00FF94]"
                    >
                      {t('markAllRead')}
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-gray-500 text-sm">
                    {t('noNotifications')}
                  </div>
                ) : (
                  notifications.slice(0, 10).map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-3 border-b border-[#222222] hover:bg-[#1A1A1A] ${
                        !notif.is_read ? 'bg-[#00FF94]/5' : ''
                      }`}
                    >
                      <p className="text-sm text-white font-medium">{getTitle(notif)}</p>
                      <p className="text-xs text-gray-400 mt-1">{getMessage(notif)}</p>
                      <p className="text-[10px] text-gray-600 mt-1 font-mono">
                        {new Date(notif.created_at).toLocaleString()}
                      </p>
                    </div>
                  ))
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* User Menu */}
          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="text-gray-400 hover:text-white hover:bg-[#1A1A1A] rounded-none gap-2"
                  data-testid="user-menu-trigger"
                >
                  <User className="w-4 h-4" />
                  <span className="font-mono text-xs uppercase hidden sm:inline">
                    {user.username}
                  </span>
                  <span className={`px-2 py-0.5 text-[10px] font-mono uppercase ${
                    user.role === 'admin' 
                      ? 'bg-[#00FF94]/10 text-[#00FF94] border border-[#00FF94]/20' 
                      : 'bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/20'
                  }`}>
                    {user.role}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent 
                align={language === 'ar' ? 'start' : 'end'}
                className="bg-[#0A0A0A] border-[#222222] rounded-none"
              >
                <DropdownMenuItem
                  onClick={() => navigate('/profile')}
                  className="text-gray-400 hover:text-white hover:bg-[#1A1A1A] rounded-none cursor-pointer gap-2"
                >
                  <Settings className="w-4 h-4" />
                  {t('profile')}
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-[#222222]" />
                <DropdownMenuItem
                  onClick={logout}
                  className="text-gray-400 hover:text-[#FF3B30] hover:bg-[#1A1A1A] rounded-none cursor-pointer gap-2"
                  data-testid="logout-button"
                >
                  <LogOut className="w-4 h-4" />
                  {t('logout')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  );
}
