require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Basic Health Check Route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'VaultNotes Backend is running successfully!' });
});


//import notes routes
const notesRoutes =require('./routes/notes');
app.use('/api/notes',notesRoutes);

// Import Auth Routes
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);



// Start Server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});