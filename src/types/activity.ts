/**
 * 活动管理模块类型定义
 */

/** 优惠券类型 */
export type CouponType = 'full_reduction' | 'discount' | 'new_user' | 'member'

/** 优惠券状态 */
export type CouponStatus = 'normal' | 'disabled' | 'expired'

/** 优惠券信息 */
export interface Coupon {
  id: number
  name: string
  type: CouponType
  amount?: number // 面额（满减券）
  discountRate?: number // 折扣比例（折扣券）
  minConsumption: number // 使用门槛
  totalQuantity: number // 发行总量
  issuedQuantity: number // 已发放数量
  usedQuantity: number // 已核销数量
  validStart: string // 有效期开始
  validEnd: string // 有效期结束
  applicableMemberLevels: string[] // 适用会员等级
  status: CouponStatus
  remark: string
  createdAt: string
  updatedAt: string
}

/** 优惠券发放记录 */
export interface CouponIssueRecord {
  id: number
  couponId: number
  couponName: string
  userId: number
  username: string
  phone: string
  issuedAt: string
  usedAt?: string
  status: 'used' | 'unused' | 'expired'
}

/** 促销活动类型 */
export type ActivityType = 'full_reduction' | 'discount' | 'new_user_gift' | 'member_day'

/** 促销活动状态 */
export type ActivityStatus = 'pending' | 'ongoing' | 'ended'

/** 促销活动信息 */
export interface Activity {
  id: number
  name: string
  type: ActivityType
  startTime: string
  endTime: string
  rules: string
  images: string[]
  remark: string
  status: ActivityStatus
  participantCount: number
  redeemedAmount: number
  createdAt: string
  updatedAt: string
}

/** 活动效果分析 */
export interface ActivityEffect {
  activityId: number
  activityName: string
  participantCount: number
  newUserCount: number
  redeemedAmount: number
  revenueIncrease: number
  trendData: { date: string; count: number }[]
}
