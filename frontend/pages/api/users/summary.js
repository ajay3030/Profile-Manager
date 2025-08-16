// pages/api/users/summary.js

export default async function handler(req, res) {
  // Only allow GET
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      message: 'Method not allowed',
    });
  }

  try {
    // 🔽 Step 1: Fetch all users from Express
    const usersRes = await fetch('http://localhost:5000/users');
    if (!usersRes.ok) throw new Error('Failed to fetch users');
    const usersData = await usersRes.json();
    const users = usersData.data || [];

    // 🔽 Step 2: Fetch all audit logs from Express
    const auditRes = await fetch('http://localhost:5000/audit');
    if (!auditRes.ok) throw new Error('Failed to fetch audit logs');
    const auditData = await auditRes.json();
    const auditLogs = auditData.data || [];

    // 🔽 Step 3: Calculate analytics

    // 1. Total Users
    const totalUsers = users.length;

    // 2. Recently Updated (in last 24 hours)
    const now = Date.now();
    const oneDayAgo = now - 24 * 60 * 60 * 1000; // 24 hours in milliseconds

    const recentlyUpdated = users.filter(user => {
      // Find if user has any audit log in last 24h
      return auditLogs.some(log => 
        log.userId === user.id && 
        new Date(log.timestamp).getTime() > oneDayAgo
      );
    }).length;

    // 3. Most Active User (most audit entries)
    const userActivity = {};

    auditLogs.forEach(log => {
      userActivity[log.userId] = (userActivity[log.userId] || 0) + 1;
    });

    let mostActiveUser = null;
    let maxEdits = 0;

    for (const userId in userActivity) {
      if (userActivity[userId] > maxEdits) {
        maxEdits = userActivity[userId];
        mostActiveUser = userId;
      }
    }

    // 🔽 Step 4: Send response
    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        recentlyUpdated,
        mostActiveUser: mostActiveUser ? mostActiveUser : 'N/A',
      },
    });
  } catch (error) {
    // 🔽 Step 5: Handle errors (Express down, network, etc.)
    console.error('Error in /api/users/summary:', error.message);
    res.status(502).json({
      success: false,
      message: 'Could not reach the Express server. Is it running?',
    });
  }
}