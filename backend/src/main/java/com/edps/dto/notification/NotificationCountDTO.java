package com.edps.dto.notification;

import java.io.Serializable;

public class NotificationCountDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    private long unreadCount;
    private long totalCount;

    public NotificationCountDTO() {}

    public NotificationCountDTO(long unreadCount, long totalCount) {
        this.unreadCount = unreadCount;
        this.totalCount = totalCount;
    }

    public long getUnreadCount() { return unreadCount; }
    public void setUnreadCount(long unreadCount) { this.unreadCount = unreadCount; }

    public long getTotalCount() { return totalCount; }
    public void setTotalCount(long totalCount) { this.totalCount = totalCount; }
}
