// ===== 车型 =====
export interface TruckModel {
  id: string;
  name: string;
  slug: string;
  interiorLength: number; // cm
  interiorWidth: number;  // cm
  interiorHeight: number; // cm
  basePrice: number;      // 分
  modelUrl: string;
  thumbnailUrl?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

// ===== 设备分类 =====
export interface EquipmentCategory {
  id: string;
  name: string;
  icon?: string;
  sortOrder: number;
}

// ===== 设备 =====
export interface Equipment {
  id: string;
  categoryId: string;
  category?: EquipmentCategory;
  name: string;
  brand?: string;
  modelNumber?: string;
  icon?: string;
  price: number; // 分
  width: number; // cm
  depth: number;
  height: number;
  safetyGapLeft: number;
  safetyGapRight: number;
  safetyGapBack: number;
  tags: string[];
  noAdjacentTags: string[];
  snapToWall: boolean;
  maxCount?: number;
  modelUrl: string;
  thumbnailUrl?: string;
  description?: string;
  specs?: Record<string, string>;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

// ===== 车身颜色 =====
export interface BodyColor {
  id: string;
  name: string;
  hexCode: string;
  price: number; // 分
  isActive: boolean;
  sortOrder: number;
}

// ===== 配置方案 =====
export type ConfigurationStatus = 'draft' | 'submitted' | 'confirmed';

export interface Configuration {
  id: string;
  sessionId: string;
  truckModelId: string;
  truckModel?: TruckModel;
  colorId: string;
  color?: BodyColor;
  totalPrice: number;
  status: ConfigurationStatus;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  notes?: string;
  items?: ConfigurationItem[];
  createdAt: string;
  updatedAt: string;
}

export interface ConfigurationItem {
  id: string;
  configurationId: string;
  equipmentId: string;
  equipment?: Equipment;
  positionX: number;
  positionZ: number;
  rotationY: number;
  priceAtTime: number;
}

// ===== 管理员 =====
export interface AdminUser {
  id: string;
  username: string;
  role: 'admin' | 'editor';
  createdAt: string;
}

// ===== API 请求/响应 =====
export interface PlacementValidationRequest {
  truckModelId: string;
  equipmentId: string;
  positionX: number;
  positionZ: number;
  existingPlacements: {
    equipmentId: string;
    positionX: number;
    positionZ: number;
  }[];
}

export interface ValidationError {
  code: string;
  message: string;
}

export interface PlacementValidationResponse {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: AdminUser;
}

export interface DashboardStats {
  todayConfigurations: number;
  monthlySubmissions: number;
  topEquipments: { name: string; count: number }[];
  averagePrice: number;
  truckDistribution: { name: string; count: number }[];
}
