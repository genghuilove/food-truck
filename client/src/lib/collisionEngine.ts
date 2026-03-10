import type { PlacedEquipment } from '../stores/useConfigStore';

interface Rect {
  x: number; z: number; w: number; d: number;
  name: string; tags: string[]; noAdjacentTags: string[];
}

function toRect(eq: PlacedEquipment): Rect {
  return {
    x: eq.positionX - eq.safetyGapLeft,
    z: eq.positionZ,
    w: eq.width + eq.safetyGapLeft + eq.safetyGapRight,
    d: eq.depth + eq.safetyGapBack,
    name: eq.name,
    tags: eq.tags,
    noAdjacentTags: eq.noAdjacentTags,
  };
}

function rectsOverlap(a: Rect, b: Rect): boolean {
  return !(a.x + a.w <= b.x || b.x + b.w <= a.x || a.z + a.d <= b.z || b.z + b.d <= a.z);
}

function rectsAdjacent(a: Rect, b: Rect, threshold = 2): boolean {
  const xDist = Math.max(0, Math.max(a.x, b.x) - Math.min(a.x + a.w, b.x + b.w));
  const zDist = Math.max(0, Math.max(a.z, b.z) - Math.min(a.z + a.d, b.z + b.d));
  return Math.max(xDist, zDist) <= threshold;
}

export interface ValidationResult {
  valid: boolean;
  errors: { code: string; message: string }[];
  warnings: { code: string; message: string }[];
}

export function checkPlacement(
  newEq: PlacedEquipment,
  existingEqs: PlacedEquipment[],
  truckInterior: { length: number; width: number },
): ValidationResult {
  const errors: { code: string; message: string }[] = [];
  const warnings: { code: string; message: string }[] = [];
  const newRect = toRect(newEq);

  // 边界检测
  if (newEq.positionX < 0 || newEq.positionZ < 0 ||
    newEq.positionX + newEq.width > truckInterior.length ||
    newEq.positionZ + newEq.depth > truckInterior.width) {
    errors.push({ code: 'OUT_OF_BOUNDS', message: `${newEq.name} 超出车内空间` });
  }

  // 空间累加
  let totalWidth = newEq.width + newEq.safetyGapLeft + newEq.safetyGapRight;
  for (const eq of existingEqs) {
    totalWidth += eq.width + eq.safetyGapLeft + eq.safetyGapRight;
  }
  if (totalWidth > truckInterior.length) {
    errors.push({ code: 'SPACE_EXCEEDED', message: `空间不足：需要 ${totalWidth.toFixed(0)}cm，仅有 ${truckInterior.length}cm` });
  }

  // 碰撞 + 相邻约束
  for (const eq of existingEqs) {
    const existRect = toRect(eq);
    if (rectsOverlap(newRect, existRect)) {
      errors.push({ code: 'COLLISION', message: `与 ${eq.name} 发生碰撞` });
    }
    if (rectsAdjacent(newRect, existRect)) {
      for (const tag of newEq.noAdjacentTags) {
        if (eq.tags.includes(tag)) {
          warnings.push({ code: 'ADJACENT_CONFLICT', message: `${newEq.name} 不宜紧贴 ${eq.name}` });
        }
      }
      for (const tag of eq.noAdjacentTags) {
        if (newEq.tags.includes(tag)) {
          warnings.push({ code: 'ADJACENT_CONFLICT', message: `${eq.name} 不宜紧贴 ${newEq.name}` });
        }
      }
    }
  }

  return { valid: errors.length === 0, errors, warnings };
}
