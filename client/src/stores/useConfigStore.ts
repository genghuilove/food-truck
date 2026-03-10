import { create } from 'zustand';

export interface PlacedEquipment {
  instanceId: string;
  equipmentId: string;
  name: string;
  icon?: string;
  price: number;
  width: number;
  depth: number;
  height: number;
  safetyGapLeft: number;
  safetyGapRight: number;
  safetyGapBack: number;
  tags: string[];
  noAdjacentTags: string[];
  positionX: number;
  positionZ: number;
  rotationY: number;
  modelUrl: string;
}

interface ConfigState {
  // 选择的车型
  selectedTruckId: string | null;
  selectedTruckInterior: { length: number; width: number; height: number } | null;
  truckBasePrice: number;
  truckModelUrl: string | null;

  // 选择的颜色
  selectedColorId: string | null;
  selectedColorHex: string;
  colorPrice: number;

  // 已放置设备
  placedEquipments: PlacedEquipment[];

  // 拖拽状态
  draggingEquipmentId: string | null;
  dragPreviewValid: boolean;
  isDraggingEquipment: boolean;

  // 配置ID
  configurationId: string | null;

  // Actions
  setTruck: (id: string, interior: { length: number; width: number; height: number }, basePrice: number, modelUrl: string) => void;
  setColor: (id: string, hex: string, price: number) => void;
  addEquipment: (eq: PlacedEquipment) => void;
  removeEquipment: (instanceId: string) => void;
  updateEquipmentPosition: (instanceId: string, x: number, z: number) => void;
  setDragging: (id: string | null) => void;
  setDragPreviewValid: (valid: boolean) => void;
  setIsDraggingEquipment: (v: boolean) => void;
  setConfigurationId: (id: string) => void;
  clearAll: () => void;
  totalPrice: () => number;
  usedLength: () => number;
}

export const useConfigStore = create<ConfigState>((set, get) => ({
  selectedTruckId: null,
  selectedTruckInterior: null,
  truckBasePrice: 0,
  truckModelUrl: null,
  selectedColorId: null,
  selectedColorHex: '#FFFFFF',
  colorPrice: 0,
  placedEquipments: [],
  draggingEquipmentId: null,
  dragPreviewValid: true,
  isDraggingEquipment: false,
  configurationId: null,

  setTruck: (id, interior, basePrice, modelUrl) => set({
    selectedTruckId: id,
    selectedTruckInterior: interior,
    truckBasePrice: basePrice,
    truckModelUrl: modelUrl,
    placedEquipments: [],
  }),

  setColor: (id, hex, price) => set({
    selectedColorId: id,
    selectedColorHex: hex,
    colorPrice: price,
  }),

  addEquipment: (eq) => set((s) => ({
    placedEquipments: [...s.placedEquipments, eq],
  })),

  removeEquipment: (instanceId) => set((s) => ({
    placedEquipments: s.placedEquipments.filter((e) => e.instanceId !== instanceId),
  })),

  updateEquipmentPosition: (instanceId, x, z) => set((s) => ({
    placedEquipments: s.placedEquipments.map((e) =>
      e.instanceId === instanceId ? { ...e, positionX: x, positionZ: z } : e
    ),
  })),

  setDragging: (id) => set({ draggingEquipmentId: id }),
  setDragPreviewValid: (valid) => set({ dragPreviewValid: valid }),
  setIsDraggingEquipment: (v) => set({ isDraggingEquipment: v }),
  setConfigurationId: (id) => set({ configurationId: id }),

  clearAll: () => set({
    placedEquipments: [],
    configurationId: null,
  }),

  totalPrice: () => {
    const s = get();
    return s.truckBasePrice + s.colorPrice + s.placedEquipments.reduce((sum, e) => sum + e.price, 0);
  },

  usedLength: () => {
    const s = get();
    return s.placedEquipments.reduce((sum, e) => sum + e.width + e.safetyGapLeft + e.safetyGapRight, 0);
  },
}));
