package com.edps.config;

import com.edps.security.CustomUserDetailsService;
import com.edps.security.JwtAuthenticationEntryPoint;
import com.edps.security.JwtAuthenticationFilter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableGlobalMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

/**
 * Spring Security Configuration for EDPS.
 * Enforces stateless JWT authentication and strict Role-Based Access Control (RBAC).
 */
@Configuration
@EnableWebSecurity
@EnableGlobalMethodSecurity(prePostEnabled = true, securedEnabled = true)
public class SecurityConfig {

    public static final String ROLE_ADMIN = "ADMIN";
    public static final String ROLE_FACULTY = "FACULTY";
    public static final String ROLE_STUDENT = "STUDENT";
    public static final String ROLE_EXAMINER = "EXAMINER";

    @Autowired
    private CustomUserDetailsService customUserDetailsService;

    @Autowired
    private JwtAuthenticationEntryPoint unauthorizedHandler;

    @Autowired
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(customUserDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authConfig) throws Exception {
        return authConfig.getAuthenticationManager();
    }

    @Bean
    public org.springframework.web.cors.CorsConfigurationSource corsConfigurationSource() {
        org.springframework.web.cors.CorsConfiguration configuration = new org.springframework.web.cors.CorsConfiguration();
        configuration.setAllowedOriginPatterns(java.util.Arrays.asList("http://localhost:*", "http://127.0.0.1:*", "http://[::1]:*", "*"));
        configuration.setAllowedMethods(java.util.Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        configuration.setAllowedHeaders(java.util.Arrays.asList("*"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);
        org.springframework.web.cors.UrlBasedCorsConfigurationSource source = new org.springframework.web.cors.UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors().configurationSource(corsConfigurationSource()).and()
            .csrf().disable()
            .exceptionHandling().authenticationEntryPoint(unauthorizedHandler)
            .and()
            .sessionManagement().sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            .and()
            .authorizeRequests()
                // Public auth & status endpoints
                .antMatchers("/api/auth/**").permitAll()
                .antMatchers("/api/status/**").permitAll()
                // Strict Role-Based Protected Endpoints
                .antMatchers("/api/admin/**").hasRole(ROLE_ADMIN)
                .antMatchers("/api/faculty/**").hasAnyRole(ROLE_ADMIN, ROLE_FACULTY)
                .antMatchers("/api/student/**").hasAnyRole(ROLE_ADMIN, ROLE_FACULTY, ROLE_STUDENT)
                .antMatchers("/api/academic/**").hasAnyRole(ROLE_ADMIN, ROLE_FACULTY, ROLE_STUDENT)
                .antMatchers("/api/students/**").hasAnyRole(ROLE_ADMIN, ROLE_FACULTY, ROLE_STUDENT)
                .antMatchers("/api/predictions/**").hasAnyRole(ROLE_ADMIN, ROLE_FACULTY, ROLE_STUDENT)
                // Examiner module (Examiner + Admin oversight)
                .antMatchers("/api/examiner/**").hasAnyRole(ROLE_ADMIN, ROLE_EXAMINER)
                // Student admission & Excel import (Admin + Faculty)
                .antMatchers("/api/admission/**").hasAnyRole(ROLE_ADMIN, ROLE_FACULTY)
                .antMatchers("/api/excel/**").hasAnyRole(ROLE_ADMIN, ROLE_FACULTY)
                // Data updating (Admin + Faculty)
                .antMatchers("/api/data-update/**").hasAnyRole(ROLE_ADMIN, ROLE_FACULTY)
                .antMatchers("/api/dashboard/admin").hasRole(ROLE_ADMIN)
                .antMatchers("/api/dashboard/faculty").hasAnyRole(ROLE_ADMIN, ROLE_FACULTY)
                .antMatchers("/api/dashboard/student/**").hasRole(ROLE_STUDENT)
                .antMatchers("/api/dashboard/**").authenticated()
                .antMatchers("/api/recommendations/**").authenticated()
                .antMatchers("/api/interventions/**").authenticated()
                .antMatchers("/api/notifications/**").authenticated()
                .antMatchers("/api/reports/**").authenticated()
                // All other API endpoints require authenticated token
                .anyRequest().authenticated();

        http.authenticationProvider(authenticationProvider());
        http.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
