/**
 * 活动管理模块Mock数据
 */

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

// ==================== 优惠券Mock数据 ====================

const coupons: Coupon[] = [
  {
    id: 1,
    name: '新用户专享满50减10',
    type: 'new_user',
    amount: 10,
    minConsumption: 50,
    totalQuantity: 1000,
    issuedQuantity: 856,
    usedQuantity: 423,
    validStart: '2026-05-01',
    validEnd: '2026-06-30',
    applicableMemberLevels: [],
    status: 'normal',
    remark: '新用户注册即可领取',
    createdAt: '2026-04-20 10:00:00',
    updatedAt: '2026-04-20 10:00:00'
  },
  {
    id: 2,
    name: '会员专享8折券',
    type: 'member',
    discountRate: 8,
    minConsumption: 100,
    totalQuantity: 500,
    issuedQuantity: 320,
    usedQuantity: 189,
    validStart: '2026-05-01',
    validEnd: '2026-05-31',
    applicableMemberLevels: ['silver', 'gold'],
    status: 'normal',
    remark: '仅限银卡及以上会员使用',
    createdAt: '2026-04-25 14:30:00',
    updatedAt: '2026-04-25 14:30:00'
  },
  {
    id: 3,
    name: '满200减30',
    type: 'full_reduction',
    amount: 30,
    minConsumption: 200,
    totalQuantity: 2000,
    issuedQuantity: 1567,
    usedQuantity: 892,
    validStart: '2026-05-10',
    validEnd: '2026-05-20',
    applicableMemberLevels: [],
    status: 'expired',
    remark: '五一特惠活动',
    createdAt: '2026-04-30 09:00:00',
    updatedAt: '2026-05-20 23:59:59'
  },
  {
    id: 4,
    name: '周末特惠9折券',
    type: 'discount',
    discountRate: 9,
    minConsumption: 50,
    totalQuantity: 1500,
    issuedQuantity: 1200,
    usedQuantity: 678,
    validStart: '2026-05-20',
    validEnd: '2026-05-26',
    applicableMemberLevels: [],
    status: 'normal',
    remark: '周末限时优惠',
    createdAt: '2026-05-18 11:00:00',
    updatedAt: '2026-05-18 11:00:00'
  },
  {
    id: 5,
    name: '银卡会员专享满100减15',
    type: 'member',
    amount: 15,
    minConsumption: 100,
    totalQuantity: 300,
    issuedQuantity: 180,
    usedQuantity: 95,
    validStart: '2026-05-15',
    validEnd: '2026-06-15',
    applicableMemberLevels: ['silver'],
    status: 'normal',
    remark: '银卡会员专属优惠',
    createdAt: '2026-05-10 16:00:00',
    updatedAt: '2026-05-10 16:00:00'
  },
  {
    id: 6,
    name: '测试优惠券',
    type: 'full_reduction',
    amount: 5,
    minConsumption: 10,
    totalQuantity: 100,
    issuedQuantity: 100,
    usedQuantity: 100,
    validStart: '2026-01-01',
    validEnd: '2026-01-31',
    applicableMemberLevels: [],
    status: 'disabled',
    remark: '已停用',
    createdAt: '2026-01-01 00:00:00',
    updatedAt: '2026-02-01 10:00:00'
  }
]

let couponIssueRecords: CouponIssueRecord[] = [
  {
    id: 1,
    couponId: 1,
    couponName: '新用户专享满50减10',
    userId: 1001,
    username: '张三',
    phone: '138****1234',
    issuedAt: '2026-05-05 14:30:00',
    usedAt: '2026-05-08 10:20:00',
    status: 'used'
  },
  {
    id: 2,
    couponId: 1,
    couponName: '新用户专享满50减10',
    userId: 1002,
    username: '李四',
    phone: '139****5678',
    issuedAt: '2026-05-06 09:15:00',
    status: 'unused'
  },
  {
    id: 3,
    couponId: 2,
    couponName: '会员专享8折券',
    userId: 1003,
    username: '王五',
    phone: '137****9012',
    issuedAt: '2026-05-10 16:45:00',
    usedAt: '2026-05-12 11:30:00',
    status: 'used'
  },
  {
    id: 4,
    couponId: 1,
    couponName: '新用户专享满50减10',
    userId: 1004,
    username: '赵六',
    phone: '136****3456',
    issuedAt: '2026-05-15 08:20:00',
    status: 'expired'
  },
  {
    id: 5,
    couponId: 4,
    couponName: '周末特惠9折券',
    userId: 1005,
    username: '钱七',
    phone: '135****7890',
    issuedAt: '2026-05-21 14:00:00',
    status: 'unused'
  },
  {
    id: 6,
    couponId: 2,
    couponName: '会员专享8折券',
    userId: 1006,
    username: '孙八',
    phone: '134****2345',
    issuedAt: '2026-05-18 10:30:00',
    status: 'unused'
  }
]

