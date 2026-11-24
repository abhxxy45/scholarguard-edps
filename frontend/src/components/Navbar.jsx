import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Menu,
  LogOut,
  Shield,
  ChevronRight,
  Sun,
  Moon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './notification/NotificationBell';

export default function Navbar({
  backendConnected = true,
  onToggleSidebar,
  breadcrumb = 'Dashboard',
  category = 'Portal',
  showBreadcrumb = true,
  showStatus = true
}) {
  const { user, logout, isAuthenticated, theme, toggleTheme } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const getRoleBadgeStyle = (role) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-[#EBF2EE] dark:bg-[#1A3329] text-[#174A3A] dark:text-[#74D5A4] border-[#C2D9CD] dark:border-[#2C5242]';
      case 'FACULTY':
        return 'bg-[#FDF6F3] dark:bg-[#3D231B] text-[#D97757] dark:text-[#FFA382] border-[#F2D5C9] dark:border-[#6B3B2F]';
      case 'STUDENT':
        return 'bg-[#F0F5F2] dark:bg-[#204033] text-[#3F7D5A] dark:text-[#74D5A4] border-[#C2D9CD] dark:border-[#33604C]';
      default:
        return 'bg-[#FAF9F5] dark:bg-[#232926] text-[#52504B] dark:text-[#9DA39F] border-[#E5E1D8] dark:border-[#2C3330]';
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#1C201E]/95 backdrop-blur-md border-b border-[#E5E1D8] dark:border-[#2C3330] shadow-xs transition-colors duration-200">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-4">
        {/* Left: Sidebar Toggle + Breadcrumb */}
        <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
          {onToggleSidebar && (
            <button
              type="button"
              onClick={onToggleSidebar}
              className="p-2 rounded-lg border border-[#D2CCC0] dark:border-[#38423E] bg-[#FAF9F5] dark:bg-[#232926] text-[#252525] dark:text-[#E8EAE9] hover:bg-[#EFECE2] dark:hover:bg-[#2C3330] hover:text-[#174A3A] dark:hover:text-[#74D5A4] transition-all cursor-pointer shrink-0 shadow-2xs hover:shadow-xs focus:outline-none focus:ring-2 focus:ring-[#174A3A]/30"
              title="Toggle Navigation Menu"
              aria-label="Toggle Navigation Menu"
            >
              <Menu className="w-5 h-5 stroke-[2] transition-transform duration-150" />
            </button>
          )}

          {showBreadcrumb ? (
            <div className="flex items-center space-x-1.5 sm:space-x-2 text-xs font-medium min-w-0 truncate">
              <Link
                to={isAuthenticated ? (user?.role === 'ADMIN' ? '/admin' : user?.role === 'FACULTY' ? '/faculty' : '/student') : '/login'}
                className="text-[#73716B] dark:text-[#9DA39F] font-bold hidden sm:inline shrink-0 hover:text-[#174A3A] dark:hover:text-[#74D5A4] transition-colors no-underline"
              >
                EDPS
              </Link>
              <ChevronRight className="w-3.5 h-3.5 stroke-[2] text-[#A0988A] dark:text-[#5C6661] hidden sm:inline shrink-0" />
              <span className="text-[#73716B] dark:text-[#9DA39F] font-semibold truncate hidden md:inline">{category}</span>
              <ChevronRight className="w-3.5 h-3.5 stroke-[2] text-[#A0988A] dark:text-[#5C6661] hidden md:inline shrink-0" />
              <span className="text-[#252525] dark:text-white font-bold truncate">{breadcrumb}</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#174A3A] dark:bg-[#204E3E] flex items-center justify-center text-white shadow-xs shrink-0">
                <Shield className="w-4 h-4 text-[#F7F5EF] stroke-[2.2]" />
              </div>
              <span className="font-bold text-base tracking-tight text-[#252525] dark:text-white">EDPS</span>
            </div>
          )}
        </div>

        {/* Right: Status, Theme Toggle, Notifications, User Info, Logout */}
        <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
          {/* Live System Health Badge */}
          {showStatus && (
            <div className="hidden lg:flex items-center space-x-2 text-xs font-medium px-3 py-1.5 rounded-full border border-[#D2CCC0] dark:border-[#38423E] bg-[#FAF9F5] dark:bg-[#232926] text-[#52504B] dark:text-[#9DA39F] shrink-0">
              <span
                className={`w-2 h-2 rounded-full transition-all ${
                  backendConnected ? 'bg-[#3F7D5A] shadow-[0_0_8px_rgba(63,125,90,0.5)] animate-pulse' : 'bg-[#C58A2A] animate-pulse'
                }`}
              />
              <span className="text-[11px] font-semibold text-[#52504B] dark:text-[#9DA39F]">
                {backendConnected ? 'API Online' : 'Connecting...'}
              </span>
            </div>
          )}

          {/* Theme Toggle (Light / Dark) */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-[#D2CCC0] dark:border-[#38423E] bg-[#FAF9F5] dark:bg-[#232926] text-[#252525] dark:text-[#E8EAE9] hover:text-[#174A3A] dark:hover:text-[#74D5A4] hover:bg-[#EFECE2] dark:hover:bg-[#2C3330] hover:border-[#174A3A]/50 dark:hover:border-[#74D5A4]/50 transition-all cursor-pointer shadow-2xs hover:shadow-xs focus:outline-none focus:ring-2 focus:ring-[#174A3A]/30 dark:focus:ring-[#74D5A4]/30"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Theme`}
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#F2BE63] stroke-[2.2]" />
            ) : (
              <Moon className="w-4 h-4 text-[#174A3A] stroke-[2.2]" />
            )}
          </button>

          {/* Notification Bell */}
          <NotificationBell />

          {/* User Avatar & Role */}
          {isAuthenticated && user ? (
            <div className="flex items-center space-x-2 sm:space-x-3 pl-1 sm:pl-2 border-l border-[#D2CCC0] dark:border-[#38423E] shrink-0">
              <div className="flex items-center space-x-2 shrink-0 group cursor-default">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#174A3A] dark:bg-[#2D725B] text-white flex items-center justify-center font-bold text-xs shadow-xs shrink-0">
                  {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="hidden xl:block text-left min-w-0">
                  <div className="text-xs font-bold text-[#252525] dark:text-white leading-tight truncate max-w-[130px]">
                    {user.fullName || user.username}
                  </div>
                  <div className="flex items-center space-x-1 mt-0.5">
                    <span
                      className={`text-[10px] font-semibold px-1.5 py-0.2 rounded border ${getRoleBadgeStyle(
                        user.role
                      )}`}
                    >
                      {user.role}
                    </span>
                  </div>
                </div>
              </div>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="inline-flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-[#D2CCC0] dark:border-[#38423E] bg-[#FAF9F5] dark:bg-[#232926] text-xs font-semibold text-[#52504B] dark:text-[#B8B4AA] hover:bg-[#FAF0F0] dark:hover:bg-[#3D1E1E] hover:text-[#B84A4A] dark:hover:text-[#FFA3A3] hover:border-[#EABBBB] dark:hover:border-[#6B2F2F] transition-all shadow-2xs hover:shadow-xs shrink-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#B84A4A]/30"
                title="Sign out of EDPS"
                aria-label="Sign out of EDPS"
              >
                <LogOut className="w-3.5 h-3.5 stroke-[2.2]" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link
                to="/login/student"
                className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-[#2F6B57] text-white text-xs font-semibold hover:bg-[#235343] transition-all no-underline"
              >
                <span>Student</span>
              </Link>
              <Link
                to="/login/faculty"
                className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-[#D97757] text-white text-xs font-semibold hover:bg-[#C46040] transition-all no-underline"
              >
                <span>Faculty</span>
              </Link>
              <Link
                to="/login/admin"
                className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-[#174A3A] text-white text-xs font-semibold hover:bg-[#1E5846] transition-all no-underline"
              >
                <span>Admin</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

