import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Plus,
  LogOut,
  Search,
  Pencil,
  Trash2,
  Server,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatsBar from './StatsBar';
import IncidentModal from './IncidentModal';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    investigating: 0,
    resolved: 0,
    critical: 0,
  });
  const [filters, setFilters] = useState({
    search: '',
    status: 'All',
    severity: 'All',
  });
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingIncident, setEditingIncident] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filters.status !== 'All') params.status = filters.status;
      if (filters.severity !== 'All') params.severity = filters.severity;
      if (debouncedSearch) params.search = debouncedSearch;

      const [incidentsRes, statsRes] = await Promise.all([
        api.get('/incidents', { params }),
        api.get('/incidents/stats'),
      ]);

      setIncidents(incidentsRes.data);
      setStats(statsRes.data);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        return;
      }
      setError(err.response?.data?.message || 'Failed to load incidents.');
    } finally {
      setLoading(false);
    }
  }, [filters.status, filters.severity, debouncedSearch, logout]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openCreateModal = () => {
    setEditingIncident(null);
    setModalOpen(true);
  };

  const openEditModal = (incident) => {
    setEditingIncident(incident);
    setModalOpen(true);
  };

  const handleSave = async (formData) => {
    setSubmitting(true);
    setError('');
    try {
      if (editingIncident) {
        await api.put(`/incidents/${editingIncident._id}`, formData);
      } else {
        await api.post('/incidents', formData);
      }
      setModalOpen(false);
      setEditingIncident(null);
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save incident.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickStatus = async (incident, newStatus) => {
    try {
      await api.put(`/incidents/${incident._id}`, { status: newStatus });
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update status.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this incident permanently?')) return;
    try {
      await api.delete(`/incidents/${id}`);
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete incident.');
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <div className="brand-icon small">
            <Activity size={20} />
          </div>
          <div>
            <h1 className="topbar-title">OpsPulse</h1>
            <span className="topbar-sub">Cloud Incident &amp; Issue Tracker</span>
          </div>
        </div>

        <div className="topbar-right">
          <span className="user-pill">{user?.name || user?.email}</span>
          <button type="button" className="btn-primary" onClick={openCreateModal}>
            <Plus size={16} />
            <span>New Incident</span>
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={logout}
            title="Sign out"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <main className="main-content">
        <StatsBar stats={stats} />

        <section className="toolbar">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by title, service, or description..."
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
            />
          </div>

          <div className="filter-group">
            <select
              value={filters.status}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, status: e.target.value }))
              }
              aria-label="Filter by status"
            >
              <option value="All">All Statuses</option>
              <option value="Open">Open</option>
              <option value="Investigating">Investigating</option>
              <option value="Resolved">Resolved</option>
            </select>

            <select
              value={filters.severity}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, severity: e.target.value }))
              }
              aria-label="Filter by severity"
            >
              <option value="All">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <button
              type="button"
              className="btn-secondary"
              onClick={fetchData}
              title="Refresh"
            >
              <RefreshCw size={15} />
            </button>
          </div>
        </section>

        {error && (
          <div className="alert-error">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="empty-state">Loading incidents...</div>
        ) : incidents.length === 0 ? (
          <div className="empty-state">
            <h3>No incidents found</h3>
            <p>
              {filters.search || filters.status !== 'All' || filters.severity !== 'All'
                ? 'Try clearing your search or filters.'
                : 'Click "New Incident" to log your first cloud issue.'}
            </p>
          </div>
        ) : (
          <div className="incident-list">
            {incidents.map((incident) => (
              <article key={incident._id} className="incident-card">
                <div className="incident-head">
                  <div className="incident-badges">
                    <span
                      className={`badge severity-${incident.severity.toLowerCase()}`}
                    >
                      {incident.severity}
                    </span>
                    <span
                      className={`badge status-${incident.status.toLowerCase()}`}
                    >
                      {incident.status}
                    </span>
                    <span className="service-tag">
                      <Server size={13} />
                      {incident.service}
                    </span>
                  </div>

                  <span className="incident-date">
                    {new Date(incident.createdAt).toLocaleString()}
                  </span>
                </div>

                <h3 className="incident-title">{incident.title}</h3>
                <p className="incident-desc">{incident.description}</p>

                <div className="incident-footer">
                  <div className="quick-status">
                    <label htmlFor={`status-${incident._id}`}>Status:</label>
                    <select
                      id={`status-${incident._id}`}
                      value={incident.status}
                      onChange={(e) =>
                        handleQuickStatus(incident, e.target.value)
                      }
                    >
                      <option value="Open">Open</option>
                      <option value="Investigating">Investigating</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>

                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => openEditModal(incident)}
                    >
                      <Pencil size={15} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      className="btn-ghost danger"
                      onClick={() => handleDelete(incident._id)}
                    >
                      <Trash2 size={15} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <IncidentModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingIncident(null);
        }}
        onSave={handleSave}
        initialData={editingIncident}
        submitting={submitting}
      />
    </div>
  );
}