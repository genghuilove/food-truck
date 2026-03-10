import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // 管理员
  const adminHash = await bcrypt.hash('admin123', 10);
  await prisma.adminUser.upsert({
    where: { username: 'admin' },
    update: {},
    create: { username: 'admin', passwordHash: adminHash, role: 'admin' },
  });

  // 车型
  const trucks = [
    { name: '紧凑型 3m', slug: 'compact-3m', interiorLength: 280, interiorWidth: 180, interiorHeight: 200, basePrice: 8800000, modelUrl: '/models/trucks/compact-3m.glb', sortOrder: 1 },
    { name: '标准型 4m', slug: 'standard-4m', interiorLength: 380, interiorWidth: 200, interiorHeight: 210, basePrice: 12800000, modelUrl: '/models/trucks/standard-4m.glb', sortOrder: 2 },
    { name: '加长型 5m', slug: 'extended-5m', interiorLength: 480, interiorWidth: 210, interiorHeight: 220, basePrice: 16800000, modelUrl: '/models/trucks/extended-5m.glb', sortOrder: 3 },
  ];
  for (const t of trucks) {
    await prisma.truckModel.upsert({
      where: { slug: t.slug },
      update: {},
      create: t,
    });
  }

  // 车身颜色
  const colors = [
    { name: '经典白', hexCode: '#FFFFFF', price: 0, sortOrder: 1 },
    { name: '哑光黑', hexCode: '#222222', price: 200000, sortOrder: 2 },
    { name: '中国红', hexCode: '#CC0000', price: 300000, sortOrder: 3 },
    { name: '天空蓝', hexCode: '#4A90D9', price: 250000, sortOrder: 4 },
    { name: '薄荷绿', hexCode: '#3EB489', price: 250000, sortOrder: 5 },
    { name: '日落橙', hexCode: '#FF6B35', price: 300000, sortOrder: 6 },
  ];
  for (const c of colors) {
    await prisma.bodyColor.upsert({
      where: { hexCode: c.hexCode },
      update: {},
      create: c,
    });
  }

  // 设备分类
  const catData = [
    { name: '烤制设备', icon: '🔥', sortOrder: 1 },
    { name: '油炸设备', icon: '🍟', sortOrder: 2 },
    { name: '蒸煮设备', icon: '♨️', sortOrder: 3 },
    { name: '冷藏设备', icon: '❄️', sortOrder: 4 },
    { name: '水电系统', icon: '💧', sortOrder: 5 },
    { name: '操作台面', icon: '🔧', sortOrder: 6 },
  ];
  const categories: any[] = [];
  for (const c of catData) {
    const cat = await prisma.equipmentCategory.upsert({
      where: { name: c.name },
      update: {},
      create: c,
    });
    categories.push(cat);
  }

  // 设备 (tags 存为 JSON 字符串)
  const equipments = [
    {
      categoryId: categories[0].id, name: '商用燃气扒炉', brand: '汇利', icon: '🥩',
      price: 350000, width: 60, depth: 60, height: 80,
      safetyGapLeft: 5, safetyGapRight: 5, safetyGapBack: 10,
      tags: JSON.stringify(['heat', 'electric']), noAdjacentTags: JSON.stringify(['cool']),
      snapToWall: true, modelUrl: '/models/equipments/griddle.glb', sortOrder: 1,
      specs: JSON.stringify({ power: '天然气', weight: '35kg' }),
    },
    {
      categoryId: categories[0].id, name: '双层烤箱', brand: '乐创', icon: '🍕',
      price: 580000, width: 60, depth: 55, height: 120,
      safetyGapLeft: 8, safetyGapRight: 8, safetyGapBack: 15,
      tags: JSON.stringify(['heat', 'electric']), noAdjacentTags: JSON.stringify(['cool']),
      snapToWall: true, modelUrl: '/models/equipments/oven.glb', sortOrder: 2,
      specs: JSON.stringify({ power: '380V/6kW', weight: '65kg' }),
    },
    {
      categoryId: categories[1].id, name: '双缸油炸炉', brand: '汇利', icon: '🍟',
      price: 280000, width: 56, depth: 45, height: 80,
      safetyGapLeft: 10, safetyGapRight: 10, safetyGapBack: 10,
      tags: JSON.stringify(['heat', 'electric']), noAdjacentTags: JSON.stringify(['cool']),
      snapToWall: true, modelUrl: '/models/equipments/fryer.glb', sortOrder: 3,
      specs: JSON.stringify({ power: '220V/5kW', weight: '25kg' }),
    },
    {
      categoryId: categories[1].id, name: '单缸油炸炉', brand: '汇利', icon: '🍗',
      price: 180000, width: 30, depth: 45, height: 80,
      safetyGapLeft: 8, safetyGapRight: 8, safetyGapBack: 10,
      tags: JSON.stringify(['heat', 'electric']), noAdjacentTags: JSON.stringify(['cool']),
      snapToWall: true, modelUrl: '/models/equipments/fryer-single.glb', sortOrder: 4,
      specs: JSON.stringify({ power: '220V/3kW', weight: '15kg' }),
    },
    {
      categoryId: categories[2].id, name: '蒸包炉', brand: '美厨', icon: '🥟',
      price: 220000, width: 45, depth: 45, height: 90,
      safetyGapLeft: 5, safetyGapRight: 5, safetyGapBack: 10,
      tags: JSON.stringify(['heat', 'water']), noAdjacentTags: JSON.stringify([]),
      snapToWall: true, modelUrl: '/models/equipments/steamer.glb', sortOrder: 5,
      specs: JSON.stringify({ power: '220V/3kW', weight: '30kg' }),
    },
    {
      categoryId: categories[2].id, name: '煮面炉', brand: '乐创', icon: '🍜',
      price: 260000, width: 45, depth: 60, height: 80,
      safetyGapLeft: 5, safetyGapRight: 5, safetyGapBack: 10,
      tags: JSON.stringify(['heat', 'water']), noAdjacentTags: JSON.stringify([]),
      snapToWall: true, modelUrl: '/models/equipments/noodle-cooker.glb', sortOrder: 6,
      specs: JSON.stringify({ power: '天然气', weight: '28kg' }),
    },
    {
      categoryId: categories[3].id, name: '商用冰柜', brand: '星星', icon: '🧊',
      price: 320000, width: 70, depth: 55, height: 85,
      safetyGapLeft: 5, safetyGapRight: 5, safetyGapBack: 15,
      tags: JSON.stringify(['cool', 'electric']), noAdjacentTags: JSON.stringify(['heat']),
      snapToWall: true, modelUrl: '/models/equipments/freezer.glb', sortOrder: 7,
      specs: JSON.stringify({ power: '220V/150W', weight: '50kg', capacity: '200L' }),
    },
    {
      categoryId: categories[3].id, name: '双门冷藏柜', brand: '星星', icon: '❄️',
      price: 450000, width: 80, depth: 60, height: 180,
      safetyGapLeft: 5, safetyGapRight: 5, safetyGapBack: 15,
      tags: JSON.stringify(['cool', 'electric']), noAdjacentTags: JSON.stringify(['heat']),
      snapToWall: true, modelUrl: '/models/equipments/refrigerator.glb', sortOrder: 8,
      specs: JSON.stringify({ power: '220V/200W', weight: '80kg', capacity: '500L' }),
    },
    {
      categoryId: categories[4].id, name: '水槽工作台', brand: '通用', icon: '🚰',
      price: 180000, width: 60, depth: 55, height: 80,
      safetyGapLeft: 3, safetyGapRight: 3, safetyGapBack: 5,
      tags: JSON.stringify(['water']), noAdjacentTags: JSON.stringify(['electric']),
      snapToWall: true, modelUrl: '/models/equipments/sink.glb', sortOrder: 9,
      specs: JSON.stringify({ weight: '20kg' }),
    },
    {
      categoryId: categories[5].id, name: '不锈钢工作台', brand: '通用', icon: '🔧',
      price: 120000, width: 80, depth: 55, height: 80,
      safetyGapLeft: 0, safetyGapRight: 0, safetyGapBack: 0,
      tags: JSON.stringify([]), noAdjacentTags: JSON.stringify([]),
      snapToWall: false, modelUrl: '/models/equipments/worktable.glb', sortOrder: 10,
      specs: JSON.stringify({ weight: '15kg' }),
    },
  ];
  for (const eq of equipments) {
    await prisma.equipment.upsert({
      where: { name: eq.name },
      update: {},
      create: eq,
    });
  }

  console.log('Seed completed successfully!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
