package com.edps.entity.enums;

/**
 * Execution progress lifecycle of an intervention case.
 */
public enum InterventionStatus {
    SCHEDULED,
    IN_PROGRESS,
    FOLLOW_UP_REQUIRED,
    COMPLETED,
    CANCELLED;

    /**
     * Returns whether a case may move from this status to the requested status.
     * Re-selecting the current status is treated as a no-op.
     */
    public boolean canTransitionTo(InterventionStatus target) {
        if (target == null || target == this) {
            return true;
        }
        switch (this) {
            case SCHEDULED:
                return target == IN_PROGRESS || target == CANCELLED;
            case IN_PROGRESS:
                return target == FOLLOW_UP_REQUIRED || target == COMPLETED || target == CANCELLED;
            case FOLLOW_UP_REQUIRED:
                return target == IN_PROGRESS || target == COMPLETED || target == CANCELLED;
            case COMPLETED:
                return target == FOLLOW_UP_REQUIRED;
            case CANCELLED:
            default:
                return false;
        }
    }
}
