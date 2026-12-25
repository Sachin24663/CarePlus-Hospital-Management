import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

`[https://careplus-hospital-management-production.up.railway.app](https://careplus-hospital-management-production.up.railway.app)`

const toKey = (date) => date.toLocaleDateString('en-CA');

function Dashboard() {
  const [data, setData] = useState({ patients: [], doctors: [], appointments: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [now, setNow] = useState(new Date());
  const [day, setDay] = useState('');
  const [status, setStatus] = useState('ALL');
  const [search, setSearch] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const responses = await Promise.all(
        ['patients', 'doctors', 'appointments'].map((n) => fetch(`${API}/${n}`))
      );
      if (responses.some((r) => !r.ok)) throw new Error('Unable to load dashboard data.');
      const [patients, doctors, appointments] = await Promise.all(
        responses.map((r) => r.json())
      );
      setData({ patients, doctors, appointments });
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const { patients, doctors, appointments } = data;
  const today = toKey(now);
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now);
    date.setDate(now.getDate() + i);
    const key = toKey(date);
    return {
      key,
      name: date.toLocaleDateString('en-IN', { weekday: 'short' }),
      number: date.getDate(),
      count: appointments.filter(
        (a) => a.appointmentDate === key && a.status !== 'CANCELLED'
      ).length
    };
  });

  const todayCount = week[0].count;

  const list = appointments
    .filter((a) => !day || a.appointmentDate === day)
    .filter((a) => status === 'ALL' || a.status === status)
    .filter((a) =>
      `${a.patient?.name || ''} ${a.doctor?.name || ''} ${a.reason || ''}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .sort((a, b) =>
      `${a.appointmentDate} ${a.appointmentTime}`.localeCompare(
        `${b.appointmentDate} ${b.appointmentTime}`
      )
    );

  const stats = [
    { label: 'Patients', value: patients.length, to: '/patients', icon: '♙' },
    { label: 'Doctors', value: doctors.length, to: '/doctors', icon: '✚' },
    { label: 'Appointments', value: appointments.length, to: '/appointments', icon: '▣' }
  ];

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="hero">
        <div>
          <h1>{greeting}, Sachin</h1>
          <p>
            {todayCount === 0
              ? 'No appointments today.'
              : `${todayCount} appointment(s) today.`}
          </p>
          <button className="hero-refresh" onClick={load}>↻ Refresh data</button>
        </div>
        <div className="hero-clock">
          <strong>{now.toLocaleTimeString('en-IN')}</strong>
          <span>
            {now.toLocaleDateString('en-IN', {
              weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
            })}
          </span>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="dashboard-stats">
        {stats.map((s) => (
          <Link key={s.label} to={s.to} className="stat-tile">
            <span className="stat-icon">{s.icon}</span>
            <div>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          </Link>
        ))}
      </div>

      <div className="dashboard-panel">
        <h2>Next 7 days</h2>
        <div className="week-strip">
          {week.map((d) => (
            <button
              key={d.key}
              className={day === d.key ? 'day active' : 'day'}
              onClick={() => setDay(day === d.key ? '' : d.key)}
            >
              <span>{d.name}</span>
              <strong>{d.number}</strong>
              <small>{d.count} booked</small>
            </button>
          ))}
        </div>
      </div>

      <div className="dashboard-panel">
        <h2>{day ? `Appointments on ${day}` : 'All appointments'}</h2>

        <div className="filter-bar">
          {['ALL', 'BOOKED', 'COMPLETED', 'CANCELLED'].map((s) => (
            <button
              key={s}
              className={status === s ? 'chip active' : 'chip'}
              onClick={() => setStatus(s)}
            >
              {s}
            </button>
          ))}
          <input
            aria-label="Search appointments"
            placeholder="Search patient, doctor or reason"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {list.length === 0 ? (
          <div className="empty-state">No appointments match.</div>
        ) : (
          <div className="table-wrapper">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Patient</th><th>Doctor</th><th>Date</th>
                  <th>Time</th><th>Reason</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {list.map((a) => (
                  <tr key={a.id}>
                    <td><strong>{a.patient?.name || 'Unknown'}</strong></td>
                    <td>{a.doctor?.name || 'Unknown'}</td>
                    <td>{a.appointmentDate}</td>
                    <td>{a.appointmentTime}</td>
                    <td>{a.reason}</td>
                    <td>
                      <span className={`appointment-status ${String(a.status).toLowerCase()}`}>
                        {a.status}
                      </span>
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

export default Dashboard;