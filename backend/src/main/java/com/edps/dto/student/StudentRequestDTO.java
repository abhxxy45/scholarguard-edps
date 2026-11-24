package com.edps.dto.student;

import com.edps.entity.enums.FeeStatus;
import com.edps.entity.enums.Gender;

import javax.validation.constraints.*;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;

public class StudentRequestDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    @NotBlank(message = "Enrollment number is required")
    @Size(max = 50, message = "Enrollment number cannot exceed 50 characters")
    private String enrollmentNumber;

    @NotBlank(message = "Roll number is required")
    @Size(max = 30, message = "Roll number cannot exceed 30 characters")
    private String rollNumber;

    @NotNull(message = "Department is required")
    private Long departmentId;

    @NotNull(message = "Course is required")
    private Long courseId;

    @NotNull(message = "Current semester is required")
    private Long currentSemesterId;

    @NotNull(message = "Division is required")
    private Long divisionId;

    @NotBlank(message = "First name is required")
    @Size(max = 50, message = "First name cannot exceed 50 characters")
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(max = 50, message = "Last name cannot exceed 50 characters")
    private String lastName;

    @NotNull(message = "Gender is required")
    private Gender gender;

    private LocalDate dateOfBirth;

    @NotNull(message = "Admission date is required")
    private LocalDate admissionDate;

    @Pattern(regexp = "^[+0-9\\- ]{7,20}$", message = "Invalid contact phone number format")
    private String contactNumber;

    private String address;

    @DecimalMin(value = "0.00", message = "10th percentage cannot be negative")
    @DecimalMax(value = "100.00", message = "10th percentage cannot exceed 100")
    private BigDecimal tenthPercentage;

    @DecimalMin(value = "0.00", message = "12th percentage cannot be negative")
    @DecimalMax(value = "100.00", message = "12th percentage cannot exceed 100")
    private BigDecimal twelfthPercentage;

    private String fatherEducation;
    private String motherEducation;
    private String fatherOccupation;
    private String motherOccupation;

    @DecimalMin(value = "0.00", message = "Family annual income cannot be negative")
    private BigDecimal familyAnnualIncome;

    @DecimalMin(value = "0.00", message = "Distance from college cannot be negative")
    private BigDecimal distanceFromCollegeKm;

    private FeeStatus feeStatus = FeeStatus.PAID;

    @DecimalMin(value = "0.00", message = "Fee pending amount cannot be negative")
    private BigDecimal feePendingAmount = BigDecimal.ZERO;

    private String extracurricularParticipation;

    private Long userId;

    public StudentRequestDTO() {
    }

    public String getEnrollmentNumber() {
        return enrollmentNumber;
    }

    public void setEnrollmentNumber(String enrollmentNumber) {
        this.enrollmentNumber = enrollmentNumber;
    }

    public String getRollNumber() {
        return rollNumber;
    }

    public void setRollNumber(String rollNumber) {
        this.rollNumber = rollNumber;
    }

    public Long getDepartmentId() {
        return departmentId;
    }

    public void setDepartmentId(Long departmentId) {
        this.departmentId = departmentId;
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public Long getCurrentSemesterId() {
        return currentSemesterId;
    }

    public void setCurrentSemesterId(Long currentSemesterId) {
        this.currentSemesterId = currentSemesterId;
    }

    public Long getDivisionId() {
        return divisionId;
    }

    public void setDivisionId(Long divisionId) {
        this.divisionId = divisionId;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public Gender getGender() {
        return gender;
    }

    public void setGender(Gender gender) {
        this.gender = gender;
    }

    public LocalDate getDateOfBirth() {
        return dateOfBirth;
    }

    public void setDateOfBirth(LocalDate dateOfBirth) {
        this.dateOfBirth = dateOfBirth;
    }

    public LocalDate getAdmissionDate() {
        return admissionDate;
    }

    public void setAdmissionDate(LocalDate admissionDate) {
        this.admissionDate = admissionDate;
    }

    public String getContactNumber() {
        return contactNumber;
    }

    public void setContactNumber(String contactNumber) {
        this.contactNumber = contactNumber;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public BigDecimal getTenthPercentage() {
        return tenthPercentage;
    }

    public void setTenthPercentage(BigDecimal tenthPercentage) {
        this.tenthPercentage = tenthPercentage;
    }

    public BigDecimal getTwelfthPercentage() {
        return twelfthPercentage;
    }

    public void setTwelfthPercentage(BigDecimal twelfthPercentage) {
        this.twelfthPercentage = twelfthPercentage;
    }

    public String getFatherEducation() {
        return fatherEducation;
    }

    public void setFatherEducation(String fatherEducation) {
        this.fatherEducation = fatherEducation;
    }

    public String getMotherEducation() {
        return motherEducation;
    }

    public void setMotherEducation(String motherEducation) {
        this.motherEducation = motherEducation;
    }

    public String getFatherOccupation() {
        return fatherOccupation;
    }

    public void setFatherOccupation(String fatherOccupation) {
        this.fatherOccupation = fatherOccupation;
    }

    public String getMotherOccupation() {
        return motherOccupation;
    }

    public void setMotherOccupation(String motherOccupation) {
        this.motherOccupation = motherOccupation;
    }

    public BigDecimal getFamilyAnnualIncome() {
        return familyAnnualIncome;
    }

    public void setFamilyAnnualIncome(BigDecimal familyAnnualIncome) {
        this.familyAnnualIncome = familyAnnualIncome;
    }

    public BigDecimal getDistanceFromCollegeKm() {
        return distanceFromCollegeKm;
    }

    public void setDistanceFromCollegeKm(BigDecimal distanceFromCollegeKm) {
        this.distanceFromCollegeKm = distanceFromCollegeKm;
    }

    public FeeStatus getFeeStatus() {
        return feeStatus;
    }

    public void setFeeStatus(FeeStatus feeStatus) {
        this.feeStatus = feeStatus;
    }

    public BigDecimal getFeePendingAmount() {
        return feePendingAmount;
    }

    public void setFeePendingAmount(BigDecimal feePendingAmount) {
        this.feePendingAmount = feePendingAmount;
    }

    public String getExtracurricularParticipation() {
        return extracurricularParticipation;
    }

    public void setExtracurricularParticipation(String extracurricularParticipation) {
        this.extracurricularParticipation = extracurricularParticipation;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }
}
