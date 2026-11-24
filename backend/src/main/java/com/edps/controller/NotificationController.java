package com.edps.controller;

import com.edps.dto.notification.NotificationCountDTO;
import com.edps.dto.notification.NotificationDTO;
import com.edps.dto.notification.SendNoticeRequestDTO;
import com.edps.entity.User;
import com.edps.exception.ResourceNotFoundException;
import com.edps.repository.UserRepository;
import com.edps.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<NotificationDTO>> getMyNotifications(Authentication authentication) {
        User user = resolveUser(authentication);
        return ResponseEntity.ok(notificationService.getUserNotifications(user.getId()));
    }

    @GetMapping("/unread-count")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<NotificationCountDTO> getUnreadCount(Authentication authentication) {
        User user = resolveUser(authentication);
        return ResponseEntity.ok(notificationService.getUnreadCount(user.getId()));
    }

    @PatchMapping("/{id}/read")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<NotificationDTO> markAsRead(@PathVariable Long id, Authentication authentication) {
        User user = resolveUser(authentication);
        return ResponseEntity.ok(notificationService.markAsRead(id, user.getId()));
    }

    @PatchMapping("/mark-all-read")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> markAllAsRead(Authentication authentication) {
        User user = resolveUser(authentication);
        notificationService.markAllAsRead(user.getId());
        return ResponseEntity.ok().build();
    }

    @PostMapping("/send-notice")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public ResponseEntity<List<NotificationDTO>> sendNotice(
            @Valid @RequestBody SendNoticeRequestDTO request,
            Authentication authentication) {
        User user = resolveUser(authentication);
        List<NotificationDTO> result = notificationService.sendNotice(request, user.getId());
        return ResponseEntity.ok(result);
    }

    private User resolveUser(Authentication authentication) {
        String username = authentication.getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));
    }
}
