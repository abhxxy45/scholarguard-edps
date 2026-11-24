import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Shield,
  LayoutDashboard,
  Users,
  UserPlus,
  Calendar,
  CheckSquare,
  Sparkles,
  UserCheck,
  Building2,
  FileText,
  History,
  Settings,
  LogOut,
  Send,
  Bell,
  BookOpen,
  ChevronRight,
  X
} from 'lucide-react';

export default function Sidebar({
  role = 'ADMIN',
  activeTab = 'dashboard',
  onTabChange,
  isOpen = true,
  onClose
}) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  // Close drawer on Escape key press on mobile
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleLogoutClick = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  // Exact navigation structure per user specification - clean unnumbered menu items
  const getNavSections = () => {
    if (role === 'ADMIN') {
      return [
        {
          title: 'GOVERNANCE & ANALYTICS',
          items: [
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'students', label: 'Student Directory', icon: Users },
            { id: 'faculty', label: 'Faculty Directory', icon: UserCheck },
            { id: 'attendance', label: 'Student Attendance', icon: Calendar }
          ]
        },
        {
          title: 'ENROLLMENT & ACADEMICS',
          items: [
            { id: 'add-student', label: 'Add Student', icon: UserPlus },
            { id: 'add-faculty', label: 'Add Faculty', icon: UserPlus },
            { id: 'faculty-assignments', label: 'Faculty Assignments', icon: BookOpen },
            { id: 'add-department', label: 'Add Department', icon: Building2 }
          ]
        },
        {
          title: 'AUDIT & CONFIGURATION',
          items: [
            { id: 'reports', label: 'Reports & Export', icon: FileText },
            { id: 'audit', label: 'System Activity Log', icon: History },
            { id: 'settings', label: 'System Settings', icon: Settings },
            { id: 'logout', label: 'Logout', icon: LogOut, isAction: true }
          ]
        }
      ];
    } else if (role === 'FACULTY') {
      return [
        {
          title: 'ASSIGNED CLASS COHORT',
          items: [
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'students', label: 'Student Directory', icon: Users },
            { id: 'attendance', label: 'Student Attendance', icon: Calendar },
            { id: 'performance', label: 'Student Performance', icon: CheckSquare },
            { id: 'course-notes', label: 'Course Notes', icon: FileText },
            { id: 'syllabus', label: 'Course Syllabus', icon: BookOpen }
          ]
        },
        {
          title: 'COMMUNICATION & ACTION',
          items: [
            { id: 'send-notice', label: 'Send Notice', icon: Send },
            { id: 'notifications', label: 'Notifications', icon: Bell },
            { id: 'reports', label: 'Reports & Export', icon: FileText },
            { id: 'logout', label: 'Logout', icon: LogOut, isAction: true }
          ]
        }
      ];
    } else {
      // STUDENT
      return [
        {
          title: 'MY ACADEMIC RECORD',
          items: [
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'attendance', label: 'Student Attendance', icon: Calendar },
            { id: 'academic', label: 'Academic Performance', icon: CheckSquare },
            { id: 'course-notes', label: 'Course Notes', icon: FileText },
            { id: 'syllabus', label: 'Course Syllabus', icon: BookOpen },
            { id: 'recommendations', label: 'Recommendations', icon: Sparkles },
            { id: 'profile', label: 'Student Profile', icon: UserCheck },
            { id: 'logout', label: 'Logout', icon: LogOut, isAction: true }
          ]
        }
      ];
    }
  };

  const sections = getNavSections();

  return (
    <>
      {/* Mobile / Responsive Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-[#252525]/50 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Sidebar / Mobile Drawer Container */}
      <aside
        aria-label={`${role} Navigation Drawer`}
        className={`fixed top-0 bottom-0 left-0 z-50 lg:z-30 w-72 max-w-[85vw] bg-white dark:bg-[#1C201E] border-r border-[#E5E1D8] dark:border-[#2C3330] shadow-xl lg:shadow-xs flex flex-col transition-all duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* EDPS Brand Header */}
        <div className="h-16 px-5 border-b border-[#E5E1D8] dark:border-[#2C3330] flex items-center justify-between bg-[#FAF9F5] dark:bg-[#232926]">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-[#174A3A] dark:bg-[#204E3E] flex items-center justify-center text-white shadow-xs shrink-0">
              <Shield className="w-5 h-5 text-[#F7F5EF] stroke-[2.2]" />
            </div>
            <span className="font-bold text-base tracking-tight text-[#252525] dark:text-white">
              EDPS
            </span>
          </div>

          {/* Close button on mobile with touch target >= 44x44px */}
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl text-[#5C5A55] hover:text-[#252525] dark:text-[#9DA39F] dark:hover:text-white bg-[#EFECE2] dark:bg-[#2C3330] hover:bg-[#E5E1D8] dark:hover:bg-[#38423E] transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#174A3A]/40"
              title="Close navigation drawer"
              aria-label="Close navigation drawer"
            >
              <X className="w-5 h-5 stroke-[2]" />
            </button>
          )}
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {sections.map((section, sIdx) => (
            <div key={sIdx} className="space-y-1">
              <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#73716B] dark:text-[#9DA39F]">
                {section.title}
              </div>
              <div className="space-y-0.5 pt-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  
                  if (item.isAction) {
                    return (
                      <button
                        key={item.id}
                        onClick={handleLogoutClick}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-[#B84A4A] dark:text-[#FFA3A3] hover:bg-[#FAF0F0] dark:hover:bg-[#3D1E1E] transition-all group cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#B84A4A]/30"
                      >
                        <div className="flex items-center space-x-2.5">
                          <Icon className="w-4 h-4 text-[#B84A4A] dark:text-[#FFA3A3] stroke-[2]" />
                          <span>{item.label}</span>
                        </div>
                      </button>
                    );
                  }

                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onTabChange(item.id);
                        if (onClose && window.innerWidth < 1024) {
                          onClose();
                        }
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all duration-180 group cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#174A3A]/30 dark:focus:ring-[#74D5A4]/30 ${
                        isActive
                          ? 'bg-[#174A3A] dark:bg-[#205240] text-white shadow-xs font-semibold translate-x-0.5'
                          : 'text-[#484641] dark:text-[#C5C2BA] hover:bg-[#FAF9F5] dark:hover:bg-[#232926] hover:text-[#174A3A] dark:hover:text-[#74D5A4]'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5">
                        <Icon
                          className={`w-4 h-4 transition-all duration-180 stroke-[2] ${
                            isActive
                              ? 'text-white'
                              : 'text-[#5C5A55] dark:text-[#9DA39F] group-hover:text-[#174A3A] dark:group-hover:text-[#74D5A4] group-hover:scale-105'
                          }`}
                        />
                        <span className="transition-colors">{item.label}</span>
                      </div>
                      {isActive ? (
                        <div className="w-1.5 h-1.5 rounded-full bg-[#D97757] shadow-[0_0_6px_rgba(217,119,87,0.8)]" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 stroke-[2] text-transparent group-hover:text-[#174A3A]/60 dark:group-hover:text-[#74D5A4]/60 transition-colors" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </aside>
    </>
  );
}
