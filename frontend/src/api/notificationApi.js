import axiosClient from './axiosClient';

const notificationApi = {
  getMyNotifications: async () => {
    const res = await axiosClient.get('/notifications');
    return res.data;
  },

  getUnreadCount: async () => {
    const res = await axiosClient.get('/notifications/unread-count');
    return res.data;
  },

  markAsRead: async (id) => {
    const res = await axiosClient.patch(`/notifications/${id}/read`);
    return res.data;
  },

  markAllAsRead: async () => {
    const res = await axiosClient.patch('/notifications/mark-all-read');
    return res.data;
  },

  sendNotice: async (payload) => {
    const res = await axiosClient.post('/notifications/send-notice', payload);
    return res.data;
  }
};

export { notificationApi };
export default notificationApi;
