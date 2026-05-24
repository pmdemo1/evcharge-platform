/**
 * 报表管理模块 API 接口
 */

import request from '@/utils/http'
import type {
  ChargeStatisticsReport,
  DeviceRunReport,
  UserConsumptionReport,
  FinanceRevenueReport,
  ReportExportRecord,
  ReportQueryParams,
  ReportExportConfig
} from '@/types/report'
import {
  getChargeStatisticsReport,
  getDeviceRunReport,
  getUserConsumptionReport,
  getFinanceRevenueReport,
  getExportRecords,
  exportReport
} from '@/mock/report'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'
const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

// ─── 充电统计报表 ─────────────────────────────────────────────────────────────

export function getChargeStatistics(params: ReportQueryParams): Promise<any> {
  if (USE_MOCK) {
    return delay().then(() => ({
      code: 200,
      data: getChargeStatisticsReport(params),
      message: '获取成功'
    }))
  }
  return request.get({ url: '/admin/report/charge-statistics', params })
}

// ─── 设备运行报表 ─────────────────────────────────────────────────────────────

export function getDeviceRunStatistics(params: ReportQueryParams): Promise<any> {
  if (USE_MOCK) {
    return delay().then(() => ({
      code: 200,
      data: getDeviceRunReport(params),
      message: '获取成功'
    }))
  }
  return request.get({ url: '/admin/report/device-run', params })
}

// ─── 用户消费报表 ─────────────────────────────────────────────────────────────

export function getUserConsumptionStatistics(params: ReportQueryParams): Promise<any> {
  if (USE_MOCK) {
    return delay().then(() => ({
      code: 200,
      data: getUserConsumptionReport(params),
      message: '获取成功'
    }))
  }
  return request.get({ url: '/admin/report/user-consumption', params })
}

// ─── 财务营收报表 ─────────────────────────────────────────────────────────────

export function getFinanceRevenueStatistics(params: ReportQueryParams): Promise<any> {
  if (USE_MOCK) {
    return delay().then(() => ({
      code: 200,
      data: getFinanceRevenueReport(params),
      message: '获取成功'
    }))
  }
  return request.get({ url: '/admin/report/finance-revenue', params })
}

// ─── 报表导出 ─────────────────────────────────────────────────────────────

export function getReportExportRecords(params: { page: number; pageSize: number }): Promise<any> {
  if (USE_MOCK) {
    return delay().then(() => ({
      code: 200,
      data: getExportRecords(params),
      message: '获取成功'
    }))
  }
  return request.get({ url: '/admin/report/export-records', params })
}

export function exportReportData(data: ReportExportConfig): Promise<any> {
  if (USE_MOCK) {
    return delay().then(() => ({
      code: 200,
      data: exportReport(data),
      message: '导出任务已创建'
    }))
  }
  return request.post({ url: '/admin/report/export', data })
}

export function downloadReport(fileUrl: string): void {
  if (fileUrl) {
    const link = document.createElement('a')
    link.href = fileUrl
    link.download = fileUrl.split('/').pop() || 'report'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}

export type {
  ChargeStatisticsReport,
  DeviceRunReport,
  UserConsumptionReport,
  FinanceRevenueReport,
  ReportExportRecord,
  ReportQueryParams,
  ReportExportConfig
}
