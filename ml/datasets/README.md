# EDPS Machine Learning Datasets

## Structure
- `raw/`: Place original institutional datasets, student academic records, attendance spreadsheets, and historical dropout data here.
- `processed/`: Encoded, normalized, and preprocessed feature matrices ready for model training and cross-validation.

## Key Predictive Features Tracked
1. **Academic Metrics**: Semester GPAs, Internal test marks, Backlogs/arrears count, Assignment completion rates.
2. **Attendance & Engagement**: Percentage class attendance, Lab attendance, LMS login frequency.
3. **Demographic & Socio-Economic**: Parental education, Household income category, Scholarship status, Commute distance.
4. **Behavioral Indicators**: Disciplinary flags, Extracurricular participation, Counseling visit frequency.

## Data Privacy
Student personal identification numbers (names, phone numbers, addresses) must be anonymized before feature matrix generation.
