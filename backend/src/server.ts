import dotenv from 'dotenv';
dotenv.config(); // 👈 IMPORTANT: This must be the very first line!

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import path from 'path';
import formRoutes from './routes/formRoutes';
import { seedDefaultForms } from './controllers/formController';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded files statically so frontend can view them
// (Adjusts path based on where the server file is located)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Database Connection
// ❌ NEVER hardcode your password here. We use the variable from .env
const MONGO_URI = process.env.MONGO_URI || '';

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log("✅ MongoDB Atlas Connected");
    
    // AUTO-SEED: Check and create default forms immediately on startup
    await seedDefaultForms(); 
  })
  .catch(err => {
    console.error("❌ Database Connection Failed:");
    console.error(err);
  });

// Routes
app.use('/api/forms', formRoutes);

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));