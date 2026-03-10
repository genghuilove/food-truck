import { Router } from 'express';
import { prisma } from '../index';
import { parseEquipment, parseEquipments } from '../utils/parseEquipment';

export const equipmentRoutes = Router();

equipmentRoutes.get('/', async (_req, res) => {
  const equipments = await prisma.equipment.findMany({
    where: { isActive: true },
    include: { category: true },
    orderBy: { sortOrder: 'asc' },
  });
  res.json(parseEquipments(equipments));
});

equipmentRoutes.get('/:id', async (req, res) => {
  const equipment = await prisma.equipment.findUnique({
    where: { id: req.params.id },
    include: { category: true },
  });
  if (!equipment) return res.status(404).json({ error: '设备不存在' });
  res.json(parseEquipment(equipment));
});
