import { AppRouteRecord } from '@/types/router'

/**
 * 用户管理模块路由
 */
export const userRoutes: AppRouteRecord = {
  path: '/users',
  name: 'Users',
  component: () => import('@/views/index/index.vue'),
  meta: {
    title: 'menus.users.title',
    icon: '&#xe715;', // 用户图标
    isFirstLevel: true
  },
  children: [
    // 会员管理
    {
      path: 'member',
      name: 'UserMember',
      component: () => import('@/views/user/member/index.vue'),
      meta: {
        title: 'menus.users.member',
        keepAlive: true
      }
    },
    // 用户画像
    {
      path: 'profile',
      name: 'UserProfile',
      component: () => import('@/views/user/profile/index.vue'),
      meta: {
        title: 'menus.users.profile',
        keepAlive: true
      }
    },
    // 服务记录
    {
      path: 'service',
      name: 'UserService',
      component: () => import('@/views/user/service/index.vue'),
      meta: {
        title: 'menus.users.service',
        keepAlive: true
      }
    }
  ]
}
