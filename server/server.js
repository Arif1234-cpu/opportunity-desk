import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

import scholarshipRoutes from './routes/scholarships.js';
import eligibilityRoutes from './routes/eligibility.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/user.js';
import adminRoutes from './routes/admin.js';
import { jsonStore } from './utils/jsonStore.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Auto-seed if database is currently empty
const currentCount = jsonStore.getScholarships({ includeTemplates: true }).length;
if (currentCount === 0) {
  console.log('[Server] Database is empty. Running initial seed synchronization...');
  import('./seed.js').catch(err => console.error('[Server Seed Error]:', err));
}

// API Routes
app.use('/api/scholarships', scholarshipRoutes);
app.use('/api/eligibility', eligibilityRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    platform: 'OpportunityDesk',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    scholarshipsLoaded: jsonStore.getScholarships({ includeTemplates: true }).length
  });
});

// Production static file serving if dist exists
const distPath = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.use((req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('[Server Error]:', err);
  res.status(500).json({ error: 'Internal server error: ' + err.message });
});

// app.listen(PORT, () => {
app.listen(PORT, '0.0.0.0', () => {
  console.log(`====================================================`);
  console.log(` OpportunityDesk API Server running on port ${PORT}`);
  console.log(` Health check: http://localhost:${PORT}/api/health`);
  console.log(` Total scholarships loaded: ${jsonStore.getScholarships({ includeTemplates: true }).length}`);
  console.log(`====================================================`);
});

export default app;