let nextCouponId = 7
const nextIssueRecordId = 7

/** 获取优惠券列表 */
export function getCouponListMock(params: {
  name?: string
  type?: CouponType
  status?: CouponStatus
  startTime?: string
  endTime?: string
  page: number
  pageSize: number
}) {
  let filtered = [...coupons]

  const name = params.name || ''
  if (name) {
    filtered = filtered.filter((c) => c.name.includes(name))
  }
  if (params.type) {
    filtered = filtered.filter((c) => c.type === params.type)
  }
  if (params.status) {
    filtered = filtered.filter((c) => c.status === params.status)
  }
  const startTime = params.startTime || ''
  if (startTime) {
    filtered = filtered.filter((c) => c.validStart >= startTime)
  }
  const endTime = params.endTime || ''
  if (endTime) {
    filtered = filtered.filter((c) => c.validEnd <= endTime)
  }

  const total = filtered.length
  const start = (params.page - 1) * params.pageSize
  const end = start + params.pageSize

  return {
    list: filtered.slice(start, end),
    total
  }
}

/** 获取优惠券详情 */
export function getCouponDetailMock(id: number): Coupon | undefined {
  return coupons.find((c) => c.id === id)
}

/** 新增优惠券 */
export function addCouponMock(
  data: Omit<
    Coupon,
    'id' | 'issuedQuantity' | 'usedQuantity' | 'status' | 'createdAt' | 'updatedAt'
  >
): boolean {
  if (coupons.some((c) => c.name === data.name)) {
    throw new Error(`优惠券名称【${data.name}】已存在，请更换`)
  }

  coupons.push({
    ...data,
    id: nextCouponId++,
    issuedQuantity: 0,
    usedQuantity: 0,
    status: 'normal',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  })
  return true
}

/** 更新优惠券 */
export function updateCouponMock(id: number, data: Partial<Coupon>): boolean {
  const index = coupons.findIndex((c) => c.id === id)
  if (index === -1) return false

  if (data.name && coupons.some((c) => c.id !== id && c.name === data.name)) {
    throw new Error(`优惠券名称【${data.name}】已存在，请更换`)
  }

  coupons[index] = {
    ...coupons[index],
    ...data,
    updatedAt: new Date().toISOString()
  }
  return true
}

/** 停用优惠券 */
export function disableCouponMock(id: number): boolean {
  const index = coupons.findIndex((c) => c.id === id)
  if (index === -1) return false

  coupons[index].status = 'disabled'
  coupons[index].updatedAt = new Date().toISOString()

  // 更新相关发放记录状态为已过期
  couponIssueRecords = couponIssueRecords.map((record) => {
    if (record.couponId === id && record.status === 'unused') {
      return { ...record, status: 'expired' as const }
    }
    return record
  })

  return true
}

/** 获取优惠券发放记录 */
export function getCouponIssueRecordsMock(couponId: number, page: number, pageSize: number) {
  const filtered = couponIssueRecords.filter((r) => r.couponId === couponId)
  const total = filtered.length
  const start = (page - 1) * pageSize
  const end = start + pageSize

  return {
    list: filtered.slice(start, end),
    total
  }
}

// ==================== 促销活动Mock数据 ====================

const activities: Activity[] = [
  {
    id: 1,
    name: '五一特惠活动',
    type: 'full_reduction',
    startTime: '2026-05-01 00:00:00',
    endTime: '2026-05-05 23:59:59',
    rules: '活动期间，充电满100元减20元，满200元减50元',
    images: ['/images/activity1.jpg'],
    remark: '五一劳动节特惠',
    status: 'ended',
    participantCount: 2345,
    redeemedAmount: 45678.9,
    createdAt: '2026-04-20 10:00:00',
    updatedAt: '2026-05-05 23:59:59'
  },
  {
    id: 2,
    name: '新用户注册礼包',
    type: 'new_user_gift',
    startTime: '2026-05-01 00:00:00',
    endTime: '2026-06-30 23:59:59',
    rules: '新用户注册即送10元优惠券一张，有效期30天',
    images: ['/images/activity2.jpg'],
    remark: '拉新活动',
    status: 'ongoing',
    participantCount: 890,
    redeemedAmount: 8900.0,
    createdAt: '2026-04-28 14:00:00',
    updatedAt: '2026-04-28 14:00:00'
  },
  {
    id: 3,
    name: '会员日专属折扣',
    type: 'member_day',
    startTime: '2026-05-25 00:00:00',
    endTime: '2026-05-25 23:59:59',
    rules: '每月25日为会员日，会员享受全场8折优惠',
    images: ['/images/activity3.jpg'],
    remark: '月度会员活动',
    status: 'pending',
    participantCount: 0,
    redeemedAmount: 0,
    createdAt: '2026-05-20 09:00:00',
    updatedAt: '2026-05-20 09:00:00'
  },
  {
    id: 4,
    name: '周末狂欢折扣',
    type: 'discount',
    startTime: '2026-05-24 00:00:00',
    endTime: '2026-05-26 23:59:59',
    rules: '周末期间所有充电订单享受9折优惠',
    images: ['/images/activity4.jpg'],
    remark: '周末促销',
    status: 'ongoing',
    participantCount: 1567,
    redeemedAmount: 23456.78,
    createdAt: '2026-05-22 11:00:00',
    updatedAt: '2026-05-22 11:00:00'
  },
  {
    id: 5,
    name: '夏季清凉特惠',
    type: 'full_reduction',
    startTime: '2026-06-01 00:00:00',
    endTime: '2026-06-30 23:59:59',
    rules: '6月期间充电满150元减30元',
    images: [],
    remark: '夏季促销活动',
    status: 'pending',
    participantCount: 0,
    redeemedAmount: 0,
    createdAt: '2026-05-23 16:00:00',
    updatedAt: '2026-05-23 16:00:00'
  }
]

