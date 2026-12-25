
import { useEffect, useState } from 'react';

c`[https://careplus-hospital-management-production.up.railway.app](https://careplus-hospital-management-production.up.railway.app)`

function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const emptyForm = {
    patientId: '',
    doctorId: '',
    appointmentDate: '',
    appointmentTime: '',
    reason: '',
    status: 'BOOKED'
  };

  const [form, setForm] = useState(emptyForm);

  const fetchData = async () => {
    try {
      setLoading(true);

      const [a, p, d] = await Promise.all([
        fetch(`${BASE}/appointments`),
        fetch(`${BASE}/patients`),
        fetch(`${BASE}/doctors`)
      ]);

      if (!a.ok || !p.ok || !d.ok) {
        throw new Error('Unable to load appointment data');
      }

      const [appointmentData, patientData, doctorData] =
        await Promise.all([a.json(), p.json(), d.json()]);

      setAppointments(appointmentData);
      setPatients(patientData);
      setDoctors(doctorData);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const clearForm = () => {
    setForm(emptyForm);
    setEditId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const body = editId
        ? {
            appointmentDate: form.appointmentDate,
            appointmentTime: form.appointmentTime,
            reason: form.reason,
            status: form.status
          }
        : {
            patient: { id: Number(form.patientId) },
            doctor: { id: Number(form.doctorId) },
            appointmentDate: form.appointmentDate,
            appointmentTime: form.appointmentTime,
            reason: form.reason
          };

      const response = await fetch(
        editId
          ? `${BASE}/appointments/${editId}`
          : `${BASE}/appointments`,
        {
          method: editId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        }
      );

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(
          data.detail || data.message || data.error ||
          'Unable to save appointment'
        );
      }

      clearForm();
      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const editAppointment = (a) => {
    setForm({
      patientId: a.patient?.id || '',
      doctorId: a.doctor?.id || '',
      appointmentDate: a.appointmentDate || '',
      appointmentTime: a.appointmentTime || '',
      reason: a.reason || '',
      status: a.status || 'BOOKED'
    });

    setEditId(a.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteAppointment = async (id) => {
    if (!window.confirm('Delete this appointment?')) return;

    try {
      const response = await fetch(`${BASE}/appointments/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Unable to delete appointment');

      if (editId === id) clearForm();
      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };
  const cancelAppointment = async (a) => {
  if (!window.confirm('Cancel this appointment?')) return;

  try {
    const response = await fetch(`${BASE}/appointments/${a.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appointmentDate: a.appointmentDate,
        appointmentTime: a.appointmentTime,
        reason: a.reason,
        status: 'CANCELLED'
      })
    });

    if (!response.ok) throw new Error('Unable to cancel appointment');
    await fetchData();
  } catch (err) {
    setError(err.message);
  }
};

  const filtered = appointments.filter(a =>
    `${a.patient?.name || ''} ${a.doctor?.name || ''} ${a.reason || ''} ${a.status || ''}`
      .toLowerCase().includes(search.toLowerCase())
  );

  const booked = appointments.filter(a => a.status === 'BOOKED').length;
  const completed = appointments.filter(a => a.status === 'COMPLETED').length;
  const cancelled = appointments.filter(a => a.status === 'CANCELLED').length;

  return (
    <div className="management-page">
      <div className="management-header">
        <div>
          <span className="page-eyebrow">SCHEDULE MANAGEMENT</span>
          <h1>Appointments</h1>
          <p>Schedule and manage patient appointments.</p>
        </div>

        <button className="management-btn primary"
          onClick={() => { clearForm(); setShowForm(true); }}>
          + Book Appointment
        </button>
      </div>

      <div className="management-stats">
        <div className="management-stat-card">
          <span>Total Appointments</span>
          <h2>{appointments.length}</h2>
          <p>All appointments</p>
        </div>
        <div className="management-stat-card">
          <span>Booked</span>
          <h2>{booked}</h2>
          <p>Upcoming or pending</p>
        </div>
        <div className="management-stat-card">
          <span>Completed</span>
          <h2>{completed}</h2>
          <p>Completed appointments</p>
        </div>
      </div>

      <div className="management-stats">
        <div className="management-stat-card">
          <span>Cancelled</span>
          <h2>{cancelled}</h2>
          <p>Cancelled appointments</p>
        </div>
        <div className="management-stat-card">
          <span>Available Patients</span>
          <h2>{patients.length}</h2>
          <p>Registered patients</p>
        </div>
        <div className="management-stat-card">
          <span>Available Doctors</span>
          <h2>{doctors.length}</h2>
          <p>Registered doctors</p>
        </div>
      </div>

      {showForm && (
        <div className="management-card">
          <div className="management-card-header">
            <div>
              <h2>{editId ? 'Edit Appointment' : 'Book Appointment'}</h2>
              <p>Fill in the appointment details.</p>
            </div>
            <button className="close-btn" onClick={clearForm}>✕</button>
          </div>

          <form className="management-form" onSubmit={handleSubmit}>
            {!editId && (
              <>
                <div className="form-field">
                  <label>Select Patient</label>
                  <select name="patientId" value={form.patientId}
                    onChange={handleChange} required>
                    <option value="">Choose patient</option>
                    {patients.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} (ID: {p.id})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label>Select Doctor</label>
                  <select name="doctorId" value={form.doctorId}
                    onChange={handleChange} required>
                    <option value="">Choose doctor</option>
                    {doctors.map(d => (
                      <option key={d.id} value={d.id}>
                        {d.name} - {d.specialization}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {editId && (
              <div className="form-field">
                <label>Patient / Doctor</label>
                <input
                  value={`${appointments.find(a => a.id === editId)?.patient?.name || ''} / ${appointments.find(a => a.id === editId)?.doctor?.name || ''}`}
                  disabled
                />
              </div>
            )}

            <div className="form-field">
              <label>Appointment Date</label>
              <input type="date" name="appointmentDate"
                value={form.appointmentDate} onChange={handleChange}
                min={!editId ? new Date().toLocaleDateString('en-CA') : undefined}
                required />
            </div>

            <div className="form-field">
              <label>Appointment Time</label>
              <input type="time" name="appointmentTime"
                value={form.appointmentTime} onChange={handleChange}
                required />
            </div>

            <div className="form-field">
              <label>Reason</label>
              <input name="reason" value={form.reason}
                onChange={handleChange} required
                placeholder="Reason for appointment" />
            </div>

            {editId && (
              <div className="form-field">
                <label>Appointment Status</label>
                <select name="status" value={form.status}
                  onChange={handleChange}>
                  <option value="BOOKED">BOOKED</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>
            )}

            <div className="form-buttons">
              <button type="button" className="management-btn secondary"
                onClick={clearForm}>Cancel</button>
              <button type="submit" className="management-btn primary">
                {editId ? 'Update Appointment' : 'Book Appointment'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="management-card">
        <div className="management-card-header">
          <div>
            <h2>Appointment Schedule</h2>
            <p>View and manage all appointments.</p>
          </div>
          <button className="management-btn secondary" onClick={fetchData}>
            ↻ Refresh
          </button>
        </div>

        <div className="management-toolbar">
          <input placeholder="Search patient, doctor or reason..."
            value={search} onChange={e => setSearch(e.target.value)} />
          <span>{filtered.length} records</span>
        </div>

        {error && <div className="management-error">{error}</div>}

        {loading ? <p className="management-empty">Loading appointments...</p> :
          filtered.length === 0 ?
            <div className="management-empty">No appointments found.</div> :
            <div className="management-table-wrapper">
              <table className="management-table">
                <thead>
                  <tr>
                    <th>ID</th><th>Patient</th><th>Doctor</th>
                    <th>Date</th><th>Time</th><th>Reason</th>
                    <th>Status</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(a => (
                    <tr key={a.id}>
                      <td>#{a.id}</td>
                      <td>{a.patient?.name || 'N/A'}</td>
                      <td>{a.doctor?.name || 'N/A'}</td>
                      <td>{a.appointmentDate}</td>
                      <td>{a.appointmentTime}</td>
                      <td>{a.reason}</td>
                      <td>
                        <span className={`appointment-status ${String(a.status || '').toLowerCase()}`}>
                          {a.status}
                        </span>
                      </td>
                      <td>
                        <div className="management-actions">
                          <button className="action-edit"
                            onClick={() => editAppointment(a)}>Edit</button>
                          <button className="action-delete"
                            onClick={() => deleteAppointment(a.id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
        }
      </div>
    </div>
  );
}

export default Appointments;
