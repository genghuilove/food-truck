import { Router } from 'express';
import { prisma } from '../index';

export const truckRoutes = Router();

truckRoutes.get('/', async (_req, res) => {
  const trucks = await prisma.truckModel.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: 'asc' },
  });
  res.json(trucks);
});

truckRoutes.get('/:id', async (req, res) => {
  const truck = await prisma.truckModel.findUnique({ where: { id: req.params.id } });
  if (!truck) return res.status(404).json({ error: '车型不存在' });
  res.json(truck);
});
