import { Router } from 'express';
import { prisma } from '../index';

export const colorRoutes = Router();

colorRoutes.get('/', async (_req, res) => {
  const colors = await prisma.bodyColor.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
  });
  res.json(colors);
});
