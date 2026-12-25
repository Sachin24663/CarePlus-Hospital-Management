
package com.example.hospital_management.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.hospital_management.entity.Patient;
import com.example.hospital_management.repository.PatientRepository;

@Service
public class PatientService {

    private final PatientRepository patientRepository;

    public PatientService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    // CREATE - Register a patient
    public Patient savePatient(Patient patient) {
        return patientRepository.save(patient);
    }

    // READ - Get all patients
    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }

    // READ - Get patient by ID
    public Patient getPatientById(Long id) {
        return patientRepository.findById(id).orElse(null);
    }

    // UPDATE - Update patient details
    public Patient updatePatient(Long id, Patient updatedPatient) {

        Patient existingPatient = patientRepository.findById(id).orElse(null);

        if (existingPatient != null) {
            existingPatient.setName(updatedPatient.getName());
            existingPatient.setEmail(updatedPatient.getEmail());
            existingPatient.setPhone(updatedPatient.getPhone());
            existingPatient.setAge(updatedPatient.getAge());

            return patientRepository.save(existingPatient);
        }

        return null;
    }

    // DELETE - Delete patient
    public void deletePatient(Long id) {
        patientRepository.deleteById(id);
    }
}
