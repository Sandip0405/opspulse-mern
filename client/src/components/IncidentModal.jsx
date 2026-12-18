import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const EMPTY_FORM = {
  title: '',
  service: '',
  severity: 'Medium',
  status: 'Open',
  description: '',
};

export default function IncidentModal({
  isOpen,
  onClose,
  onSave,
  initialData,
  submitting,
}) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (initialData) {
      setForm({
        title: initialData.title || '',
        service: initialData.service || '',
        severity: initialData.severity || 'Medium',
        status: initialData.status || 'Open',
        description: initialData.description || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{initialData ? 'Edit Incident' : 'Report New Incident'}</h2>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="field">
            <label htmlFor="title">Incident Title</label>
            <input
              id="title"
              name="title"
              type="text"
              placeholder="e.g., High API latency in Mumbai region"
              maxLength={120}
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="service">Affected Service</label>
            <input
              id="service"
              name="service"
              type="text"
              placeholder="e.g., Auth Service, Payment Gateway, MongoDB"
              value={form.service}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-row">
            <div className="field">
              <label htmlFor="severity">Severity</label>
              <select
                id="severity"
                name="severity"
                value={form.severity}
                onChange={handleChange}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="Open">Open</option>
                <option value="Investigating">Investigating</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="description">Description &amp; Impact</label>
            <textarea
              id="description"
              name="description"
              rows={4}
              placeholder="Describe root cause symptoms, affected endpoints, or mitigation steps..."
              value={form.description}
              onChange={handleChange}
              required
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting
                ? 'Saving...'
                : initialData
                ? 'Save Changes'
                : 'Create Incident'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}