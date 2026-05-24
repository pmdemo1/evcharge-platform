import { AppRouteRecord } from '@/types/router'

/**
 * 运营监控模块路由
 */
export const monitorRoutes: AppRouteRecord = {
  path: '/monitor',
  name: 'Monitor',
  component: () => import('@/views/index/index.vue'),
  meta: {
    title: 'menus.monitor.title',
    icon: '&#xe851;', // 监控图标（iconfont: jiankong）
    isFirstLevel: true
  },
  children: [
    {
      path: 'operation',
      name: 'MonitorOperation',
      component: () => import('@/views/monitor/operation/index.vue'),
      meta: {
        title: 'menus.monitor.operation',
        keepAlive: true
      }
    }
  ]
}
