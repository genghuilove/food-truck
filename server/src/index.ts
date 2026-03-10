import express from 'express';
import cors from 'cors';
import path from 'path';
import { PrismaClient } from '@prisma/client';
import { truckRoutes } from './routes/trucks';
import { equipmentRoutes } from './routes/equipments';
import { categoryRoutes } from './routes/categories';
import { colorRoutes } from './routes/colors';
import { configurationRoutes } from './routes/configurations';
import { adminRoutes } from './routes/admin';
import { validationRoutes } from './routes/validation';

export const prisma = new PrismaClient();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use('/models', express.static(path.join(__dirname, '../public/models')));

// 前台 API
app.use('/api/trucks', truckRoutes);
app.use('/api/equipments', equipmentRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/colors', colorRoutes);
app.use('/api/configurations', configurationRoutes);
app.use('/api', validationRoutes);

// 后台管理 API
app.use('/api/admin', adminRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
