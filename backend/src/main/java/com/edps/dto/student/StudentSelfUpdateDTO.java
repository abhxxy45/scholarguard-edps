package com.edps.dto.student;

import com.edps.entity.enums.Gender;

import javax.validation.constraints.*;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;

public class StudentSelfUpdateDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    @NotBlank(message = "First name is required")
    @Size(max = 50, message = "First name cannot exceed 50 characters")
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(max = 50, message = "Last name cannot exceed 50 characters")
    private String lastName;

    @NotNull(message = "Gender is required")
    private Gender gender;

    private LocalDate dateOfBirth;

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

    private String extracurricularParticipation;

    public StudentSelfUpdateDTO() {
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

    public String getExtracurricularParticipation() {
        return extracurricularParticipation;
    }

    public void setExtracurricularParticipation(String extracurricularParticipation) {
        this.extracurricularParticipation = extracurricularParticipation;
    }
}
