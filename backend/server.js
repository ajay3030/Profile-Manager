const express = require('express');
const cors = require('cors'); // npm install cors
const errorHandler = require('./middleware/errorHandler');
const userRoutes = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 5000;

// Built-in middleware
app.use(express.json({ extended: false }));

// CORS middleware - allow all origins (adjust in production)
app.use(cors({
  origin: true,
  credentials: true,
}));

// Mount routes
app.use(userRoutes);

// Catch 404 on undefined routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Express server running on http://localhost:${PORT}`);
});

module.exports = app;