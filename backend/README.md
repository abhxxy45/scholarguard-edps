# EDPS Backend (Spring Boot REST API)

## Overview
The backend service for the **Early Dropout Prediction System (EDPS)** is built with Java and Spring Boot. It provides REST APIs, handles role-based authorization via Spring Security, persists data into MySQL via Spring Data JPA / Hibernate, and coordinates with the Python ML prediction service.

## Technology Stack
- **Language**: Java (JDK 8 / 11+)
- **Framework**: Spring Boot 2.7.18
- **Build Tool**: Apache Maven 3.9+
- **Security**: Spring Security (RBAC: ADMIN, FACULTY, STUDENT)
- **Data Access**: Spring Data JPA / Hibernate
- **Database Driver**: MySQL Connector/J
- **Validation**: Jakarta Bean Validation / Hibernate Validator

## Database Configuration & Isolation
The backend connects exclusively to the `edps` database:
- **JDBC URL**: `jdbc:mysql://localhost:3306/edps?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true`
- **Username**: `root`
- **Password**: ` ` (blank default)

## Running the Backend

Ensure XAMPP MySQL is running on port 3306, then execute:

```powershell
# Using the local Maven executable
& "C:\Users\Abhay\.local\maven\bin\mvn.cmd" spring-boot:run
```

Or build the JAR and run:
```powershell
& "C:\Users\Abhay\.local\maven\bin\mvn.cmd" clean package -DskipTests
java -jar target/edps-backend-0.0.1-SNAPSHOT.jar
```

## System Verification Endpoint
- **URL**: `http://localhost:8080/api/status`
- **Method**: `GET`
- Returns system health, database connection state, and available roles.
