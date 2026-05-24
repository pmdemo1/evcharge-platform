import { AppRouteRecord } from '@/types/router'

/**
 * 运营管理模块路由
 */
export const operationRoutes: AppRouteRecord = {
  path: '/operation',
  name: 'Operation',
  component: () => import('@/views/index/index.vue'),
  meta: {
    title: 'menus.operation.title',
    icon: '&#xe70f;', // 订单图标（iconfont: dingdan）
    isFirstLevel: true
  },
  children: [
    {
      path: 'order',
      name: 'OperationOrder',
      component: () => import('@/views/operation/order/index.vue'),
      meta: {
        title: 'menus.operation.order',
        keepAlive: true
      }
    },
    // 充电桩预约管理
    {
      path: 'appointment',
      name: 'OperationAppointment',
      component: () => import('@/views/appointment/index.vue'),
      meta: {
        title: 'menus.operation.appointment',
        keepAlive: true
      }
    },
    // 充电优先级设置
    {
      path: 'priority',
      name: 'OperationPriority',
      component: () => import('@/views/priority/index.vue'),
      meta: {
        title: 'menus.operation.priority',
        keepAlive: true
      }
    },
    // 充电队列管理
    {
      path: 'queue',
      name: 'OperationQueue',
      component: () => import('@/views/queue/index.vue'),
      meta: {
        title: 'menus.operation.queue',
        keepAlive: true
      }
    },
    // 站点管理
    {
      path: 'station',
      name: 'OperationStation',
      component: () => import('@/views/station/index.vue'),
      meta: {
        title: 'menus.operation.station',
        keepAlive: true
      }
    },
    // 设备管理
    {
      path: 'device',
      name: 'OperationDevice',
      component: () => import('@/views/device/index.vue'),
      meta: {
        title: 'menus.operation.device',
        keepAlive: true
      }
    },
    // 设备维护记录
    {
      path: 'maintenance',
      name: 'OperationMaintenance',
      component: () => import('@/views/maintenance/index.vue'),
      meta: {
        title: 'menus.operation.maintenance',
        keepAlive: true
      }
    }
  ]
}
