// pages/index.js
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function Home() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);

  // Load users and summary on component mount
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const res = await fetch('http://localhost:5000/users');
        if (!res.ok) throw new Error('Failed to load users');
        const data = await res.json();
        setUsers(data.data || []);
      } catch (err) {
        console.error('Error loading users:', err);
      } finally {
        setLoading(false);
      }
    };

    const loadSummary = async () => {
      try {
        const res = await fetch('/api/users/summary');
        if (!res.ok) throw new Error('Failed to load summary');
        const data = await res.json();
        setSummary(data.data);
      } catch (err) {
        console.error('Error loading summary:', err);
      }
    };

    loadUsers();
    loadSummary();
  }, []);

  return (
    <div style={containerStyle}>
      <h1>User Management</h1>

      {/* Create New User Button */}
      <Link href="/new-user">
        <button style={primaryButton}>+ Create New User</button>
      </Link>

      {/* User Table */}
      {loading ? (
        <p style={loadingStyle}>Loading users...</p>
      ) : users.length === 0 ? (
        <p>No users found. Create one!</p>
      ) : (
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>ID</th>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>Email</th>
              <th style={thStyle}>Phone</th>
              <th style={thStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td style={tdStyle}>{user.id}</td>
                <td style={tdStyle}>{user.name}</td>
                <td style={tdStyle}>{user.email}</td>
                <td style={tdStyle}>{user.phone || '-'}</td>
                <td style={tdStyle}>
                  <Link href={`/profile/${user.id}`}>
                    <button style={viewButton}>View Profile</button>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Analytics Dashboard */}
      {summary && (
        <div style={analyticsCard}>
          <h2>📊 System Analytics</h2>
          <div style={statsGrid}>
            <div style={statBox}>
              <h3>Total Users</h3>
              <p style={statNumber}>{summary.totalUsers}</p>
            </div>
            <div style={statBox}>
              <h3>Updated (24h)</h3>
              <p style={statNumber}>{summary.recentlyUpdated}</p>
            </div>
            <div style={statBox}>
              <h3>Most Active User</h3>
              <p style={statNumber}>{summary.mostActiveUser}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ✅ STYLES (All as JavaScript objects)
const containerStyle = {
  padding: '20px',
  fontFamily: 'Arial, sans-serif',
  maxWidth: '1200px',
  margin: '0 auto',
};

const primaryButton = {
  padding: '10px 16px',
  backgroundColor: '#0070f3',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
  fontSize: '14px',
  marginBottom: '20px',
};

const loadingStyle = {
  color: '#555',
  fontStyle: 'italic',
};

const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse',
  marginTop: '10px',
  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
};

const thStyle = {
  border: '1px solid #ddd',
  padding: '12px',
  textAlign: 'left',
  backgroundColor: '#f5f5f5',
  fontWeight: 'bold',
  color: '#333',
};

const tdStyle = {
  border: '1px solid #ddd',
  padding: '12px',
  textAlign: 'left',
  backgroundColor: '#fff',
  verticalAlign: 'top',
};

const viewButton = {
  padding: '6px 12px',
  backgroundColor: '#2e7d32',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
  fontSize: '13px',
};

const analyticsCard = {
  marginTop: '30px',
  padding: '20px',
  backgroundColor: '#f8f9fa',
  borderRadius: '8px',
  border: '1px solid #eee',
  boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
};

const statsGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: '20px',
  marginTop: '15px',
};

const statBox = {
  textAlign: 'center',
  padding: '16px',
  backgroundColor: 'white',
  borderRadius: '8px',
  border: '1px solid #e0e0e0',
  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
};

const statNumber = {
  fontSize: '24px',
  fontWeight: 'bold',
  color: '#0070f3',
  margin: '8px 0 0 0',
};