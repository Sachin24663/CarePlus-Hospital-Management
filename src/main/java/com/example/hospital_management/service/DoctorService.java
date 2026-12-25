
package com.example.hospital_management.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.hospital_management.entity.Doctor;
import com.example.hospital_management.repository.DoctorRepository;

@Service
public class DoctorService {

    private final DoctorRepository doctorRepository;

    public DoctorService(DoctorRepository doctorRepository) {
        this.doctorRepository = doctorRepository;
    }

    // CREATE - Register doctor
    public Doctor saveDoctor(Doctor doctor) {
        return doctorRepository.save(doctor);
    }

    // READ - Get all doctors
    public List<Doctor> getAllDoctors() {
        return doctorRepository.findAll();
    }

    // READ - Get doctor by ID
    public Doctor getDoctorById(Long id) {
        return doctorRepository.findById(id).orElse(null);
    }

    // UPDATE - Update doctor
    public Doctor updateDoctor(Long id, Doctor updatedDoctor) {

        Doctor existingDoctor = doctorRepository.findById(id).orElse(null);

        if (existingDoctor != null) {
            existingDoctor.setName(updatedDoctor.getName());
            existingDoctor.setEmail(updatedDoctor.getEmail());
            existingDoctor.setSpecialization(updatedDoctor.getSpecialization());
            existingDoctor.setPhone(updatedDoctor.getPhone());
            existingDoctor.setConsultationFee(updatedDoctor.getConsultationFee());

            return doctorRepository.save(existingDoctor);
        }

        return null;
    }

    // DELETE - Delete doctor
    public void deleteDoctor(Long id) {
        doctorRepository.deleteById(id);
    }
}
