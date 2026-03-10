import { Router } from 'express';
import { prisma } from '../index';

export const configurationRoutes = Router();

configurationRoutes.post('/', async (req, res) => {
  const { sessionId, truckModelId, colorId, totalPrice, items } = req.body;
  const config = await prisma.configuration.create({
    data: {
      sessionId,
      truckModelId,
      colorId,
      totalPrice,
      status: 'draft',
      items: {
        create: items?.map((item: any) => ({
          equipmentId: item.equipmentId,
          positionX: item.positionX,
          positionZ: item.positionZ,
          rotationY: item.rotationY || 0,
          priceAtTime: item.priceAtTime,
        })) || [],
      },
    },
    include: { items: { include: { equipment: true } }, truckModel: true, color: true },
  });
  res.json(config);
});

configurationRoutes.put('/:id', async (req, res) => {
  const { truckModelId, colorId, totalPrice, items } = req.body;
  // 先删除旧的 items
  await prisma.configurationItem.deleteMany({ where: { configurationId: req.params.id } });
  const config = await prisma.configuration.update({
    where: { id: req.params.id },
    data: {
      truckModelId,
      colorId,
      totalPrice,
      items: {
        create: items?.map((item: any) => ({
          equipmentId: item.equipmentId,
          positionX: item.positionX,
          positionZ: item.positionZ,
          rotationY: item.rotationY || 0,
          priceAtTime: item.priceAtTime,
        })) || [],
      },
    },
    include: { items: { include: { equipment: true } }, truckModel: true, color: true },
  });
  res.json(config);
});

configurationRoutes.get('/:id', async (req, res) => {
  const config = await prisma.configuration.findUnique({
    where: { id: req.params.id },
    include: { items: { include: { equipment: true } }, truckModel: true, color: true },
  });
  if (!config) return res.status(404).json({ error: '配置方案不存在' });
  res.json(config);
});

configurationRoutes.post('/:id/submit', async (req, res) => {
  const { customerName, customerPhone, customerEmail, notes } = req.body;
  const config = await prisma.configuration.update({
    where: { id: req.params.id },
    data: { status: 'submitted', customerName, customerPhone, customerEmail, notes },
    include: { items: { include: { equipment: true } }, truckModel: true, color: true },
  });
  res.json(config);
});
