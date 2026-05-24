/**
 * 报表管理模块 Mock 数据
 */

import type {
  ChargeStatisticsReport,
  DeviceRunReport,
  UserConsumptionReport,
  FinanceRevenueReport,
  ReportExportRecord,
  ReportQueryParams
} from '@/types/report'

// ─── 生成模拟数据工具函数 ─────────────────────────────────────────────────────

function generateDateRange(startDate: string, endDate: string): string[] {
  const dates: string[] = []
  const current = new Date(startDate)
  const end = new Date(endDate)

  while (current <= end) {
    dates.push(current.toISOString().split('T')[0])
    current.setDate(current.getDate() + 1)
  }
  return dates
}

function randomNumber(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

// ─── 充电统计报表 Mock 数据 ─────────────────────────────────────────────────────

export function getChargeStatisticsReport(params: ReportQueryParams): ChargeStatisticsReport {
  const dates = generateDateRange(params.startDate, params.endDate)
  const trendData = dates.map((date) => ({
    date,
    totalCharge: randomNumber(500, 2000),
    totalRevenue: randomNumber(300, 1500),
    chargeCount: randomNumber(20, 100),
    avgDuration: randomNumber(30, 120)
  }))

  const stationData = [
    {
      stationId: 1,
      stationName: '朝阳充电站',
      chargeCount: randomNumber(100, 500),
      totalCharge: randomNumber(2000, 8000),
      totalRevenue: randomNumber(1500, 6000),
      utilizationRate: randomNumber(60, 95)
    },
    {
      stationId: 2,
      stationName: '东城充电站',
      chargeCount: randomNumber(80, 400),
      totalCharge: randomNumber(1500, 6000),
      totalRevenue: randomNumber(1000, 4500),
      utilizationRate: randomNumber(50, 88)
    },
    {
      stationId: 3,
      stationName: '西城充电站',
      chargeCount: randomNumber(60, 350),
      totalCharge: randomNumber(1200, 5000),
      totalRevenue: randomNumber(800, 3800),
      utilizationRate: randomNumber(45, 85)
    },
    {
      stationId: 4,
      stationName: '北城充电站',
      chargeCount: randomNumber(50, 300),
      totalCharge: randomNumber(1000, 4500),
      totalRevenue: randomNumber(700, 3300),
      utilizationRate: randomNumber(40, 82)
    },
    {
      stationId: 5,
      stationName: '南城充电站',
      chargeCount: randomNumber(40, 250),
      totalCharge: randomNumber(800, 4000),
      totalRevenue: randomNumber(600, 3000),
      utilizationRate: randomNumber(35, 80)
    }
  ]

  const totalCharge = trendData.reduce((sum, item) => sum + item.totalCharge, 0)
  const totalRevenue = trendData.reduce((sum, item) => sum + item.totalRevenue, 0)
  const totalCount = trendData.reduce((sum, item) => sum + item.chargeCount, 0)
  const avgDuration =
    totalCount > 0
      ? Math.round(trendData.reduce((sum, item) => sum + item.avgDuration, 0) / trendData.length)
      : 0

  return {
    period: params.periodType,
    startDate: params.startDate,
    endDate: params.endDate,
    summary: {
      totalCharge,
      totalRevenue,
      totalCount,
      avgDuration
    },
    trendData,
    stationData
  }
}

// ─── 设备运行报表 Mock 数据 ─────────────────────────────────────────────────────

export function getDeviceRunReport(params: ReportQueryParams): DeviceRunReport {
  const dates = generateDateRange(params.startDate, params.endDate)
  const trendData = dates.map((date) => ({
    date,
    onlineCount: randomNumber(30, 50),
    offlineCount: randomNumber(0, 5),
    faultCount: randomNumber(0, 3),
    maintenanceCount: randomNumber(0, 2),
    uptime: randomNumber(20, 24)
  }))

  const deviceData = [
    {
      deviceId: 1,
      deviceName: '充电桩-A01',
      stationName: '朝阳充电站',
      status: 'online' as const,
      uptime: randomNumber(500, 700),
      faultCount: randomNumber(0, 5),
      utilizationRate: randomNumber(60, 95)
    },
    {
      deviceId: 2,
      deviceName: '充电桩-A02',
      stationName: '朝阳充电站',
      status: 'online' as const,
      uptime: randomNumber(480, 700),
      faultCount: randomNumber(0, 4),
      utilizationRate: randomNumber(55, 92)
    },
    {
      deviceId: 3,
      deviceName: '充电桩-B01',
      stationName: '东城充电站',
      status: 'offline' as const,
      uptime: randomNumber(400, 600),
      faultCount: randomNumber(2, 8),
      utilizationRate: randomNumber(40, 75)
    },
    {
      deviceId: 4,
      deviceName: '充电桩-B02',
      stationName: '东城充电站',
      status: 'fault' as const,
      uptime: randomNumber(350, 550),
      faultCount: randomNumber(5, 12),
      utilizationRate: randomNumber(30, 65)
    },
    {
      deviceId: 5,
      deviceName: '充电桩-C01',
      stationName: '西城充电站',
      status: 'online' as const,
      uptime: randomNumber(520, 720),
      faultCount: randomNumber(0, 3),
      utilizationRate: randomNumber(65, 98)
    }
  ]

  const totalDevices = 50
  const onlineRate = Math.round((randomNumber(40, 48) / totalDevices) * 100)
  const avgUptime = Math.round(
    deviceData.reduce((sum, item) => sum + item.uptime, 0) / deviceData.length
  )
  const totalFaults = trendData.reduce((sum, item) => sum + item.faultCount, 0)

  return {
    period: params.periodType,
    startDate: params.startDate,
    endDate: params.endDate,
    summary: {
      totalDevices,
      onlineRate,
      avgUptime,
      totalFaults
    },
    trendData,
    deviceData
  }
}

// ─── 用户消费报表 Mock 数据 ─────────────────────────────────────────────────────

export function getUserConsumptionReport(params: ReportQueryParams): UserConsumptionReport {
  const dates = generateDateRange(params.startDate, params.endDate)
  const trendData = dates.map((date) => ({
    date,
    activeUsers: randomNumber(50, 150),
    newUsers: randomNumber(5, 20),
    totalConsumption: randomNumber(1000, 3000),
    avgConsumption: randomNumber(20, 50)
  }))

  const userData = [
    {
      userId: 1,
      userName: '张三',
      phone: '13800138001',
      memberLevel: 'VIP',
      chargeCount: randomNumber(50, 150),
      totalCharge: randomNumber(500, 2000),
      totalAmount: randomNumber(300, 1500),
      lastChargeTime: '2026-05-22 14:30:00'
    },
    {
      userId: 2,
      userName: '李四',
      phone: '13800138002',
      memberLevel: '普通会员',
      chargeCount: randomNumber(30, 100),
      totalCharge: randomNumber(300, 1500),
      totalAmount: randomNumber(200, 1000),
      lastChargeTime: '2026-05-21 10:15:00'
    },
    {
      userId: 3,
      userName: '王五',
      phone: '13800138003',
      memberLevel: 'VIP',
      chargeCount: randomNumber(60, 180),
      totalCharge: randomNumber(600, 2500),
      totalAmount: randomNumber(400, 2000),
      lastChargeTime: '2026-05-23 09:00:00'
    },
    {
      userId: 4,
      userName: '赵六',
      phone: '13800138004',
      memberLevel: '普通会员',
      chargeCount: randomNumber(20, 80),
      totalCharge: randomNumber(200, 1200),
      totalAmount: randomNumber(150, 800),
      lastChargeTime: '2026-05-20 16:45:00'
    },
    {
      userId: 5,
      userName: '钱七',
      phone: '13800138005',
      memberLevel: 'SVIP',
      chargeCount: randomNumber(80, 200),
      totalCharge: randomNumber(800, 3000),
      totalAmount: randomNumber(500, 2500),
      lastChargeTime: '2026-05-23 11:20:00'
    }
  ]

  const totalUsers = 1000
  const activeUsers = trendData.reduce((sum, item) => sum + item.activeUsers, 0) / trendData.length
  const totalConsumption = trendData.reduce((sum, item) => sum + item.totalConsumption, 0)
  const avgConsumption = Math.round(totalConsumption / (activeUsers * trendData.length))

  return {
    period: params.periodType,
    startDate: params.startDate,
    endDate: params.endDate,
    summary: {
      totalUsers,
      activeUsers: Math.round(activeUsers),
      totalConsumption,
      avgConsumption
    },
    trendData,
    userData
  }
}

// ─── 财务营收报表 Mock 数据 ─────────────────────────────────────────────────────

export function getFinanceRevenueReport(params: ReportQueryParams): FinanceRevenueReport {
  const dates = generateDateRange(params.startDate, params.endDate)
  const trendData = dates.map((date) => {
    const revenue = randomNumber(2000, 5000)
    const expense = randomNumber(500, 1500)
    return {
      date,
      revenue,
      expense,
      profit: revenue - expense,
      couponAmount: randomNumber(100, 500)
    }
  })

  const categoryData = [
    {
      category: '充电服务费',
      amount: randomNumber(50000, 100000),
      count: randomNumber(1000, 3000),
      percentage: randomNumber(60, 75)
    },
    {
      category: '会员费',
      amount: randomNumber(10000, 30000),
      count: randomNumber(200, 500),
      percentage: randomNumber(15, 25)
    },
    {
      category: '广告收入',
      amount: randomNumber(5000, 15000),
      count: randomNumber(10, 50),
      percentage: randomNumber(5, 10)
    },
    {
      category: '其他收入',
      amount: randomNumber(2000, 8000),
      count: randomNumber(50, 150),
      percentage: randomNumber(3, 8)
    }
  ]

  const totalRevenue = trendData.reduce((sum, item) => sum + item.revenue, 0)
  const totalExpense = trendData.reduce((sum, item) => sum + item.expense, 0)
  const totalProfit = totalRevenue - totalExpense
  const couponTotal = trendData.reduce((sum, item) => sum + item.couponAmount, 0)

  return {
    period: params.periodType,
    startDate: params.startDate,
    endDate: params.endDate,
    summary: {
      totalRevenue,
      totalExpense,
      totalProfit,
      couponTotal
    },
    trendData,
    categoryData
  }
}

// ─── 报表导出记录 Mock 数据 ─────────────────────────────────────────────────────

const exportRecords: ReportExportRecord[] = [
  {
    id: 1,
    reportName: '充电统计报表_2026-05',
    reportType: 'charge',
    format: 'excel',
    status: 'success',
    fileUrl: '/exports/charge-statistics-202605.xlsx',
    createTime: '2026-05-20 10:00:00',
    completeTime: '2026-05-20 10:01:30'
  },
  {
    id: 2,
    reportName: '设备运行报表_2026-05',
    reportType: 'device',
    format: 'pdf',
    status: 'success',
    fileUrl: '/exports/device-run-202605.pdf',
    createTime: '2026-05-21 14:30:00',
    completeTime: '2026-05-21 14:32:15'
  },
  {
    id: 3,
    reportName: '财务营收报表_2026-04',
    reportType: 'finance',
    format: 'excel',
    status: 'success',
    fileUrl: '/exports/finance-revenue-202604.xlsx',
    createTime: '2026-05-01 09:00:00',
    completeTime: '2026-05-01 09:02:45'
  },
  {
    id: 4,
    reportName: '用户消费报表_2026-05',
    reportType: 'user',
    format: 'csv',
    status: 'generating',
    fileUrl: '',
    createTime: '2026-05-23 15:00:00',
    completeTime: null
  },
  {
    id: 5,
    reportName: '充电统计报表_2026-04',
    reportType: 'charge',
    format: 'excel',
    status: 'failed',
    fileUrl: '',
    createTime: '2026-05-02 08:00:00',
    completeTime: '2026-05-02 08:00:30'
  }
]

export function getExportRecords(params: { page: number; pageSize: number }): {
  list: ReportExportRecord[]
  total: number
} {
  const start = (params.page - 1) * params.pageSize
  const end = start + params.pageSize
  return {
    list: exportRecords.slice(start, end),
    total: exportRecords.length
  }
}

export function exportReport(data: any): ReportExportRecord {
  const newRecord: ReportExportRecord = {
    id: exportRecords.length + 1,
    reportName: data.reportName,
    reportType: data.reportType,
    format: data.format,
    status: 'generating',
    fileUrl: '',
    createTime: new Date().toLocaleString('zh-CN', { hour12: false }),
    completeTime: null
  }
  exportRecords.unshift(newRecord)

  setTimeout(() => {
    newRecord.status = 'success'
    newRecord.fileUrl = `/exports/${data.reportType}-${Date.now()}.${data.format}`
    newRecord.completeTime = new Date().toLocaleString('zh-CN', { hour12: false })
  }, 2000)

  return newRecord
}