let nextActivityId = 6

/** 获取活动列表 */
export function getActivityListMock(params: {
  name?: string
  type?: ActivityType
  status?: ActivityStatus
  startTime?: string
  endTime?: string
  page: number
  pageSize: number
}) {
  let filtered = [...activities]

  const name = params.name || ''
  if (name) {
    filtered = filtered.filter((a) => a.name.includes(name))
  }
  if (params.type) {
    filtered = filtered.filter((a) => a.type === params.type)
  }
  if (params.status) {
    filtered = filtered.filter((a) => a.status === params.status)
  }
  const startTime = params.startTime || ''
  if (startTime) {
    filtered = filtered.filter((a) => a.startTime >= startTime)
  }
  const endTime = params.endTime || ''
  if (endTime) {
    filtered = filtered.filter((a) => a.endTime <= endTime)
  }

  const total = filtered.length
  const start = (params.page - 1) * params.pageSize
  const end = start + params.pageSize

  return {
    list: filtered.slice(start, end),
    total
  }
}

/** 获取活动详情 */
export function getActivityDetailMock(id: number): Activity | undefined {
  return activities.find((a) => a.id === id)
}

/** 新增活动 */
export function addActivityMock(
  data: Omit<
    Activity,
    'id' | 'status' | 'participantCount' | 'redeemedAmount' | 'createdAt' | 'updatedAt'
  >
): boolean {
  if (activities.some((a) => a.name === data.name)) {
    throw new Error(`活动名称【${data.name}】已存在，请更换`)
  }

  activities.push({
    ...data,
    id: nextActivityId++,
    status: 'pending',
    participantCount: 0,
    redeemedAmount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  })
  return true
}

/** 更新活动 */
export function updateActivityMock(id: number, data: Partial<Activity>): boolean {
  const index = activities.findIndex((a) => a.id === id)
  if (index === -1) return false

  const activity = activities[index]
  if (activity.status === 'ongoing') {
    throw new Error('进行中的活动不允许编辑基本信息')
  }

  if (data.name && activities.some((a) => a.id !== id && a.name === data.name)) {
    throw new Error(`活动名称【${data.name}】已存在，请更换`)
  }

  activities[index] = {
    ...activities[index],
    ...data,
    updatedAt: new Date().toISOString()
  }
  return true
}

/** 结束活动 */
export function endActivityMock(id: number): boolean {
  const index = activities.findIndex((a) => a.id === id)
  if (index === -1) return false

  activities[index].status = 'ended'
  activities[index].updatedAt = new Date().toISOString()

  return true
}

/** 获取活动效果分析 */
export function getActivityEffectMock(id: number): ActivityEffect | undefined {
  const activity = activities.find((a) => a.id === id)
  if (!activity) return undefined

  // 生成模拟趋势数据
  const trendData = []
  const startDate = new Date(activity.startTime)
  const endDate = new Date(activity.endTime)
  const days = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))

  for (let i = 0; i <= Math.min(days, 7); i++) {
    const date = new Date(startDate)
    date.setDate(date.getDate() + i)
    trendData.push({
      date: date.toISOString().split('T')[0],
      count: Math.floor(Math.random() * 200) + 50
    })
  }

  return {
    activityId: activity.id,
    activityName: activity.name,
    participantCount: activity.participantCount,
    newUserCount: Math.floor(activity.participantCount * 0.3),
    redeemedAmount: activity.redeemedAmount,
    revenueIncrease: activity.redeemedAmount * 2.5,
    trendData
  }
}
