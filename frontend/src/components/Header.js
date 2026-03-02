import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Shield, LogOut, Globe, User } from 'lucide-react';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

export default function Header() {
  const { user, logout } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();

  return (
    <header className="h-16 border-b border-[#222222] bg-[#050505]/95 backdrop-blur-md sticky top-0 z-50">
      <div className="h-full max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#00FF94] flex items-center justify-center">
            <Shield className="w-6 h-6 text-black" />
          </div>
          <span className="text-xl font-bold tracking-tight">
            <span className="text-[#00FF94]">CYBER</span>
            <span className="text-white">TOOLS</span>
          </span>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-4">
          {/* Language Toggle */}
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleLanguage}
            className="text-gray-400 hover:text-[#00FF94] hover:bg-[#1A1A1A] rounded-none gap-2"
            data-testid="language-toggle"
          >
            <Globe className="w-4 h-4" />
            <span className="font-mono text-xs uppercase">
              {language === 'en' ? 'AR' : 'EN'}
            </span>
          </Button>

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
