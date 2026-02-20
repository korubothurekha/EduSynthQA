import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import qaRoutes from './routes/qaRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Routes
app.use('/api/qa', qaRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'EduSynthQA Server is running' });
});

app.listen(PORT, () => {
  console.log(`🚀 EduSynthQA Server running on http://localhost:${PORT}`);
});


