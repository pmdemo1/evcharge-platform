/**
 * 用户管理 Mock 数据
 */

import type {
  UserInfo,
  UserProfile,
  ChargeRecord,
  Complaint,
  Feedback,
  MemberLevel,
  UserStatus,
  OrderStatus,
  ComplaintType,
  HandleStatus,
  ReplyStatus
} from '@/types/user'

// 模拟用户数据存储（模块级变量持久化）
const userList: UserInfo[] = [
  {
    id: 1,
    username: '张三',
    phone: '13800138001',
    memberLevel: 'gold',
    totalConsumption: 6890.5,
    balance: 320.5,
    registerTime: '2025-03-15 10:23:45',
    status: 'normal'
  },
  {
    id: 2,
    username: '李四',
    phone: '13800138002',
    memberLevel: 'silver',
    totalConsumption: 2580.0,
    balance: 150.0,
    registerTime: '2025-05-20 14:30:00',
    status: 'normal'
  },
  {
    id: 3,
    username: '王五',
    phone: '13800138003',
    memberLevel: 'normal',
    totalConsumption: 580.0,
    balance: 80.0,
    registerTime: '2025-08-10 09:15:30',
    status: 'frozen'
  },
  {
    id: 4,
    username: '赵六',
    phone: '13800138004',
    memberLevel: 'gold',
    totalConsumption: 12500.0,
    balance: 500.0,
    registerTime: '2025-01-05 16:45:20',
    status: 'normal'
  },
  {
    id: 5,
    username: '孙七',
    phone: '13800138005',
    memberLevel: 'silver',
    totalConsumption: 1890.5,
    balance: 200.0,
    registerTime: '2025-06-18 11:20:00',
    status: 'normal'
  },
  {
    id: 6,
    username: '周八',
    phone: '13800138006',
    memberLevel: 'normal',
    totalConsumption: 120.0,
    balance: 50.0,
    registerTime: '2025-10-01 08:30:15',
    status: 'normal'
  },
  {
    id: 7,
    username: '吴九',
    phone: '13800138007',
    memberLevel: 'gold',
    totalConsumption: 8500.0,
    balance: 280.0,
    registerTime: '2025-02-28 13:50:40',
    status: 'frozen'
  },
  {
    id: 8,
    username: '郑十',
    phone: '13800138008',
    memberLevel: 'silver',
    totalConsumption: 3200.0,
    balance: 180.0,
    registerTime: '2025-04-12 15:10:25',
    status: 'normal'
  }
]

const userIdCounter = 9

// 模拟充电记录数据
const chargeRecords: ChargeRecord[] = [
  {
    id: 1,
    orderNo: 'ORD2025100100001',
    chargeStartTime: '2025-10-01 08:30:00',
    duration: 120,
    amount: 35.5,
    fee: 38.5,
    status: 'completed'
  },
  {
    id: 2,
    orderNo: 'ORD2025100200001',
    chargeStartTime: '2025-10-02 14:20:00',
    duration: 90,
    amount: 28.3,
    fee: 30.3,
    status: 'completed'
  },
  {
    id: 3,
    orderNo: 'ORD2025100300001',
    chargeStartTime: '2025-10-03 20:15:00',
    duration: 150,
    amount: 45.2,
    fee: 48.2,
    status: 'refunded'
  }
]

const chargeRecordIdCounter = 4

// 模拟投诉建议数据
const complaints: Complaint[] = [
  {
    id: 1,
    complaintNo: 'CMP2025100100001',
    username: '张三',
    phone: '13800138001',
    type: 'device',
    content: '2号充电桩充电速度太慢，影响使用体验',
    createTime: '2025-10-01 10:30:00',
    status: 'completed',
    handleTime: '2025-10-01 14:20:00',
    handleResult: '已安排技术人员检修，该充电桩已恢复正常充电功率'
  },
  {
    id: 2,
    complaintNo: 'CMP2025100200001',
    username: '李四',
    phone: '13800138002',
    type: 'fee',
    content: '收费明细不清晰，看不懂账单',
    createTime: '2025-10-02 15:45:00',
    status: 'processing'
  },
  {
    id: 3,
    complaintNo: 'CMP2025100300001',
    username: '王五',
    phone: '13800138003',
    type: 'service',
    content: '客服态度不好，需要改进',
    createTime: '2025-10-03 09:20:00',
    status: 'pending'
  }
]

