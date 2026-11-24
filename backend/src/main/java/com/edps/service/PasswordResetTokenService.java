package com.edps.service;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-memory thread-safe password reset token management service with TTL expiration.
 */
@Service
public class PasswordResetTokenService {

    private static final long TOKEN_EXPIRY_SECONDS = 900; // 15 minutes

    private static class TokenDetails {
        final String email;
        final Instant expiryInstant;

        TokenDetails(String email, Instant expiryInstant) {
            this.email = email;
            this.expiryInstant = expiryInstant;
        }
    }

    private final Map<String, TokenDetails> tokenStore = new ConcurrentHashMap<>();

    public String createResetToken(String email) {
        // Invalidate any existing tokens for this email
        tokenStore.entrySet().removeIf(entry -> entry.getValue().email.equalsIgnoreCase(email));

        String token = UUID.randomUUID().toString().replace("-", "");
        Instant expiry = Instant.now().plusSeconds(TOKEN_EXPIRY_SECONDS);
        tokenStore.put(token, new TokenDetails(email, expiry));
        return token;
    }

    public boolean validateToken(String token) {
        if (token == null || !tokenStore.containsKey(token)) {
            return false;
        }
        TokenDetails details = tokenStore.get(token);
        if (Instant.now().isAfter(details.expiryInstant)) {
            tokenStore.remove(token);
            return false;
        }
        return true;
    }

    public String getEmailForToken(String token) {
        if (!validateToken(token)) {
            return null;
        }
        return tokenStore.get(token).email;
    }

    public void invalidateToken(String token) {
        if (token != null) {
            tokenStore.remove(token);
        }
    }

    public long getExpirySeconds() {
        return TOKEN_EXPIRY_SECONDS;
    }
}
