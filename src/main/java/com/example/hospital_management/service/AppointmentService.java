
package com.example.hospital_management.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.hospital_management.entity.Appointment;
import com.example.hospital_management.entity.Patient;
import com.example.hospital_management.entity.Doctor;

import com.example.hospital_management.repository.AppointmentRepository;
import com.example.hospital_management.repository.PatientRepository;
import com.example.hospital_management.repository.DoctorRepository;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            PatientRepository patientRepository,
            DoctorRepository doctorRepository) {

        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
    }

    // Book appointment
    public Appointment saveAppointment(Appointment appointment) {

        if (appointment.getPatient() == null ||
            appointment.getPatient().getId() == null ||
            appointment.getDoctor() == null ||
            appointment.getDoctor().getId() == null ||
            appointment.getAppointmentDate() == null ||
            appointment.getAppointmentTime() == null ||
            appointment.getAppointmentTime().isBlank()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Patient, Doctor, Date and Time are required"
            );
        }

        Long patientId = appointment.getPatient().getId();
        Long doctorId = appointment.getDoctor().getId();

        Patient patient = patientRepository.findById(patientId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Patient not found"
            ));

        Doctor doctor = doctorRepository.findById(doctorId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Doctor not found"
            ));

        // Check doctor availability
        boolean alreadyBooked =
            appointmentRepository
                .existsByDoctorIdAndAppointmentDateAndAppointmentTime(
                    doctorId,
                    appointment.getAppointmentDate(),
                    appointment.getAppointmentTime()
                );

        if (alreadyBooked) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Doctor already has an appointment at this time"
            );
        }

        appointment.setPatient(patient);
        appointment.setDoctor(doctor);
        appointment.setStatus("BOOKED");

        return appointmentRepository.save(appointment);
    }

    // Get all appointments
    public List<Appointment> getAllAppointments() {
        return appointmentRepository.findAll();
    }

    // Get appointment by ID
    public Appointment getAppointmentById(Long id) {
        return appointmentRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Appointment not found"
            ));
    }

    // Delete appointment
    public void deleteAppointment(Long id) {
        if (!appointmentRepository.existsById(id)) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Appointment not found"
            );
        }

        appointmentRepository.deleteById(id);
    }

    // Update appointment
    public Appointment updateAppointment(
            Long id, Appointment updatedAppointment) {

        Appointment existingAppointment =
            appointmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Appointment not found"
                ));

        if (updatedAppointment.getAppointmentDate() == null ||
            updatedAppointment.getAppointmentTime() == null ||
            updatedAppointment.getAppointmentTime().isBlank()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Appointment date and time are required"
            );
        }

        boolean alreadyBooked =
            appointmentRepository
                .existsByDoctorIdAndAppointmentDateAndAppointmentTime(
                    existingAppointment.getDoctor().getId(),
                    updatedAppointment.getAppointmentDate(),
                    updatedAppointment.getAppointmentTime()
                );

        // Ignore the appointment being edited
        if (alreadyBooked &&
            !existingAppointment.getAppointmentDate()
                .equals(updatedAppointment.getAppointmentDate()) ||
            alreadyBooked &&
            !existingAppointment.getAppointmentTime()
                .equals(updatedAppointment.getAppointmentTime())) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Doctor already has an appointment at this time"
            );
        }

        existingAppointment.setAppointmentDate(
            updatedAppointment.getAppointmentDate()
        );

        existingAppointment.setAppointmentTime(
            updatedAppointment.getAppointmentTime()
        );

        existingAppointment.setReason(updatedAppointment.getReason());
        existingAppointment.setStatus(updatedAppointment.getStatus());

        return appointmentRepository.save(existingAppointment);
    }
}
