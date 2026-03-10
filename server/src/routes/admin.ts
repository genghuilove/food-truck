import { Router } from 'express';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import path from 'path';
import { v4 as uuid } from 'uuid';
import { prisma } from '../index';
import { authMiddleware, signToken, AuthRequest } from '../middleware/auth';
import { parseEquipments } from '../utils/parseEquipment';

export const adminRoutes = Router();

// 文件上传配置
const storage = multer.diskStorage({
  destination: path.join(__dirname, '../../uploads/models'),
  filename: (_req, file, cb) => {
    cb(null, `${uuid()}${path.extname(file.originalname)}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (['.glb', '.gltf'].includes(ext)) cb(null, true);
    else cb(new Error('仅支持 .glb/.gltf 格式'));
  },
});

// ===== 登录 =====
adminRoutes.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await prisma.adminUser.findUnique({ where: { username } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: '用户名或密码错误' });
  }
  const token = signToken(user.id, user.role);
  res.json({ token, user: { id: user.id, username: user.username, role: user.role, createdAt: user.createdAt } });
});

// 以下接口都需要认证
adminRoutes.use(authMiddleware);

// ===== 设备管理 =====
adminRoutes.get('/equipments', async (_req, res) => {
  const equipments = await prisma.equipment.findMany({
    include: { category: true },
    orderBy: { sortOrder: 'asc' },
  });
  res.json(parseEquipments(equipments));
});

adminRoutes.post('/equipments', async (req, res) => {
  const data = { ...req.body };
  if (Array.isArray(data.tags)) data.tags = JSON.stringify(data.tags);
  if (Array.isArray(data.noAdjacentTags)) data.noAdjacentTags = JSON.stringify(data.noAdjacentTags);
  if (typeof data.specs === 'object' && data.specs !== null) data.specs = JSON.stringify(data.specs);
  const equipment = await prisma.equipment.create({ data });
  res.json(equipment);
});

adminRoutes.put('/equipments/:id', async (req, res) => {
  const data = { ...req.body };
  if (Array.isArray(data.tags)) data.tags = JSON.stringify(data.tags);
  if (Array.isArray(data.noAdjacentTags)) data.noAdjacentTags = JSON.stringify(data.noAdjacentTags);
  if (typeof data.specs === 'object' && data.specs !== null) data.specs = JSON.stringify(data.specs);
  const equipment = await prisma.equipment.update({
    where: { id: req.params.id },
    data,
  });
  res.json(equipment);
});

adminRoutes.delete('/equipments/:id', async (req, res) => {
  await prisma.equipment.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

adminRoutes.post('/equipments/:id/upload-model', upload.single('model'), async (req: any, res) => {
  if (!req.file) return res.status(400).json({ error: '未上传文件' });
  const modelUrl = `/uploads/models/${req.file.filename}`;
  const equipment = await prisma.equipment.update({
    where: { id: req.params.id },
    data: { modelUrl },
  });
  res.json({ modelUrl, equipment });
});

adminRoutes.post('/trucks/:id/upload-model', upload.single('model'), async (req: any, res) => {
  if (!req.file) return res.status(400).json({ error: '未上传文件' });
  const modelUrl = `/uploads/models/${req.file.filename}`;
  const truck = await prisma.truckModel.update({
    where: { id: req.params.id },
    data: { modelUrl },
  });
  res.json({ modelUrl, truck });
});

// ===== 车型管理 =====
adminRoutes.get('/trucks', async (_req, res) => {
  const trucks = await prisma.truckModel.findMany({ orderBy: { sortOrder: 'asc' } });
  res.json(trucks);
});

adminRoutes.post('/trucks', async (req, res) => {
  const truck = await prisma.truckModel.create({ data: req.body });
  res.json(truck);
});

adminRoutes.put('/trucks/:id', async (req, res) => {
  const truck = await prisma.truckModel.update({
    where: { id: req.params.id },
    data: req.body,
  });
  res.json(truck);
});

// ===== 颜色管理 =====
adminRoutes.get('/colors', async (_req, res) => {
  const colors = await prisma.bodyColor.findMany({ orderBy: { sortOrder: 'asc' } });
  res.json(colors);
});

adminRoutes.post('/colors', async (req, res) => {
  const color = await prisma.bodyColor.create({ data: req.body });
  res.json(color);
});

adminRoutes.put('/colors/:id', async (req, res) => {
  const color = await prisma.bodyColor.update({
    where: { id: req.params.id },
    data: req.body,
  });
  res.json(color);
});

// ===== 订单管理 =====
adminRoutes.get('/configurations', async (req, res) => {
  const { status } = req.query;
  const where = status ? { status: status as string } : {};
  const configs = await prisma.configuration.findMany({
    where,
    include: { truckModel: true, color: true, items: { include: { equipment: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(configs);
});

adminRoutes.put('/configurations/:id/status', async (req, res) => {
  const { status, notes } = req.body;
  const config = await prisma.configuration.update({
    where: { id: req.params.id },
    data: { status, ...(notes !== undefined ? { notes } : {}) },
  });
  res.json(config);
});

// ===== 仪表盘 =====
adminRoutes.get('/dashboard', async (_req: AuthRequest, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  const [todayConfigs, monthlySubmissions, allConfigs, topItems] = await Promise.all([
    prisma.configuration.count({ where: { createdAt: { gte: today } } }),
    prisma.configuration.count({ where: { status: 'submitted', createdAt: { gte: monthStart } } }),
    prisma.configuration.findMany({
      select: { totalPrice: true, truckModelId: true, truckModel: { select: { name: true } } },
    }),
    prisma.configurationItem.groupBy({
      by: ['equipmentId'],
      _count: { equipmentId: true },
      orderBy: { _count: { equipmentId: 'desc' } },
      take: 5,
    }),
  ]);

  const topEquipmentIds = topItems.map(t => t.equipmentId);
  const topEquipments = await prisma.equipment.findMany({
    where: { id: { in: topEquipmentIds } },
    select: { id: true, name: true },
  });
  const eqNameMap = new Map(topEquipments.map(e => [e.id, e.name]));

  const avgPrice = allConfigs.length > 0
    ? Math.round(allConfigs.reduce((s, c) => s + c.totalPrice, 0) / allConfigs.length)
    : 0;

  const truckDist = new Map<string, number>();
  allConfigs.forEach(c => {
    const name = c.truckModel.name;
    truckDist.set(name, (truckDist.get(name) || 0) + 1);
  });

  res.json({
    todayConfigurations: todayConfigs,
    monthlySubmissions,
    topEquipments: topItems.map(t => ({ name: eqNameMap.get(t.equipmentId) || '', count: t._count.equipmentId })),
    averagePrice: avgPrice,
    truckDistribution: Array.from(truckDist.entries()).map(([name, count]) => ({ name, count })),
  });
});
