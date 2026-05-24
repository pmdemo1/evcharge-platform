import { AppRouteRecord } from '@/types/router'

export const reportRoutes: AppRouteRecord = {
  path: '/report',
  name: 'Report',
  component: () => import('@/views/index/index.vue'),
  meta: {
    title: 'menus.report.title',
    icon: '&#xe731;', // 报表图标（iconfont: baobiao）
    isFirstLevel: true
  },
  children: [
    {
      path: 'charge-statistics',
      name: 'ReportChargeStatistics',
      component: () => import('@/views/Report/ChargeStatistics/index.vue'),
      meta: {
        title: 'menus.report.chargeStatistics',
        keepAlive: true
      }
    },
    {
      path: 'device-run',
      name: 'ReportDeviceRun',
      component: () => import('@/views/Report/DeviceRun/index.vue'),
      meta: {
        title: 'menus.report.deviceRun',
        keepAlive: true
      }
    },
    {
      path: 'user-consumption',
      name: 'ReportUserConsumption',
      component: () => import('@/views/Report/UserConsumption/index.vue'),
      meta: {
        title: 'menus.report.userConsumption',
        keepAlive: true
      }
    },
    {
      path: 'finance-revenue',
      name: 'ReportFinanceRevenue',
      component: () => import('@/views/Report/FinanceRevenue/index.vue'),
      meta: {
        title: 'menus.report.financeRevenue',
        keepAlive: true
      }
    },
    {
      path: 'export-record',
      name: 'ReportExportRecord',
      component: () => import('@/views/Report/ExportRecord/index.vue'),
      meta: {
        title: 'menus.report.exportRecord',
        keepAlive: true
      }
    }
  ]
}