const complaintIdCounter = 4

// 模拟用户反馈数据
const feedbacks: Feedback[] = [
  {
    id: 1,
    feedbackNo: 'FBK2025100100001',
    username: '赵六',
    phone: '13800138004',
    content: '建议增加夜间充电优惠活动',
    createTime: '2025-10-01 16:30:00',
    replyStatus: 'replied',
    replyContent: '感谢您的建议，我们会认真考虑并适时推出相关优惠活动',
    replyTime: '2025-10-02 10:15:00'
  },
  {
    id: 2,
    feedbackNo: 'FBK2025100200001',
    username: '孙七',
    phone: '13800138005',
    content: '希望APP能增加预约充电桩功能',
    createTime: '2025-10-02 11:45:00',
    replyStatus: 'pending'
  }
]

const feedbackIdCounter = 3

/**
 * 获取用户列表
 */
export function getUserList(params: {
  username?: string
  phone?: string
  memberLevel?: MemberLevel
  status?: UserStatus
  startTime?: string
  endTime?: string
  page: number
  pageSize: number
}): Promise<{ code: number; data: { list: UserInfo[]; total: number } }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filteredList = [...userList]

      // 按条件筛选
      if (params.username) {
        filteredList = filteredList.filter((user) =>
          user.username.toLowerCase().includes(params.username!.toLowerCase())
        )
      }
      if (params.phone) {
        filteredList = filteredList.filter((user) => user.phone.includes(params.phone!))
      }
      if (params.memberLevel) {
        filteredList = filteredList.filter((user) => user.memberLevel === params.memberLevel)
      }
      if (params.status) {
        filteredList = filteredList.filter((user) => user.status === params.status)
      }
      if (params.startTime) {
        filteredList = filteredList.filter((user) => user.registerTime >= params.startTime!)
      }
      if (params.endTime) {
        filteredList = filteredList.filter((user) => user.registerTime <= params.endTime!)
      }

      // 分页
      const total = filteredList.length
      const start = (params.page - 1) * params.pageSize
      const end = start + params.pageSize
      const list = filteredList.slice(start, end)

      resolve({
        code: 200,
        data: { list, total }
      })
    }, 300)
  })
}

/**
 * 获取用户详情
 */
export function getUserDetail(id: number): Promise<{ code: number; data: UserInfo }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const user = userList.find((u) => u.id === id)
      if (user) {
        resolve({ code: 200, data: user })
      } else {
        resolve({ code: 404, data: null as any })
      }
    }, 200)
  })
}

/**
 * 冻结用户
 */
export function freezeUser(id: number): Promise<{ code: number; message: string }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const user = userList.find((u) => u.id === id)
      if (user) {
        user.status = 'frozen'
        resolve({ code: 200, message: '用户已冻结' })
      } else {
        resolve({ code: 404, message: '用户不存在' })
      }
    }, 300)
  })
}

/**
 * 解冻用户
 */
export function unfreezeUser(id: number): Promise<{ code: number; message: string }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const user = userList.find((u) => u.id === id)
      if (user) {
        user.status = 'normal'
        resolve({ code: 200, message: '用户已解冻' })
      } else {
        resolve({ code: 404, message: '用户不存在' })
      }
    }, 300)
  })
}

/**
 * 重置密码
 */
export function resetUserPassword(id: number): Promise<{ code: number; message: string }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const user = userList.find((u) => u.id === id)
      if (user) {
        resolve({ code: 200, message: '密码重置成功，已发送至用户手机' })
      } else {
        resolve({ code: 404, message: '用户不存在' })
      }
    }, 300)
  })
}

/**
 * 获取用户画像
 */
