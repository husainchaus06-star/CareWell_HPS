package com.carewell.hms.repository;

import com.carewell.hms.model.Appointment;
import com.carewell.hms.model.ContactMessage;
import com.carewell.hms.model.Doctor;
import com.carewell.hms.model.Patient;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public class HospitalJdbcRepository {

    private final JdbcTemplate jdbcTemplate;

    public HospitalJdbcRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // ==================== ROW MAPPERS ====================

    private final RowMapper<Doctor> doctorMapper = (rs, rowNum) -> new Doctor(
            rs.getString("id"),
            rs.getString("name"),
            rs.getString("spec"),
            rs.getString("phone"),
            rs.getString("pin")
    );

    private final RowMapper<Patient> patientMapper = (rs, rowNum) -> new Patient(
            rs.getString("id"),
            rs.getString("name"),
            rs.getInt("age"),
            rs.getString("gender"),
            rs.getString("phone"),
            rs.getString("blood"),
            rs.getString("notes")
    );

    private final RowMapper<Appointment> appointmentMapper = (rs, rowNum) -> new Appointment(
            rs.getString("id"),
            rs.getString("patient_id"),
            rs.getString("doctor_id"),
            rs.getString("appt_date"),
            rs.getString("appt_time"),
            rs.getString("reason"),
            rs.getString("status")
    );

    private String generateShortId() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 6);
    }

    // ==================== DOCTORS ====================

    public List<Doctor> findAllDoctors() {
        return jdbcTemplate.query("SELECT * FROM doctors ORDER BY name", doctorMapper);
    }

    public Doctor findDoctorById(String id) {
        List<Doctor> list = jdbcTemplate.query("SELECT * FROM doctors WHERE id = ?", doctorMapper, id);
        return list.isEmpty() ? null : list.get(0);
    }

    public Doctor addDoctor(Doctor doc) {
        if (doc.getId() == null || doc.getId().isBlank()) {
            doc.setId("d_" + generateShortId());
        }
        if (doc.getPin() == null || doc.getPin().isBlank()) {
            doc.setPin("1234");
        }
        jdbcTemplate.update(
                "INSERT INTO doctors (id, name, spec, phone, pin) VALUES (?, ?, ?, ?, ?)",
                doc.getId(), doc.getName(), doc.getSpec(), doc.getPhone(), doc.getPin()
        );
        return doc;
    }

    public void deleteDoctor(String id) {
        jdbcTemplate.update(
                "UPDATE appointments SET status = 'Cancelled' WHERE doctor_id = ? AND status = 'Fixed'",
                id
        );
        jdbcTemplate.update("DELETE FROM doctors WHERE id = ?", id);
    }

    // ==================== PATIENTS ====================

    public List<Patient> findAllPatients() {
        return jdbcTemplate.query("SELECT * FROM patients ORDER BY name", patientMapper);
    }

    public Patient findPatientById(String id) {
        List<Patient> list = jdbcTemplate.query("SELECT * FROM patients WHERE id = ?", patientMapper, id);
        return list.isEmpty() ? null : list.get(0);
    }

    public Patient addPatient(Patient pat) {
        if (pat.getId() == null || pat.getId().isBlank()) {
            pat.setId("p_" + generateShortId());
        }
        if (pat.getBlood() == null || pat.getBlood().isBlank()) {
            pat.setBlood("–");
        }
        jdbcTemplate.update(
                "INSERT INTO patients (id, name, age, gender, phone, blood, notes) VALUES (?, ?, ?, ?, ?, ?, ?)",
                pat.getId(), pat.getName(), pat.getAge(), pat.getGender(), pat.getPhone(), pat.getBlood(), pat.getNotes()
        );
        return pat;
    }

    public void deletePatient(String id) {
        jdbcTemplate.update(
                "UPDATE appointments SET status = 'Cancelled' WHERE patient_id = ? AND status = 'Fixed'",
                id
        );
        jdbcTemplate.update("DELETE FROM patients WHERE id = ?", id);
    }

    // ==================== APPOINTMENTS ====================

    public List<Appointment> findAllAppointments() {
        return jdbcTemplate.query("SELECT * FROM appointments ORDER BY appt_date, appt_time", appointmentMapper);
    }

    public boolean isSlotBooked(String doctorId, String date, String time) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM appointments WHERE doctor_id = ? AND appt_date = ? AND appt_time = ? AND status <> 'Cancelled'",
                Integer.class,
                doctorId, date, time
        );
        return count != null && count > 0;
    }

    public Appointment addAppointment(Appointment appt) {
        if (appt.getId() == null || appt.getId().isBlank()) {
            appt.setId("a_" + generateShortId());
        }
        if (appt.getStatus() == null || appt.getStatus().isBlank()) {
            appt.setStatus("Fixed");
        }
        jdbcTemplate.update(
                "INSERT INTO appointments (id, patient_id, doctor_id, appt_date, appt_time, reason, status) VALUES (?, ?, ?, ?, ?, ?, ?)",
                appt.getId(), appt.getPatientId(), appt.getDoctorId(), appt.getDate(), appt.getTime(), appt.getReason(), appt.getStatus()
        );
        return appt;
    }

    public void updateAppointmentStatus(String id, String status) {
        jdbcTemplate.update("UPDATE appointments SET status = ? WHERE id = ?", status, id);
    }

    // ==================== CONTACT MESSAGES ====================

    public void saveContactMessage(ContactMessage msg) {
        jdbcTemplate.update(
                "INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)",
                msg.getName(), msg.getEmail(), msg.getSubject(), msg.getMessage()
        );
    }
}