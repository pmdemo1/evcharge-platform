import { AppRouteRecord } from '@/types/router'

export const activityRoutes: AppRouteRecord = {
  path: '/activity',
  name: 'Activity',
  component: () => import('@/views/index/index.vue'),
  meta: {
    title: 'menus.activity.title',
    icon: '&#xe653;', // 活动图标
    isFirstLevel: true
  },
  children: [
    // 优惠券管理
    {
      path: 'coupon',
      name: 'ActivityCoupon',
      component: () => import('@/views/activity/coupon/index.vue'),
      meta: {
        title: 'menus.activity.coupon',
        keepAlive: true
      }
    },
    // 促销活动
    {
      path: 'promotion',
      name: 'ActivityPromotion',
      component: () => import('@/views/activity/promotion/index.vue'),
      meta: {
        title: 'menus.activity.promotion',
        keepAlive: true
      }
    }
  ]
}
