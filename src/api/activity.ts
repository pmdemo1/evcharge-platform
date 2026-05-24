/**
 * 活动管理模块API接口
 */

import request from '@/utils/http'
import type {
  Coupon,
  CouponIssueRecord,
  Activity,
  ActivityEffect,
  CouponType,
  CouponStatus,
  ActivityType,
  ActivityStatus
} from '@/types/activity'
import {
  getCouponListMock,
  getCouponDetailMock,
  addCouponMock,
  updateCouponMock,
  disableCouponMock,
  getCouponIssueRecordsMock,
  getActivityListMock,
  getActivityDetailMock,
  addActivityMock,
  updateActivityMock,
  endActivityMock,
  getActivityEffectMock
} from '@/mock/activity'

// Mock 模式判断
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

// ==================== 优惠券管理API ====================

/**
 * 获取优惠券列表
 */
export function getCouponList(params: {
  name?: string
  type?: CouponType
  status?: CouponStatus
  startTime?: string
  endTime?: string
  page: number
  pageSize: number
}) {
  if (USE_MOCK) {
    return new Promise<any>((resolve) => {
      setTimeout(() => {
        const result = getCouponListMock(params)
        resolve({
          code: 200,
          data: result,
          message: 'success'
        })
      }, 300)
    })
  }

  return request.get({
    url: '/admin/coupon/list',
    params
  })
}

/**
 * 获取优惠券详情
 */
export function getCouponDetail(id: number) {
  if (USE_MOCK) {
    return new Promise<any>((resolve, reject) => {
      setTimeout(() => {
        const result = getCouponDetailMock(id)
        if (result) {
          resolve({
            code: 200,
            data: result,
            message: 'success'
          })
        } else {
          reject(new Error('优惠券不存在'))
        }
      }, 300)
    })
  }

  return request.get({
    url: `/admin/coupon/${id}`
  })
}

/**
 * 新增优惠券
 */
export function addCoupon(
  data: Omit<
    Coupon,
    'id' | 'issuedQuantity' | 'usedQuantity' | 'status' | 'createdAt' | 'updatedAt'
  >
) {
  if (USE_MOCK) {
    return new Promise<any>((resolve, reject) => {
      setTimeout(() => {
        try {
          const success = addCouponMock(data)
          if (success) {
            resolve({
              code: 200,
              data: null,
              message: '优惠券创建成功'
            })
          }
        } catch (error: any) {
          reject(new Error(error.message))
        }
      }, 300)
    })
  }

  return request.post({
    url: '/admin/coupon',
    data
  })
}

/**
 * 更新优惠券
 */
export function updateCoupon(id: number, data: Partial<Coupon>) {
  if (USE_MOCK) {
    return new Promise<any>((resolve, reject) => {
      setTimeout(() => {
        try {
          const success = updateCouponMock(id, data)
          if (success) {
            resolve({
              code: 200,
              data: null,
              message: '优惠券更新成功'
            })
          } else {
            reject(new Error('优惠券不存在'))
          }
        } catch (error: any) {
          reject(new Error(error.message))
        }
      }, 300)
    })
  }

  return request.put({
    url: `/admin/coupon/${id}`,
    data
  })
}

/**
 * 停用优惠券
 */
export function disableCoupon(id: number) {
  if (USE_MOCK) {
    return new Promise<any>((resolve, reject) => {
      setTimeout(() => {
        const success = disableCouponMock(id)
        if (success) {
          resolve({
            code: 200,
            data: null,
            message: '优惠券已停用'
          })
        } else {
          reject(new Error('优惠券不存在'))
        }
      }, 300)
    })
  }

  return request.put({
    url: `/admin/coupon/${id}/disable`
  })
}

/**
 * 获取优惠券发放记录
 */
export function getCouponIssueRecords(couponId: number, page: number, pageSize: number) {
  if (USE_MOCK) {
    return new Promise<any>((resolve) => {
      setTimeout(() => {
        const result = getCouponIssueRecordsMock(couponId, page, pageSize)
        resolve({
          code: 200,
          data: result,
          message: 'success'
        })
      }, 300)
    })
  }

  return request.get({
    url: `/admin/coupon/${couponId}/records`,
    params: { page, pageSize }
  })
}

// ==================== 促销活动API ====================

/**
 * 获取活动列表
 */
export function getActivityList(params: {
  name?: string
  type?: ActivityType
  status?: ActivityStatus
  startTime?: string
  endTime?: string
  page: number
  pageSize: number
}) {
  if (USE_MOCK) {
    return new Promise<any>((resolve) => {
      setTimeout(() => {
        const result = getActivityListMock(params)
        resolve({
          code: 200,
          data: result,
          message: 'success'
        })
      }, 300)
    })
  }

  return request.get({
    url: '/admin/activity/list',
    params
  })
}

/**
 * 获取活动详情
 */
export function getActivityDetail(id: number) {
  if (USE_MOCK) {
    return new Promise<any>((resolve, reject) => {
      setTimeout(() => {
        const result = getActivityDetailMock(id)
        if (result) {
          resolve({
            code: 200,
            data: result,
            message: 'success'
          })
        } else {
          reject(new Error('活动不存在'))
        }
      }, 300)
    })
  }

  return request.get({
    url: `/admin/activity/${id}`
  })
}

/**
 * 新增活动
 */
export function addActivity(
  data: Omit<
    Activity,
    'id' | 'status' | 'participantCount' | 'redeemedAmount' | 'createdAt' | 'updatedAt'
  >
) {
  if (USE_MOCK) {
    return new Promise<any>((resolve, reject) => {
      setTimeout(() => {
        try {
          const success = addActivityMock(data)
          if (success) {
            resolve({
              code: 200,
              data: null,
              message: '活动创建成功'
            })
          }
        } catch (error: any) {
          reject(new Error(error.message))
        }
      }, 300)
    })
  }

  return request.post({
    url: '/admin/activity',
    data
  })
}

/**
 * 更新活动
 */
export function updateActivity(id: number, data: Partial<Activity>) {
  if (USE_MOCK) {
    return new Promise<any>((resolve, reject) => {
      setTimeout(() => {
        try {
          const success = updateActivityMock(id, data)
          if (success) {
            resolve({
              code: 200,
              data: null,
              message: '活动更新成功'
            })
          } else {
            reject(new Error('活动不存在'))
          }
        } catch (error: any) {
          reject(new Error(error.message))
        }
      }, 300)
    })
  }

  return request.put({
    url: `/admin/activity/${id}`,
    data
  })
}

/**
 * 结束活动
 */
export function endActivity(id: number) {
  if (USE_MOCK) {
    return new Promise<any>((resolve, reject) => {
      setTimeout(() => {
        const success = endActivityMock(id)
        if (success) {
          resolve({
            code: 200,
            data: null,
            message: '活动已结束'
          })
        } else {
          reject(new Error('活动不存在'))
        }
      }, 300)
    })
  }

  return request.put({
    url: `/admin/activity/${id}/end`
  })
}

/**
 * 获取活动效果分析
 */
export function getActivityEffect(id: number) {
  if (USE_MOCK) {
    return new Promise<any>((resolve, reject) => {
      setTimeout(() => {
        const result = getActivityEffectMock(id)
        if (result) {
          resolve({
            code: 200,
            data: result,
            message: 'success'
          })
        } else {
          reject(new Error('活动不存在'))
        }
      }, 300)
    })
  }

  return request.get({
    url: `/admin/activity/${id}/effect`
  })
}
