/**
 * 用户管理模块类型定义
 */

/** 会员等级 */
export type MemberLevel = 'normal' | 'silver' | 'gold'

/** 用户状态 */
export type UserStatus = 'normal' | 'frozen'

/** 订单状态 */
export type OrderStatus = 'pending' | 'charging' | 'completed' | 'refunded' | 'cancelled'

/** 投诉类型 */
export type ComplaintType = 'device' | 'service' | 'fee' | 'other'

/** 处理状态 */
export type HandleStatus = 'pending' | 'processing' | 'completed'

/** 回复状态 */
export type ReplyStatus = 'pending' | 'replied'

/** 用户信息 */
export interface UserInfo {
  id: number
  username: string
  phone: string
  memberLevel: MemberLevel
  totalConsumption: number
  balance: number
  registerTime: string
  status: UserStatus
  avatar?: string
}

/** 用户列表查询参数 */
export interface UserListParams {
  username?: string
  phone?: string
  memberLevel?: MemberLevel
  status?: UserStatus
  startTime?: string
  endTime?: string
  page: number
  pageSize: number
}

/** 用户列表响应 */
export interface UserListResponse {
  list: UserInfo[]
  total: number
  page: number
  pageSize: number
}

/** 用户画像信息 */
export interface UserProfile {
  userId: number
  username: string
  phone: string
  // 充电习惯分析
  chargeTimePreference: { name: string; value: number }[]
  chargeFrequencyByMonth: { month: string; count: number }[]
  favoriteStations: { name: string; count: number }[]
  avgChargeAmount: number
  // 消费等级
  consumptionLevel: 'low' | 'medium' | 'high'
  totalConsumption: number
  // 活跃度统计
  loginFrequency: number
  chargeFrequencyWeekly: number
  lastActiveTime: string
  activityLevel: 'high' | 'medium' | 'low' | 'silent'
}

/** 充电记录 */
export interface ChargeRecord {
  id: number
  orderNo: string
  chargeStartTime: string
  duration: number
  amount: number
  fee: number
  status: OrderStatus
}

/** 投诉建议 */
export interface Complaint {
  id: number
  complaintNo: string
  username: string
  phone: string
  type: ComplaintType
  content: string
  createTime: string
  status: HandleStatus
  handleTime?: string
  handleResult?: string
}

/** 投诉列表查询参数 */
export interface ComplaintParams {
  phone?: string
  type?: ComplaintType
  status?: HandleStatus
  startTime?: string
  endTime?: string
  page: number
  pageSize: number
}

/** 投诉列表响应 */
export interface ComplaintResponse {
  list: Complaint[]
  total: number
  page: number
  pageSize: number
}

/** 用户反馈 */
export interface Feedback {
  id: number
  feedbackNo: string
  username: string
  phone: string
  content: string
  createTime: string
  replyStatus: ReplyStatus
  replyContent?: string
  replyTime?: string
}

/** 反馈列表查询参数 */
export interface FeedbackParams {
  phone?: string
  replyStatus?: ReplyStatus
  page: number
  pageSize: number
}

/** 反馈列表响应 */
export interface FeedbackResponse {
  list: Feedback[]
  total: number
  page: number
  pageSize: number
}

/** 回复表单 */
export interface ReplyForm {
  id: number
  replyContent: string
}
