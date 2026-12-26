# DIAGOCARE — Java Servlet / JSP / MySQL Reference Package

This folder contains the MySQL schema (`diagocare_db.sql`), Maven configuration (`pom.xml`), and starter Java MVC utilities matching the live DIAGOCARE web application running in this preview.

## Recommended Folder Structure (IntelliJ IDEA + Apache Tomcat 11)

```text
java-diagocare/
├── diagocare_db.sql
├── pom.xml
└── src/main/
    ├── java/com/diagocare/
    │   ├── controller/     (RegisterServlet, LoginServlet, LogoutServlet, TestServlet, BookingServlet, PaymentServlet, ReportServlet, AdminDashboardServlet, ManagePatientServlet, ManageTestServlet, ManageAppointmentServlet)
    │   ├── dao/            (PatientDAO, AdminDAO, DiagnosticTestDAO, AppointmentDAO, PaymentDAO, DiagnosticReportDAO)
    │   ├── model/          (Patient, Admin, DiagnosticTest, Appointment, Payment, DiagnosticReport)
    │   └── util/           (DBConnection, PasswordUtil, PDFGenerator, ValidationUtil)
    └── webapp/
        ├── WEB-INF/web.xml
        ├── assets/         (css/, js/, images/)
        └── *.jsp           (index, login, register, patient-dashboard, tests, booking, appointments, payment, reports, admin-login, admin-dashboard)
```

## Setup Instructions
1. Open MySQL Workbench and execute `diagocare_db.sql`.
2. Set environment variables `DB_URL`, `DB_USER`, and `DB_PASSWORD` in your Tomcat Run Configuration (never hardcode DB credentials in source files).
3. Open `java-diagocare/` in IntelliJ IDEA as a Maven project.
4. Configure Apache Tomcat 10.1 or 11 (compatible with Jakarta Servlet 6.1) with artifact `diagocare:war exploded`.
5. Run `PasswordUtil` once to generate a BCrypt hash and insert your initial administrator row into the `admins` table.
