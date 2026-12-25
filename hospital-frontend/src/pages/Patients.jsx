
import { useEffect, useState } from 'react';

`[https://careplus-hospital-management-production.up.railway.app](https://careplus-hospital-management-production.up.railway.app)`

function Patients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [editId, setEditId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    age: ''
  });

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const response = await fetch(API);

      if (!response.ok) {
        throw new Error('Unable to load patients');
      }

      const data = await response.json();
      setPatients(data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const clearForm = () => {
    setForm({
      name: '',
      email: '',
      phone: '',
      age: ''
    });
    setEditId(null);
    setFormOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const patientData = {
      ...form,
      age: Number(form.age)
    };

    try {
      const response = await fetch(
        editId ? `${API}/${editId}` : API,
        {
          method: editId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(patientData)
        }
      );

      if (!response.ok) {
        throw new Error('Unable to save patient');
      }

      alert(editId
        ? 'Patient updated successfully!'
        : 'Patient added successfully!'
      );

      clearForm();
      fetchPatients();
    } catch (err) {
      setError(err.message);
    }
  };

  const editPatient = (patient) => {
    setForm({
      name: patient.name || '',
      email: patient.email || '',
      phone: patient.phone || '',
      age: patient.age ?? ''
    });

    setEditId(patient.id);
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deletePatient = async (id) => {
    if (!window.confirm('Are you sure you want to delete this patient?')) {
      return;
    }

    try {
      const response = await fetch(`${API}/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Unable to delete patient');
      }

      if (editId === id) {
        clearForm();
      }

      alert('Patient deleted successfully!');
      fetchPatients();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredPatients = patients.filter((patient) =>
    `${patient.name} ${patient.email} ${patient.phone}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="management-page">

      <div className="management-header">
        <div>
          <span className="page-eyebrow">CARE MANAGEMENT</span>
          <h1>Patients</h1>
          <p>Manage patient records and personal information.</p>
        </div>

        <button
          className="management-btn primary"
          onClick={() => {
            clearForm();
            setFormOpen(true);
          }}
        >
          + Add Patient
        </button>
      </div>

      <div className="management-stats">
        <div className="management-stat-card">
          <span>Total Patients</span>
          <h2>{patients.length}</h2>
          <p>Registered patients</p>
        </div>

        <div className="management-stat-card">
          <span>Showing Results</span>
          <h2>{filteredPatients.length}</h2>
          <p>Matching your search</p>
        </div>

        <div className="management-stat-card">
          <span>New Registration</span>
          <h2>+</h2>
          <p>Add a patient record</p>
          <button
            className="text-action"
            onClick={() => {
              clearForm();
              setFormOpen(true);
            }}
          >
            Register patient →
          </button>
        </div>
      </div>

      {formOpen && (
        <div className="management-card">
          <div className="management-card-header">
            <div>
              <h2>{editId ? 'Edit Patient' : 'Register New Patient'}</h2>
              <p>Enter the patient's details below.</p>
            </div>

            <button className="close-btn" onClick={clearForm}>
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="management-form">

            <div className="form-field">
              <label>Full Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter patient name"
                required
              />
            </div>

            <div className="form-field">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="patient@example.com"
                required
              />
            </div>

            <div className="form-field">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
                required
              />
            </div>

            <div className="form-field">
              <label>Age</label>
              <input
                type="number"
                name="age"
                value={form.age}
                onChange={handleChange}
                placeholder="Enter age"
                min="1"
                max="120"
                required
              />
            </div>

            <div className="form-buttons">
              <button type="button" className="management-btn secondary" onClick={clearForm}>
                Cancel
              </button>

              <button type="submit" className="management-btn primary">
                {editId ? 'Update Patient' : 'Save Patient'}
              </button>
            </div>

          </form>
        </div>
      )}

      <div className="management-card">

        <div className="management-card-header">
          <div>
            <h2>Patient Directory</h2>
            <p>View and manage all registered patients.</p>
          </div>

          <button className="management-btn secondary" onClick={fetchPatients}>
            ↻ Refresh
          </button>
        </div>

        <div className="management-toolbar">
          <input
            type="text"
            placeholder="Search by name, email or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span>{filteredPatients.length} records</span>
        </div>

        {error && <div className="management-error">{error}</div>}

        {loading ? (
          <p className="management-empty">Loading patients...</p>
        ) : filteredPatients.length === 0 ? (
          <div className="management-empty">
            <h3>No patients found</h3>
            <p>Try another search or register a new patient.</p>
          </div>
        ) : (
          <div className="management-table-wrapper">
            <table className="management-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Patient</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Age</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredPatients.map((patient) => (
                  <tr key={patient.id}>
                    <td>#{patient.id}</td>

                    <td>
                      <div className="patient-cell">
                        <div className="patient-avatar">
                          {patient.name?.charAt(0).toUpperCase()}
                        </div>
                        <strong>{patient.name}</strong>
                      </div>
                    </td>

                    <td>{patient.email}</td>
                    <td>{patient.phone}</td>
                    <td>{patient.age} yrs</td>

                    <td>
                      <div className="management-actions">
                        <button
                          className="action-edit"
                          onClick={() => editPatient(patient)}
                        >
                          Edit
                        </button>

                        <button
                          className="action-delete"
                          onClick={() => deletePatient(patient.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
}

export default Patients;
