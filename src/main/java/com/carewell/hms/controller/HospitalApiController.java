package com.carewell.hms.controller;

import com.carewell.hms.model.Appointment;
import com.carewell.hms.model.ContactMessage;
import com.carewell.hms.model.Doctor;
import com.carewell.hms.model.Patient;
import com.carewell.hms.repository.HospitalJdbcRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HospitalApiController {

    private final HospitalJdbcRepository repository;

    public HospitalApiController(HospitalJdbcRepository repository) {
        this.repository = repository;
    }

    // ==================== 1. LOAD FULL INITIAL STATE ====================
    @GetMapping("/data")
    public Map<String, Object> getAllData() {
        Map<String, Object> data = new HashMap<>();
        data.put("doctors", repository.findAllDoctors());
        data.put("patients", repository.findAllPatients());
        data.put("appointments", repository.findAllAppointments());
        return data;
    }

    // ==================== 2. ROLE-BASED LOGIN ====================
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> payload) {
        String role = payload.get("role");
        String userId = payload.get("userId");
        String password = payload.get("password");

        Map<String, Object> response = new HashMap<>();

        if ("admin".equals(role)) {
            if ("admin".equals(userId) && "admin123".equals(password)) {
                response.put("success", true);
                response.put("userId", "admin");
                return ResponseEntity.ok(response);
            }
            response.put("success", false);
            response.put("message", "Wrong username or password.");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }

        if ("doctor".equals(role)) {
            Doctor doc = repository.findDoctorById(userId);
            if (doc != null && doc.getPin().equals(password)) {
                response.put("success", true);
                response.put("userId", doc.getId());
                return ResponseEntity.ok(response);
            }
            response.put("success", false);
            response.put("message", "Wrong PIN. Try 1234.");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }

        if ("patient".equals(role)) {
            Patient pat = repository.findPatientById(userId);
            if (pat != null) {
                response.put("success", true);
                response.put("userId", pat.getId());
                return ResponseEntity.ok(response);
            }
            response.put("success", false);
            response.put("message", "Patient not found.");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }

        response.put("success", false);
        response.put("message", "Invalid role selected.");
        return ResponseEntity.badRequest().body(response);
    }

    // ==================== 3. DOCTORS ====================
    @PostMapping("/doctors")
    public ResponseEntity<Doctor> createDoctor(@RequestBody Doctor doctor) {
        Doctor saved = repository.addDoctor(doctor);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @DeleteMapping("/doctors/{id}")
    public ResponseEntity<Void> removeDoctor(@PathVariable String id) {
        repository.deleteDoctor(id);
        return ResponseEntity.noContent().build();
    }

    // ==================== 4. PATIENTS ====================
    @PostMapping("/patients")
    public ResponseEntity<Patient> createPatient(@RequestBody Patient patient) {
        Patient saved = repository.addPatient(patient);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @DeleteMapping("/patients/{id}")
    public ResponseEntity<Void> removePatient(@PathVariable String id) {
        repository.deletePatient(id);
        return ResponseEntity.noContent().build();
    }

    // ==================== 5. APPOINTMENTS ====================
    @PostMapping("/appointments")
    public ResponseEntity<?> bookAppointment(@RequestBody Appointment appointment) {
        if (repository.isSlotBooked(appointment.getDoctorId(), appointment.getDate(), appointment.getTime())) {
            Map<String, String> err = new HashMap<>();
            err.put("message", "That slot was just taken. Please pick another.");
            return ResponseEntity.status(HttpStatus.CONFLICT).body(err);
        }
        Appointment saved = repository.addAppointment(appointment);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PatchMapping("/appointments/{id}/status")
    public ResponseEntity<Void> changeAppointmentStatus(
            @PathVariable String id,
            @RequestBody Map<String, String> payload) {
        String status = payload.get("status");
        repository.updateAppointmentStatus(id, status);
        return ResponseEntity.ok().build();
    }

    // ==================== 6. CONTACT US FORM ====================
    @PostMapping("/contact")
    public ResponseEntity<Map<String, String>> submitContact(@RequestBody ContactMessage message) {
        repository.saveContactMessage(message);
        Map<String, String> res = new HashMap<>();
        res.put("message", "Thank you, " + message.getName() + "! Your message has been sent.");
        return ResponseEntity.status(HttpStatus.CREATED).body(res);
    }
}