export function getUserProfile(id: number): Promise<{ code: number; data: UserProfile }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const user = userList.find((u) => u.id === id)
      if (user) {
        // 模拟用户画像数据
        const profile: UserProfile = {
          userId: user.id,
          username: user.username,
          phone: user.phone,
          // 充电习惯分析
          chargeTimePreference: [
            { name: '凌晨', value: 15 },
            { name: '上午', value: 25 },
            { name: '下午', value: 35 },
            { name: '晚上', value: 25 }
          ],
          chargeFrequencyByMonth: [
            { month: '5月', count: 8 },
            { month: '6月', count: 12 },
            { month: '7月', count: 15 },
            { month: '8月', count: 10 },
            { month: '9月', count: 18 },
            { month: '10月', count: 14 }
          ],
          favoriteStations: [
            { name: '中心充电站', count: 25 },
            { name: '东区充电站', count: 18 },
            { name: '南区充电站', count: 12 },
            { name: '西区充电站', count: 8 },
            { name: '北区充电站', count: 5 }
          ],
          avgChargeAmount: user.totalConsumption / 20,
          // 消费等级
          consumptionLevel:
            user.totalConsumption >= 2000
              ? 'high'
              : user.totalConsumption >= 500
                ? 'medium'
                : 'low',
          totalConsumption: user.totalConsumption,
          // 活跃度统计
          loginFrequency: 5,
          chargeFrequencyWeekly: 3,
          lastActiveTime: '2025-10-03 15:30:00',
          activityLevel: 'high'
        }
        resolve({ code: 200, data: profile })
      } else {
        resolve({ code: 404, data: null as any })
      }
    }, 300)
  })
}

/**
 * 获取充电记录列表
 */
export function getChargeRecordList(params: {
  phone?: string
  startTime?: string
  endTime?: string
  page: number
  pageSize: number
}): Promise<{ code: number; data: { list: ChargeRecord[]; total: number } }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filteredList = [...chargeRecords]

      if (params.phone) {
        // 查找该手机号对应的用户
        const user = userList.find((u) => u.phone === params.phone)
        if (user) {
          // 模拟为该用户添加充电记录
          filteredList = chargeRecords.filter(
            (_, index) => index === (user.id - 1) % chargeRecords.length
          )
        }
      }

      const total = filteredList.length
      const start = (params.page - 1) * params.pageSize
      const end = start + params.pageSize
      const list = filteredList.slice(start, end)

      resolve({
        code: 200,
        data: { list, total }
      })
    }, 300)
  })
}

/**
 * 获取投诉建议列表
 */
export function getComplaintList(params: {
  phone?: string
  type?: ComplaintType
  status?: HandleStatus
  startTime?: string
  endTime?: string
  page: number
  pageSize: number
}): Promise<{ code: number; data: { list: Complaint[]; total: number } }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filteredList = [...complaints]

      if (params.phone) {
        filteredList = filteredList.filter((c) => c.phone.includes(params.phone!))
      }
      if (params.type) {
        filteredList = filteredList.filter((c) => c.type === params.type)
      }
      if (params.status) {
        filteredList = filteredList.filter((c) => c.status === params.status)
      }

      const total = filteredList.length
      const start = (params.page - 1) * params.pageSize
      const end = start + params.pageSize
      const list = filteredList.slice(start, end)

      resolve({
        code: 200,
        data: { list, total }
      })
    }, 300)
  })
}

/**
 * 处理投诉
 */
export function handleComplaint(
  id: number,
  result: string
): Promise<{ code: number; message: string }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const complaint = complaints.find((c) => c.id === id)
      if (complaint) {
        complaint.status = 'completed'
        complaint.handleTime = new Date().toLocaleString()
        complaint.handleResult = result
        resolve({ code: 200, message: '处理成功' })
      } else {
        resolve({ code: 404, message: '投诉不存在' })
      }
    }, 300)
  })
}

/**
 * 获取用户反馈列表
 */
export function getFeedbackList(params: {
  phone?: string
  replyStatus?: ReplyStatus
  page: number
  pageSize: number
}): Promise<{ code: number; data: { list: Feedback[]; total: number } }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      let filteredList = [...feedbacks]

      if (params.phone) {
        filteredList = filteredList.filter((f) => f.phone.includes(params.phone!))
      }
      if (params.replyStatus) {
        filteredList = filteredList.filter((f) => f.replyStatus === params.replyStatus)
      }

      const total = filteredList.length
      const start = (params.page - 1) * params.pageSize
      const end = start + params.pageSize
      const list = filteredList.slice(start, end)

      resolve({
        code: 200,
        data: { list, total }
      })
    }, 300)
  })
}

/**
 * 回复用户反馈
 */
export function replyFeedback(
  id: number,
  content: string
): Promise<{ code: number; message: string }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const feedback = feedbacks.find((f) => f.id === id)
      if (feedback) {
        feedback.replyStatus = 'replied'
        feedback.replyContent = content
        feedback.replyTime = new Date().toLocaleString()
        resolve({ code: 200, message: '回复成功' })
      } else {
        resolve({ code: 404, message: '反馈不存在' })
      }
    }, 300)
  })
}
