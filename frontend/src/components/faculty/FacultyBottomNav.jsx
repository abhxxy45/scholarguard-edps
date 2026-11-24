import React from 'react';
import {
  LayoutDashboard,
  CalendarCheck,
  Award,
  BookOpen,
  Bell,
  HeartHandshake
} from 'lucide-react';

export default function FacultyBottomNav({ activeTab, onTabChange, unreadCount = 0 }) {
  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      mobileLabel: 'Dashboard',
      icon: LayoutDashboard,
      ariaLabel: 'Faculty Dashboard'
    },
    {
      id: 'attendance',
      label: 'Attendance',
      mobileLabel: 'Attendance',
      icon: CalendarCheck,
      ariaLabel: 'Classroom Attendance Management'
    },
    {
      id: 'performance',
      label: 'Academic Performance',
      mobileLabel: 'Academics',
      icon: Award,
      ariaLabel: 'Academic Performance & Marks'
    },
    {
      id: 'materials',
      label: 'Course Materials',
      mobileLabel: 'Materials',
      icon: BookOpen,
      ariaLabel: 'Course Materials (Notes & Syllabus)'
    },
    {
      id: 'communication',
      label: 'Communication',
      mobileLabel: 'Messages',
      icon: Bell,
      ariaLabel: 'Communication (Send Notice & Notifications)',
      badge: unreadCount > 0 ? unreadCount : null
    },
    {
      id: 'risk',
      label: 'Risk & Intervention',
      mobileLabel: 'Risk',
      icon: HeartHandshake,
      ariaLabel: 'Student Risk & Intervention Center'
    }
  ];

  return (
    <nav
      aria-label="Faculty primary navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#1C201E]/95 backdrop-blur-md border-t border-[#E5E1D8] dark:border-[#2C3330] shadow-[0_-2px_12px_rgba(0,0,0,0.04)] px-1 sm:px-3 pt-1.5 pb-[calc(env(safe-area-inset-bottom,0px)+0.5rem)] transition-colors duration-200"
    >
      <div className="max-w-md sm:max-w-xl mx-auto flex items-center justify-between gap-0.5 sm:gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              id={`faculty-nav-${item.id}`}
              onClick={() => onTabChange(item.id)}
              aria-label={item.ariaLabel}
              aria-current={isActive ? 'page' : undefined}
              className={`flex-1 min-w-0 max-w-[72px] sm:max-w-none flex flex-col items-center justify-center py-1 px-1 sm:px-3 rounded-xl transition-all duration-150 cursor-pointer min-h-[48px] focus:outline-none focus:ring-2 focus:ring-[#174A3A]/30 dark:focus:ring-[#74D5A4]/30 ${
                isActive
                  ? 'text-[#174A3A] dark:text-[#74D5A4] font-bold'
                  : 'text-[#73716B] dark:text-[#9DA39F] hover:text-[#252525] dark:hover:text-[#EBE8E1] font-medium'
              }`}
            >
              {/* Icon Container with subtle active pill background & notification badge */}
              <div
                className={`w-8 h-7 sm:w-9 sm:h-8 rounded-lg flex items-center justify-center relative transition-all ${
                  isActive
                    ? 'bg-[#EBF2EE] dark:bg-[#1A3329] text-[#174A3A] dark:text-[#74D5A4]'
                    : 'text-[#73716B] dark:text-[#9DA39F]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2] transition-transform ${
                    isActive ? 'scale-105' : 'hover:scale-105'
                  }`}
                />
                {item.badge && (
                  <span className="absolute -top-1 -right-1 px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-[#B84A4A] text-white shadow-xs">
                    {item.badge}
                  </span>
                )}
              </div>

              {/* Label: Full on tablet/desktop, compact readable on narrow phones */}
              <span className="text-[10px] sm:text-[11px] tracking-tight mt-0.5 leading-none truncate max-w-full text-center">
                <span className="inline sm:hidden">{item.mobileLabel}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </span>

              {/* Active Indicator Dot */}
              {isActive && (
                <div className="w-1.5 h-1.5 rounded-full bg-[#174A3A] dark:bg-[#74D5A4] mt-0.5 shadow-xs" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
