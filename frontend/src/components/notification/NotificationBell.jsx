import React, { useState, useEffect, useRef } from 'react';
import notificationApi from '../../api/notificationApi';
import {
  Bell,
  Check,
  CheckCheck,
  AlertTriangle,
  Calendar,
  Info,
  Clock,
  ExternalLink,
  Loader2
} from 'lucide-react';

export default function NotificationBell({ onNavigateToStudent = null }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 25000); // 25s auto-poll
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const [listRes, countRes] = await Promise.allSettled([
        notificationApi.getMyNotifications(),
        notificationApi.getUnreadCount()
      ]);

      if (listRes.status === 'fulfilled') {
        setNotifications(listRes.value || []);
      }
      if (countRes.status === 'fulfilled') {
        setUnreadCount(countRes.value?.unreadCount || 0);
      }
    } catch (e) {
      console.warn('Could not load notifications:', e);
    }
  };

  const handleToggle = () => {
    if (!isOpen) {
      fetchNotifications();
    }
    setIsOpen(!isOpen);
  };

  const handleMarkAsRead = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      await notificationApi.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Mark as read failed:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Mark all as read failed:', err);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'HIGH_RISK_ALERT':
        return <AlertTriangle className="w-4 h-4 text-[#B84A4A]" />;
      case 'COUNSELING_REMINDER':
      case 'INTERVENTION_UPDATE':
        return <Calendar className="w-4 h-4 text-[#D97757]" />;
      case 'ATTENDANCE_WARNING':
        return <Clock className="w-4 h-4 text-[#C58A2A]" />;
      default:
        return <Info className="w-4 h-4 text-[#174A3A]" />;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button with high-contrast institutional styling */}
      <button
        onClick={handleToggle}
        aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : "Notifications"}
        aria-expanded={isOpen}
        aria-haspopup="true"
        title={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : "Notifications"}
        className={`group relative p-2 rounded-lg border transition-all cursor-pointer shadow-2xs hover:shadow-xs focus:outline-none focus:ring-2 focus:ring-[#174A3A]/30 dark:focus:ring-[#74D5A4]/30 active:scale-95 ${
          isOpen
            ? 'bg-[#EAE5D9] dark:bg-[#2C3330] border-[#174A3A] dark:border-[#74D5A4] text-[#174A3A] dark:text-[#74D5A4] ring-2 ring-[#174A3A]/20 dark:ring-[#74D5A4]/30'
            : 'border-[#D2CCC0] dark:border-[#38423E] bg-[#FAF9F5] dark:bg-[#232926] text-[#174A3A] dark:text-[#74D5A4] hover:bg-[#EFECE2] dark:hover:bg-[#2C3330] hover:text-[#10352A] dark:hover:text-[#A3E5C2] hover:border-[#174A3A]/60 dark:hover:border-[#74D5A4]/60'
        }`}
      >
        <Bell className="w-4 h-4 stroke-[2.25] transition-transform group-hover:scale-105" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] rounded-full bg-[#B84A4A] text-white text-[10px] font-extrabold flex items-center justify-center px-1 shadow-xs ring-2 ring-white dark:ring-[#1C201E]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute -right-2 sm:right-0 mt-2 w-[calc(100vw-1.5rem)] max-w-xs sm:max-w-sm sm:w-96 bg-white dark:bg-[#1C201E] rounded-2xl shadow-xl border border-[#E5E1D8] dark:border-[#2C3330] overflow-hidden z-50 animate-fadeIn">
          {/* Header */}
          <div className="p-4 bg-[#FAF9F5] dark:bg-[#232926] border-b border-[#E5E1D8] dark:border-[#2C3330] flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-sm text-[#252525] dark:text-white">Notifications</span>
              {unreadCount > 0 && (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#FAF0F0] dark:bg-[#3D1E1E] text-[#B84A4A] dark:text-[#FFA3A3] font-bold border border-[#F0D5D5] dark:border-[#6B2F2F]">
                  {unreadCount} unread
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="text-[11px] font-bold text-[#D97757] dark:text-[#FFA382] hover:text-[#C86646] dark:hover:text-[#FFB59C] flex items-center space-x-1 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5 stroke-[2]" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-96 overflow-y-auto divide-y divide-[#E5E1D8] dark:divide-[#2C3330]">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-[#73716B] dark:text-[#9DA39F] text-xs flex flex-col items-center justify-center space-y-2">
                <Bell className="w-8 h-8 text-[#73716B]/40 dark:text-[#9DA39F]/40 stroke-[1.8]" />
                <span>No notifications yet</span>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => !n.isRead && handleMarkAsRead(n.id)}
                  className={`p-4 transition-colors cursor-pointer hover:bg-[#F2EFE8] dark:hover:bg-[#2A312D] flex items-start space-x-3 ${
                    !n.isRead ? 'bg-[#FAF9F5] dark:bg-[#232926]/90' : 'bg-white dark:bg-[#1C201E]'
                  }`}
                >
                  <div className="mt-0.5 shrink-0 p-1.5 rounded-lg bg-white dark:bg-[#1C201E] border border-[#E5E1D8] dark:border-[#2C3330]">
                    {getNotificationIcon(n.notificationType)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className={`text-xs truncate ${!n.isRead ? 'font-bold text-[#252525] dark:text-white' : 'font-medium text-[#73716B] dark:text-[#9DA39F]'}`}>
                        {n.title}
                      </p>
                      {!n.isRead && (
                        <span className="w-2 h-2 rounded-full bg-[#D97757] shrink-0 ml-2 shadow-[0_0_6px_rgba(217,119,87,0.8)]" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#73716B] dark:text-[#9DA39F] mt-1 line-clamp-2 leading-relaxed">
                      {n.message}
                    </p>
                    <div className="flex items-center justify-between mt-2 text-[10px] text-[#73716B] dark:text-[#8C938E]">
                      <span>{n.createdAt ? new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' }) : ''}</span>
                      {!n.isRead && (
                        <button
                          onClick={(e) => handleMarkAsRead(n.id, e)}
                          className="text-[#174A3A] dark:text-[#74D5A4] hover:underline font-bold cursor-pointer"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
