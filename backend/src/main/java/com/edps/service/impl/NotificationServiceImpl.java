package com.edps.service.impl;

import com.edps.dto.notification.NotificationCountDTO;
import com.edps.dto.notification.NotificationDTO;
import com.edps.entity.Notification;
import com.edps.entity.Role;
import com.edps.entity.Student;
import com.edps.entity.User;
import com.edps.entity.enums.NotificationType;
import com.edps.entity.enums.RoleType;
import com.edps.exception.ResourceNotFoundException;
import com.edps.exception.UnauthorizedAccessException;
import com.edps.repository.NotificationRepository;
import com.edps.repository.RoleRepository;
import com.edps.repository.StudentRepository;
import com.edps.repository.UserRepository;
import com.edps.service.NotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class NotificationServiceImpl implements NotificationService {

    private static final Logger logger = LoggerFactory.getLogger(NotificationServiceImpl.class);

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private com.edps.repository.FacultyAssignmentRepository facultyAssignmentRepository;

    @Override
    public NotificationDTO createNotification(Long recipientId, Long senderId, NotificationType type,
                                             String title, String message, Long referenceId) {
        User recipient = userRepository.findById(recipientId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", recipientId));

        User sender = null;
        if (senderId != null) {
            sender = userRepository.findById(senderId).orElse(null);
        }

        Notification notification = new Notification(recipient, sender, type, title, message, referenceId);
        Notification saved = notificationRepository.save(notification);
        return mapToDTO(saved);
    }

    @Override
    public void createHighRiskAlert(Long studentId, Long predictionId, Double probability) {
        Student student = studentRepository.findById(studentId).orElse(null);
        if (student == null) {
            logger.warn("Cannot dispatch high-risk alert: student ID {} not found", studentId);
            return;
        }

        Role facultyRole = roleRepository.findByName(RoleType.FACULTY).orElse(null);
        if (facultyRole == null) {
            logger.warn("FACULTY role not found in system");
            return;
        }

        List<User> faculties = userRepository.findByRole(facultyRole);
        LocalDateTime cutoff = LocalDateTime.now().minusHours(24);

        double pct = (probability != null ? probability : 0.0) * 100.0;
        String title = String.format("🚨 High Dropout Risk Alert: %s (%s)", student.getFullName(), student.getEnrollmentNumber());
        String message = String.format("Student %s (Sem %d, %s) evaluated as HIGH RISK with %.1f%% dropout probability. Prompt mentoring and intervention planning required.",
                student.getFullName(),
                student.getSemester() != null ? student.getSemester().getSemesterNumber() : 0,
                student.getDepartment() != null ? student.getDepartment().getCode() : "Dept",
                pct);

        for (User faculty : faculties) {
            boolean exists = notificationRepository.existsByRecipientIdAndNotificationTypeAndReferenceIdAndCreatedAtAfter(
                    faculty.getId(), NotificationType.HIGH_RISK_ALERT, studentId, cutoff);

            if (!exists) {
                Notification notification = new Notification(faculty, null, NotificationType.HIGH_RISK_ALERT, title, message, studentId);
                notificationRepository.save(notification);
                logger.info("Dispatched deduplicated HIGH_RISK_ALERT to faculty {} for student {}", faculty.getUsername(), student.getEnrollmentNumber());
            }
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<NotificationDTO> getUserNotifications(Long userId) {
        List<Notification> list = notificationRepository.findByRecipientIdOrderByCreatedAtDesc(userId);
        return list.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public NotificationCountDTO getUnreadCount(Long userId) {
        long unread = notificationRepository.countByRecipientIdAndIsReadFalse(userId);
        long total = notificationRepository.countByRecipientId(userId);
        return new NotificationCountDTO(unread, total);
    }

    @Override
    public NotificationDTO markAsRead(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification", "id", notificationId));

        if (!notification.getRecipient().getId().equals(userId)) {
            throw new UnauthorizedAccessException("Forbidden: Cannot modify another user's notifications");
        }

        notification.setIsRead(true);
        Notification updated = notificationRepository.save(notification);
        return mapToDTO(updated);
    }

    @Override
    public void markAllAsRead(Long userId) {
        List<Notification> unreadList = notificationRepository.findByRecipientIdAndIsReadOrderByCreatedAtDesc(userId, false);
        for (Notification n : unreadList) {
            n.setIsRead(true);
        }
        notificationRepository.saveAll(unreadList);
    }

    @Override
    public List<NotificationDTO> sendNotice(com.edps.dto.notification.SendNoticeRequestDTO dto, Long senderUserId) {
        User sender = userRepository.findById(senderUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", senderUserId));

        boolean isFaculty = sender.getRole() != null && sender.getRole().getName() == RoleType.FACULTY;
        boolean isAdmin = sender.getRole() != null && sender.getRole().getName() == RoleType.ADMIN;

        if (!isFaculty && !isAdmin) {
            throw new UnauthorizedAccessException("Only faculty and administration can broadcast institutional notices.");
        }

        final List<Long> allowedDivisionIds = new java.util.ArrayList<>();
        if (isFaculty) {
            List<com.edps.entity.FacultyAssignment> assignments = facultyAssignmentRepository.findByFacultyId(senderUserId);
            if (assignments.isEmpty()) {
                throw new UnauthorizedAccessException("Forbidden: No assigned classes found for your faculty account.");
            }
            allowedDivisionIds.addAll(assignments.stream()
                    .map(a -> a.getDivision().getId())
                    .collect(Collectors.toList()));
        }

        List<Notification> createdList = new java.util.ArrayList<>();

        if ("STUDENT".equalsIgnoreCase(dto.getRecipientType())) {
            if (dto.getStudentId() == null) {
                throw new IllegalArgumentException("Student ID is required for direct student notice.");
            }
            Student student = studentRepository.findById(dto.getStudentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student", "id", dto.getStudentId()));

            if (isFaculty) {
                if (student.getDivision() == null || !allowedDivisionIds.contains(student.getDivision().getId())) {
                    throw new UnauthorizedAccessException("Forbidden: You can only send notices to students in your assigned classes.");
                }
            }

            if (student.getUser() != null) {
                Notification n = new Notification(
                        student.getUser(),
                        sender,
                        NotificationType.ACADEMIC_NOTICE,
                        dto.getTitle().trim(),
                        dto.getMessage().trim(),
                        student.getId()
                );
                createdList.add(notificationRepository.save(n));
            }
        } else {
            // "CLASS" broadcast
            List<Student> targetStudents;
            if (isFaculty) {
                if (dto.getDivisionId() != null) {
                    if (!allowedDivisionIds.contains(dto.getDivisionId())) {
                        throw new UnauthorizedAccessException("Forbidden: You cannot send a notice to a division outside your assignments.");
                    }
                    targetStudents = studentRepository.findByDivisionId(dto.getDivisionId());
                } else {
                    targetStudents = studentRepository.findAll().stream()
                            .filter(s -> s.getDivision() != null && allowedDivisionIds.contains(s.getDivision().getId()))
                            .collect(Collectors.toList());
                }
            } else if (dto.getDivisionId() != null) {
                targetStudents = studentRepository.findByDivisionId(dto.getDivisionId());
            } else {
                targetStudents = studentRepository.findAll();
            }

            for (Student s : targetStudents) {
                if (s.getUser() != null) {
                    Notification n = new Notification(
                            s.getUser(),
                            sender,
                            NotificationType.ACADEMIC_NOTICE,
                            dto.getTitle().trim(),
                            dto.getMessage().trim(),
                            s.getId()
                    );
                    createdList.add(notificationRepository.save(n));
                }
            }
        }

        return createdList.stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    private NotificationDTO mapToDTO(Notification n) {
        NotificationDTO dto = new NotificationDTO();
        dto.setId(n.getId());
        dto.setRecipientId(n.getRecipient() != null ? n.getRecipient().getId() : null);
        dto.setRecipientName(n.getRecipient() != null ? n.getRecipient().getFullName() : null);
        dto.setSenderId(n.getSender() != null ? n.getSender().getId() : null);
        dto.setSenderName(n.getSender() != null ? n.getSender().getFullName() : "System Alert");
        dto.setNotificationType(n.getNotificationType());
        dto.setTitle(n.getTitle());
        dto.setMessage(n.getMessage());
        dto.setIsRead(n.getIsRead());
        dto.setReferenceId(n.getReferenceId());
        dto.setCreatedAt(n.getCreatedAt());
        return dto;
    }
}
