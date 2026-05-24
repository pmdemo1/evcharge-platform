/**
 * 用户管理 API 接口
 */

import type {
  UserInfo,
  UserProfile,
  ChargeRecord,
  Complaint,
  Feedback,
  MemberLevel,
  UserStatus,
  ComplaintType,
  HandleStatus,
  ReplyStatus
} from '@/types/user'

// Mock 模式判断
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

// Mock 函数导入
import {
  getUserList as mockGetUserList,
  getUserDetail as mockGetUserDetail,
  freezeUser as mockFreezeUser,
  unfreezeUser as mockUnfreezeUser,
  resetUserPassword as mockResetUserPassword,
  getUserProfile as mockGetUserProfile,
  getChargeRecordList as mockGetChargeRecordList,
  getComplaintList as mockGetComplaintList,
  handleComplaint as mockHandleComplaint,
  getFeedbackList as mockGetFeedbackList,
  replyFeedback as mockReplyFeedback
} from '@/mock/user'

/** 获取用户列表 */
export function getUserList(params: {
  username?: string
  phone?: string
  memberLevel?: MemberLevel
  status?: UserStatus
  startTime?: string
  endTime?: string
  page: number
  pageSize: number
}) {
  return mockGetUserList(params)
}

/** 获取用户详情 */
export function getUserDetail(id: number) {
  return mockGetUserDetail(id)
}

/** 冻结用户 */
export function freezeUser(id: number) {
  return mockFreezeUser(id)
}

/** 解冻用户 */
export function unfreezeUser(id: number) {
  return mockUnfreezeUser(id)
}

/** 重置密码 */
export function resetUserPassword(id: number) {
  return mockResetUserPassword(id)
}

/** 获取用户画像 */
export function getUserProfile(id: number) {
  return mockGetUserProfile(id)
}

/** 获取充电记录列表 */
export function getChargeRecordList(params: {
  phone?: string
  startTime?: string
  endTime?: string
  page: number
  pageSize: number
}) {
  return mockGetChargeRecordList(params)
}

/** 获取投诉建议列表 */
export function getComplaintList(params: {
  phone?: string
  type?: ComplaintType
  status?: HandleStatus
  startTime?: string
  endTime?: string
  page: number
  pageSize: number
}) {
  return mockGetComplaintList(params)
}

/** 处理投诉 */
export function handleComplaint(id: number, result: string) {
  return mockHandleComplaint(id, result)
}

/** 获取用户反馈列表 */
export function getFeedbackList(params: {
  phone?: string
  replyStatus?: ReplyStatus
  page: number
  pageSize: number
}) {
  return mockGetFeedbackList(params)
}

/** 回复用户反馈 */
export function replyFeedback(id: number, content: string) {
  return mockReplyFeedback(id, content)
}
