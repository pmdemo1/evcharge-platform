/**
 * 报表管理模块数据类型定义
 */

// ─── 充电统计报表 ─────────────────────────────────────────────────────────────

export interface ChargeStatisticsData {
  date: string
  totalCharge: number
  totalRevenue: number
  chargeCount: number
  avgDuration: number
}

export interface ChargeStationStatistics {
  stationId: number
  stationName: string
  chargeCount: number
  totalCharge: number
  totalRevenue: number
  utilizationRate: number
}

export interface ChargeStatisticsReport {
  period: string
  startDate: string
  endDate: string
  summary: {
    totalCharge: number
    totalRevenue: number
    totalCount: number
    avgDuration: number
  }
  trendData: ChargeStatisticsData[]
  stationData: ChargeStationStatistics[]
}

// ─── 设备运行报表 ─────────────────────────────────────────────────────────────

export interface DeviceRunData {
  date: string
  onlineCount: number
  offlineCount: number
  faultCount: number
  maintenanceCount: number
  uptime: number
}

export interface DeviceRunStatistics {
  deviceId: number
  deviceName: string
  stationName: string
  status: 'online' | 'offline' | 'fault' | 'maintenance'
  uptime: number
  faultCount: number
  utilizationRate: number
}

export interface DeviceRunReport {
  period: string
  startDate: string
  endDate: string
  summary: {
    totalDevices: number
    onlineRate: number
    avgUptime: number
    totalFaults: number
  }
  trendData: DeviceRunData[]
  deviceData: DeviceRunStatistics[]
}

// ─── 用户消费报表 ─────────────────────────────────────────────────────────────

export interface UserConsumptionData {
  date: string
  activeUsers: number
  newUsers: number
  totalConsumption: number
  avgConsumption: number
}

export interface UserConsumptionStatistics {
  userId: number
  userName: string
  phone: string
  memberLevel: string
  chargeCount: number
  totalCharge: number
  totalAmount: number
  lastChargeTime: string
}

export interface UserConsumptionReport {
  period: string
  startDate: string
  endDate: string
  summary: {
    totalUsers: number
    activeUsers: number
    totalConsumption: number
    avgConsumption: number
  }
  trendData: UserConsumptionData[]
  userData: UserConsumptionStatistics[]
}

// ─── 财务营收报表 ─────────────────────────────────────────────────────────────

export interface FinanceRevenueData {
  date: string
  revenue: number
  expense: number
  profit: number
  couponAmount: number
}

export interface FinanceRevenueByCategory {
  category: string
  amount: number
  count: number
  percentage: number
}

export interface FinanceRevenueReport {
  period: string
  startDate: string
  endDate: string
  summary: {
    totalRevenue: number
    totalExpense: number
    totalProfit: number
    couponTotal: number
  }
  trendData: FinanceRevenueData[]
  categoryData: FinanceRevenueByCategory[]
}

// ─── 报表导出配置 ─────────────────────────────────────────────────────────────

export interface ReportExportConfig {
  format: 'excel' | 'pdf' | 'csv'
  reportType: 'charge' | 'device' | 'user' | 'finance'
  startDate: string
  endDate: string
  includeCharts: boolean
  includeSummary: boolean
}

export interface ReportExportRecord {
  id: number
  reportName: string
  reportType: string
  format: string
  status: 'generating' | 'success' | 'failed'
  fileUrl: string
  createTime: string
  completeTime: string | null
}

// ─── 常用参数类型 ─────────────────────────────────────────────────────────────

export type ReportPeriodType = 'day' | 'week' | 'month' | 'quarter' | 'year' | 'custom'

export interface ReportQueryParams {
  reportType: string
  periodType: ReportPeriodType
  startDate: string
  endDate: string
  stationId?: number
  deviceId?: number
  userId?: number
}
