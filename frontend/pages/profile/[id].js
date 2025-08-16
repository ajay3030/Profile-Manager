// pages/profile/[id].js
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from "next/link";


export default function UserProfile() {
  const router = useRouter();
  const { id } = router.query;

  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [auditTrail, setAuditTrail] = useState([]); // ✅ Fixed: Added state

  // Load user and audit trail when ID changes
  useEffect(() => {
    if (!id) return;
    
    const loadData = async () => {
      setLoading(true);
      await fetchUser();
      await fetchAudit(); // ✅ Call fetchAudit
      setLoading(false);
    };

    loadData();
  }, [id]);

  const fetchUser = async () => {
    try {
      const res = await fetch(`http://localhost:5000/users/${id}`);
      if (!res.ok) throw new Error('User not found');
      const data = await res.json();
      setUser(data.data);
      setFormData(data.data);
    } catch (err) {
      setMessage(err.message);
    }
  };

  const fetchAudit = async () => {
    try {
      const res = await fetch(`http://localhost:5000/users/${id}/audit`);
      if (!res.ok) throw new Error('Failed to load audit trail');
      const data = await res.json();
      setAuditTrail(data.data || []);
    } catch (err) {
      console.error('Audit load error:', err);
      // Optionally: setMessage(`Could not load audit: ${err.message}`);
    }
  };

  // Real-time validation
  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email is not valid';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error on change
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSubmitting(true);
    setMessage('');
    try {
      const res = await fetch(`http://localhost:5000/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error('Save failed');
      const updated = await res.json();
      setUser(updated.data);
      setEditMode(false);
      // ✅ After save, refresh audit trail to show new change
      await fetchAudit();
      setMessage('Profile updated successfully!');
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!user) return <div>User not found.</div>;

  return (
    <div style={containerStyle}>
      <h1>Profile: {formData.name}</h1>
      {message && <div style={messageStyle(message)}>{message}</div>}

    <Link href="/" style={backButtonContainer}>
      ← Back to Dashboard
    </Link>
      {/* Profile Form */}
      <div style={cardStyle}>
        <div style={headerStyle}>
          <h2>User Profile</h2>
          {!editMode ? (
            <button onClick={() => setEditMode(true)} style={editButton}>Edit</button>
          ) : (
            <>
              <button onClick={handleSave} disabled={submitting} style={saveButton}>
                {submitting ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={() => {
                  setEditMode(false);
                  setFormData(user);
                  setMessage('');
                }}
                style={cancelButton}
              >
                Cancel
              </button>
            </>
          )}
        </div>

        <form style={formStyle} onSubmit={(e) => e.preventDefault()}>
          <div style={fieldStyle}>
            <label>Name *</label>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              disabled={!editMode}
              style={inputStyle(!!errors.name)}
            />
            {errors.name && <span style={errorStyle}>{errors.name}</span>}
          </div>

          <div style={fieldStyle}>
            <label>Email *</label>
            <input
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              disabled={!editMode}
              style={inputStyle(!!errors.email)}
            />
            {errors.email && <span style={errorStyle}>{errors.email}</span>}
          </div>

          <div style={fieldStyle}>
            <label>Phone</label>
            <input
              name="phone"
              value={formData.phone || ''}
              onChange={handleChange}
              disabled={!editMode}
              style={inputStyle()}
            />
          </div>
        </form>
      </div>

      {/* Audit Trail */}
      {auditTrail.length > 0 && (
        <div style={cardStyle}>
          <h2>Audit Trail</h2>
          <div style={timelineStyle}>
            {auditTrail.map((log, index) => (
              <div key={index} style={timelineItemStyle}>
                <div style={timelineDot}></div>
                <div style={timelineContent}>
                  <strong>{new Date(log.timestamp).toLocaleString()}</strong>
                  <div>
                    <code>{log.field}</code> changed from "{log.oldValue ?? 'null'}" to "{log.newValue ?? 'null'}"
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// --- STYLES ---
const containerStyle = { padding: '20px', fontFamily: 'Arial, sans-serif' };
const cardStyle = { border: '1px solid #ddd', borderRadius: '8px', padding: '20px', marginBottom: '20px' };
const headerStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' };
const formStyle = { display: 'grid', gap: '15px' };
const fieldStyle = { display: 'flex', flexDirection: 'column' };
const inputStyle = (hasError) => ({
  padding: '10px',
  border: hasError ? '1px solid red' : '1px solid #ccc',
  borderRadius: '4px',
  fontSize: '14px',
});
const errorStyle = { color: 'red', fontSize: '12px', marginTop: '4px' };
const messageStyle = (msg) => ({
  padding: '10px',
  marginBottom: '10px',
  borderRadius: '4px',
  backgroundColor: msg.includes('Error') ? '#ffebee' : '#e8f5e8',
  color: msg.includes('Error') ? '#c62828' : '#2e7d32',
});
const editButton = { padding: '8px 16px', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '4px' };
const saveButton = { ...editButton, marginRight: '10px' };
const cancelButton = { padding: '8px 16px', backgroundColor: '#9e9e9e', color: 'white', border: 'none', borderRadius: '4px' };

// Audit Trail Styles
const timelineStyle = { position: 'relative', marginLeft: '20px' };
const timelineItemStyle = { display: 'flex', marginBottom: '15px' };
const timelineDot = {
  width: '12px',
  height: '12px',
  borderRadius: '50%',
  backgroundColor: '#0070f3',
  marginRight: '10px',
  flexShrink: 0,
  marginTop: '8px',
};
const timelineContent = { flex: 1 };

const backButtonContainer = {
  display: 'inline-block',
  margin: '10px 0 20px',
  padding: '8px 12px',
  backgroundColor: '#555',
  color: 'white',
  textDecoration: 'none',
  borderRadius: '4px',
  fontSize: '14px',
  width: 'fit-content',
};

