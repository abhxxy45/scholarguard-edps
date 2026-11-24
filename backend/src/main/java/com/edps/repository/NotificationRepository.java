package com.edps.repository;

import com.edps.entity.Notification;
import com.edps.entity.enums.NotificationType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByRecipientIdOrderByCreatedAtDesc(Long recipientId);

    List<Notification> findByRecipientIdAndIsReadOrderByCreatedAtDesc(Long recipientId, Boolean isRead);

    long countByRecipientIdAndIsReadFalse(Long recipientId);

    long countByRecipientId(Long recipientId);

    List<Notification> findByNotificationType(NotificationType notificationType);

    boolean existsByRecipientIdAndNotificationTypeAndReferenceIdAndCreatedAtAfter(
            Long recipientId, NotificationType notificationType, Long referenceId, LocalDateTime cutoff);
}
