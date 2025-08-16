// pages/new-user.js
import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from "next/link";

export default function CreateUser() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  // Real-time validation
  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setMessage('');
    try {
      const res = await fetch('http://localhost:5000/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || 'Failed to create user');
      }

      // ✅ Success: Redirect to new user's profile
      const newUserId = result.data.id;
      setMessage(`User created successfully! Redirecting...`);
      setTimeout(() => {
        router.push(`/profile/${newUserId}`);
      }, 1000);
    } catch (err) {
      setMessage(`Error: ${err.message}`);
      setSubmitting(false);
    }
  };

  return (
    <div style={containerStyle}>
      <h1>Create New User</h1>
      {message ? (
        <div style={message.includes('Error') ? errorMsgStyle : successMsgStyle}>
          {message}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} style={formStyle}>
        <div style={fieldStyle}>
          <label>Name *</label>
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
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
            style={inputStyle(!!errors.email)}
          />
          {errors.email && <span style={errorStyle}>{errors.email}</span>}
        </div>

        <div style={fieldStyle}>
          <label>Phone</label>
          <input
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            style={inputStyle()}
          />
        </div>

        <div style={buttonGroup}>
          <Link href="/" style={cancelButton}>
            Go to Dashboard
            </Link>
          <button
            type="submit"
            style={submitButton}
            disabled={submitting}
          >
            {submitting ? 'Creating...' : 'Create User'}
          </button>
        </div>
      </form>
    </div>
  );
}

// --- STYLES ---
const containerStyle = {
  padding: '20px',
  fontFamily: 'Arial, sans-serif',
  maxWidth: '600px',
  margin: '0 auto',
};

const formStyle = {
  display: 'grid',
  gap: '15px',
  marginTop: '10px',
};

const fieldStyle = {
  display: 'flex',
  flexDirection: 'column',
};

const inputStyle = (hasError) => ({
  padding: '10px',
  border: hasError ? '1px solid red' : '1px solid #ccc',
  borderRadius: '4px',
  fontSize: '14px',
});

const errorStyle = {
  color: 'red',
  fontSize: '12px',
  marginTop: '4px',
};

const successMsgStyle = {
  padding: '10px',
  marginBottom: '15px',
  backgroundColor: '#e8f5e8',
  color: '#2e7d32',
  borderRadius: '4px',
};

const errorMsgStyle = {
  padding: '10px',
  marginBottom: '15px',
  backgroundColor: '#ffebee',
  color: '#c62828',
  borderRadius: '4px',
};

const buttonGroup = {
  display: 'flex',
  gap: '10px',
  marginTop: '20px',
  justifyContent: 'flex-end',
};

const cancelButton = {
  padding: '8px 16px',
  backgroundColor: '#9e9e9e',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
};

const submitButton = {
  padding: '8px 16px',
  backgroundColor: '#0070f3',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
};