
import { useEffect, useState } from 'react';

`[https://careplus-hospital-management-production.up.railway.app](https://careplus-hospital-management-production.up.railway.app)`

function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const emptyForm = {
    name: '',
    email: '',
    specialization: '',
    phone: '',
    consultationFee: ''
  };

  const [form, setForm] = useState(emptyForm);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const response = await fetch(API);
      if (!response.ok) throw new Error('Failed to load doctors');
      setDoctors(await response.json());
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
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
      const response = await fetch(
        editId ? `${API}/${editId}` : API,
        {
          method: editId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...form,
            consultationFee: Number(form.consultationFee)
          })
        }
      );

      if (!response.ok) throw new Error('Unable to save doctor');

      clearForm();
      await fetchDoctors();
    } catch (err) {
      setError(err.message);
    }
  };

  const editDoctor = (doctor) => {
    setForm({
      name: doctor.name || '',
      email: doctor.email || '',
      specialization: doctor.specialization || '',
      phone: doctor.phone || '',
      consultationFee: doctor.consultationFee ?? ''
    });
    setEditId(doctor.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteDoctor = async (id) => {
    if (!window.confirm('Delete this doctor?')) return;

    try {
      const response = await fetch(`${API}/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Unable to delete doctor');

      if (editId === id) clearForm();
      await fetchDoctors();
    } catch (err) {
      setError(err.message);
    }
  };

  const filtered = doctors.filter(d =>
    `${d.name} ${d.email} ${d.specialization} ${d.phone}`
      .toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="management-page">
      <div className="management-header">
        <div>
          <span className="page-eyebrow">MEDICAL TEAM</span>
          <h1>Doctors</h1>
          <p>Manage doctors and their professional details.</p>
        </div>
        <button className="management-btn primary"
          onClick={() => { clearForm(); setShowForm(true); }}>
          + Add Doctor
        </button>
      </div>

      <div className="management-stats">
        <div className="management-stat-card">
          <span>Total Doctors</span>
          <h2>{doctors.length}</h2>
          <p>Registered medical professionals</p>
        </div>
        <div className="management-stat-card">
          <span>Search Results</span>
          <h2>{filtered.length}</h2>
          <p>Matching doctors</p>
        </div>
        <div className="management-stat-card">
          <span>Specializations</span>
          <h2>{new Set(doctors.map(d => d.specialization)).size}</h2>
          <p>Different medical fields</p>
        </div>
      </div>

      {showForm && (
        <div className="management-card">
          <div className="management-card-header">
            <div>
              <h2>{editId ? 'Edit Doctor' : 'Register Doctor'}</h2>
              <p>Enter doctor's professional details.</p>
            </div>
            <button className="close-btn" onClick={clearForm}>✕</button>
          </div>

          <form className="management-form" onSubmit={handleSubmit}>
            <div className="form-field">
              <label>Doctor Name</label>
              <input name="name" value={form.name}
                onChange={handleChange} required placeholder="Doctor name" />
            </div>
            <div className="form-field">
              <label>Email</label>
              <input type="email" name="email" value={form.email}
                onChange={handleChange} required placeholder="Email address" />
            </div>
            <div className="form-field">
              <label>Specialization</label>
              <input name="specialization" value={form.specialization}
                onChange={handleChange} required placeholder="e.g. Cardiology" />
            </div>
            <div className="form-field">
              <label>Phone</label>
              <input name="phone" value={form.phone}
                onChange={handleChange} required placeholder="Phone number" />
            </div>
            <div className="form-field">
              <label>Consultation Fee (₹)</label>
              <input type="number" name="consultationFee"
                value={form.consultationFee} onChange={handleChange}
                required min="0" placeholder="Consultation fee" />
            </div>

            <div className="form-buttons">
              <button type="button" className="management-btn secondary"
                onClick={clearForm}>Cancel</button>
              <button type="submit" className="management-btn primary">
                {editId ? 'Update Doctor' : 'Save Doctor'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="management-card">
        <div className="management-card-header">
          <div>
            <h2>Doctor Directory</h2>
            <p>All registered doctors.</p>
          </div>
          <button className="management-btn secondary" onClick={fetchDoctors}>
            ↻ Refresh
          </button>
        </div>

        <div className="management-toolbar">
          <input placeholder="Search doctor, email or specialization..."
            value={search} onChange={e => setSearch(e.target.value)} />
          <span>{filtered.length} records</span>
        </div>

        {error && <div className="management-error">{error}</div>}

        {loading ? <p className="management-empty">Loading doctors...</p> :
          filtered.length === 0 ?
            <div className="management-empty">No doctors found.</div> :
            <div className="management-table-wrapper">
              <table className="management-table">
                <thead>
                  <tr>
                    <th>ID</th><th>Doctor</th><th>Email</th>
                    <th>Specialization</th><th>Phone</th>
                    <th>Fee</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(d => (
                    <tr key={d.id}>
                      <td>#{d.id}</td>
                      <td>
                        <div className="patient-cell">
                          <div className="patient-avatar">
                            {d.name?.charAt(0).toUpperCase()}
                          </div>
                          <strong>{d.name}</strong>
                        </div>
                      </td>
                      <td>{d.email}</td>
                      <td><span className="management-specialty">
                        {d.specialization}</span></td>
                      <td>{d.phone}</td>
                      <td>₹{d.consultationFee}</td>
                      <td>
                        <div className="management-actions">
                          <button className="action-edit"
                            onClick={() => editDoctor(d)}>Edit</button>
                          <button className="action-delete"
                            onClick={() => deleteDoctor(d.id)}>Delete</button>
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

export default Doctors;
