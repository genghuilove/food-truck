import { Router } from 'express';
import { prisma } from '../index';

export const categoryRoutes = Router();

categoryRoutes.get('/', async (_req, res) => {
  const categories = await prisma.equipmentCategory.findMany({
    orderBy: { sortOrder: 'asc' },
  });
  res.json(categories);
});
