import { prisma } from '../index';
import { Decimal } from '@prisma/client/runtime/library';

function parseTags(val: any): string[] {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') { try { return JSON.parse(val); } catch { return []; } }
  return [];
}

interface Placement {
  equipmentId: string;
  positionX: number;
  positionZ: number;
}

interface ValidationResult {
  valid: boolean;
  errors: { code: string; message: string }[];
  warnings: { code: string; message: string }[];
}

interface EquipmentData {
  id: string;
  name: string;
  width: Decimal;
  depth: Decimal;
  safetyGapLeft: Decimal;
  safetyGapRight: Decimal;
  safetyGapBack: Decimal;
  tags: string[];
  noAdjacentTags: string[];
  snapToWall: boolean;
  maxCount: number | null;
}

function toNum(d: Decimal): number {
  return Number(d);
}

interface Rect {
  x: number;
  z: number;
  w: number;
  d: number;
  name: string;
  tags: string[];
  noAdjacentTags: string[];
}

function rectsOverlap(a: Rect, b: Rect): boolean {
  return !(a.x + a.w <= b.x || b.x + b.w <= a.x || a.z + a.d <= b.z || b.z + b.d <= a.z);
}

function rectsAdjacent(a: Rect, b: Rect, threshold = 2): boolean {
  const xOverlap = !(a.x + a.w + threshold <= b.x || b.x + b.w + threshold <= a.x);
  const zOverlap = !(a.z + a.d + threshold <= b.z || b.z + b.d + threshold <= a.z);
  if (!xOverlap && !zOverlap) return false;
  const xDist = Math.max(0, Math.max(a.x, b.x) - Math.min(a.x + a.w, b.x + b.w));
  const zDist = Math.max(0, Math.max(a.z, b.z) - Math.min(a.z + a.d, b.z + b.d));
  return Math.max(xDist, zDist) <= threshold;
}

export async function validatePlacement(
  truckModelId: string,
  equipmentId: string,
  positionX: number,
  positionZ: number,
  existingPlacements: Placement[]
): Promise<ValidationResult> {
  const errors: { code: string; message: string }[] = [];
  const warnings: { code: string; message: string }[] = [];

  const truck = await prisma.truckModel.findUnique({ where: { id: truckModelId } });
  if (!truck) {
    errors.push({ code: 'TRUCK_NOT_FOUND', message: '车型不存在' });
    return { valid: false, errors, warnings };
  }

  const equipment = await prisma.equipment.findUnique({ where: { id: equipmentId } });
  if (!equipment) {
    errors.push({ code: 'EQUIPMENT_NOT_FOUND', message: '设备不存在' });
    return { valid: false, errors, warnings };
  }

  const allEquipmentIds = [...new Set([equipmentId, ...existingPlacements.map(p => p.equipmentId)])];
  const allEquipments = await prisma.equipment.findMany({ where: { id: { in: allEquipmentIds } } });
  const eqMap = new Map(allEquipments.map(e => [e.id, e]));

  const truckLength = toNum(truck.interiorLength);
  const truckWidth = toNum(truck.interiorWidth);

  // 构建当前设备矩形（含安全间距）
  const newRect: Rect = {
    x: positionX - toNum(equipment.safetyGapLeft),
    z: positionZ,
    w: toNum(equipment.width) + toNum(equipment.safetyGapLeft) + toNum(equipment.safetyGapRight),
    d: toNum(equipment.depth) + toNum(equipment.safetyGapBack),
    name: equipment.name,
    tags: parseTags(equipment.tags),
    noAdjacentTags: parseTags(equipment.noAdjacentTags),
  };

  // 边界检测
  if (positionX < 0 || positionZ < 0 ||
    positionX + toNum(equipment.width) > truckLength ||
    positionZ + toNum(equipment.depth) > truckWidth) {
    errors.push({ code: 'OUT_OF_BOUNDS', message: `${equipment.name} 超出车内空间边界` });
  }

  // 数量限制
  if (equipment.maxCount !== null) {
    const count = existingPlacements.filter(p => p.equipmentId === equipmentId).length + 1;
    if (count > equipment.maxCount) {
      errors.push({ code: 'MAX_COUNT_EXCEEDED', message: `${equipment.name} 最多放置 ${equipment.maxCount} 台` });
    }
  }

  // 线性空间累加
  let totalWidth = toNum(equipment.width) + toNum(equipment.safetyGapLeft) + toNum(equipment.safetyGapRight);
  for (const p of existingPlacements) {
    const eq = eqMap.get(p.equipmentId);
    if (eq) {
      totalWidth += toNum(eq.width) + toNum(eq.safetyGapLeft) + toNum(eq.safetyGapRight);
    }
  }
  if (totalWidth > truckLength) {
    errors.push({
      code: 'SPACE_EXCEEDED',
      message: `空间不足：需要 ${totalWidth.toFixed(0)}cm，仅有 ${truckLength.toFixed(0)}cm`,
    });
  }

  // 碰撞检测 + 相邻约束
  for (const p of existingPlacements) {
    const eq = eqMap.get(p.equipmentId);
    if (!eq) continue;
    const existRect: Rect = {
      x: p.positionX - toNum(eq.safetyGapLeft),
      z: p.positionZ,
      w: toNum(eq.width) + toNum(eq.safetyGapLeft) + toNum(eq.safetyGapRight),
      d: toNum(eq.depth) + toNum(eq.safetyGapBack),
      name: eq.name,
      tags: parseTags(eq.tags),
      noAdjacentTags: parseTags(eq.noAdjacentTags),
    };

    if (rectsOverlap(newRect, existRect)) {
      errors.push({ code: 'COLLISION', message: `与 ${eq.name} 发生碰撞（含安全间距）` });
    }

    if (rectsAdjacent(newRect, existRect)) {
      for (const tag of parseTags(equipment.noAdjacentTags)) {
        if (parseTags(eq.tags).includes(tag)) {
          warnings.push({
            code: 'ADJACENT_CONFLICT',
            message: `${equipment.name} 不宜紧贴 ${eq.name}（${tag} 冲突）`,
          });
        }
      }
      for (const tag of parseTags(eq.noAdjacentTags)) {
        if (parseTags(equipment.tags).includes(tag)) {
          warnings.push({
            code: 'ADJACENT_CONFLICT',
            message: `${eq.name} 不宜紧贴 ${equipment.name}（${tag} 冲突）`,
          });
        }
      }
    }
  }

  return { valid: errors.length === 0, errors, warnings };
}
