package com.edps.service;

import com.edps.dto.notification.NotificationCountDTO;
import com.edps.dto.notification.NotificationDTO;
import com.edps.dto.notification.SendNoticeRequestDTO;
import com.edps.entity.enums.NotificationType;

import java.util.List;

public interface NotificationService {

    NotificationDTO createNotification(Long recipientId, Long senderId, NotificationType type,
                                      String title, String message, Long referenceId);

    void createHighRiskAlert(Long studentId, Long predictionId, Double probability);

    List<NotificationDTO> getUserNotifications(Long userId);

    NotificationCountDTO getUnreadCount(Long userId);

    NotificationDTO markAsRead(Long notificationId, Long userId);

    void markAllAsRead(Long userId);

    List<NotificationDTO> sendNotice(SendNoticeRequestDTO dto, Long senderUserId);
}
