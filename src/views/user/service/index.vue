<template>
  <div class="page-container">
    <el-card class="main-card" shadow="never">
      <!-- 标签页 -->
      <el-tabs v-model="activeTab">
        <!-- 充电记录 -->
        <el-tab-pane label="充电记录" name="charge">
          <div class="filter-section">
            <el-form :model="chargeFilter" inline>
              <el-form-item label="手机号">
                <el-input
                  v-model="chargeFilter.phone"
                  placeholder="请输入手机号"
                  clearable
                  style="width: 150px"
                />
              </el-form-item>
              <el-form-item label="充电时间">
                <el-date-picker
                  v-model="chargeDateRange"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  value-format="YYYY-MM-DD HH:mm:ss"
                  style="width: 240px"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleChargeSearch">搜索</el-button>
                <el-button @click="handleChargeReset">重置</el-button>
              </el-form-item>
            </el-form>
          </div>

          <div class="table-container">
            <el-table :data="chargeTableData" height="100%" v-loading="chargeLoading">
              <el-table-column prop="orderNo" label="订单编号" min-width="180" />
              <el-table-column prop="chargeStartTime" label="充电时间" width="180" />
              <el-table-column prop="duration" label="充电时长(分钟)" width="130" />
              <el-table-column prop="amount" label="充电量(kWh)" width="120">
                <template #default="{ row }">{{ row.amount.toFixed(2) }}</template>
              </el-table-column>
              <el-table-column prop="fee" label="费用(元)" width="100">
                <template #default="{ row }">¥ {{ row.fee.toFixed(2) }}</template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="getOrderStatusType(row.status)">{{
                    getOrderStatusText(row.status)
                  }}</el-tag>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <div class="pagination-container">
            <el-pagination
              v-model:current-page="chargePagination.page"
              v-model:page-size="chargePagination.pageSize"
              :total="chargePagination.total"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="fetchChargeList"
              @current-change="fetchChargeList"
            />
          </div>
        </el-tab-pane>

        <!-- 投诉建议 -->
        <el-tab-pane label="投诉建议" name="complaint">
          <div class="filter-section">
            <el-form :model="complaintFilter" inline>
              <el-form-item label="手机号">
                <el-input
                  v-model="complaintFilter.phone"
                  placeholder="请输入手机号"
                  clearable
                  style="width: 150px"
                />
              </el-form-item>
              <el-form-item label="类型">
                <el-select
                  v-model="complaintFilter.type"
                  placeholder="全部"
                  clearable
                  style="width: 120px"
                >
                  <el-option label="设备问题" value="device" />
                  <el-option label="服务问题" value="service" />
                  <el-option label="费用问题" value="fee" />
                  <el-option label="其他" value="other" />
                </el-select>
              </el-form-item>
              <el-form-item label="状态">
                <el-select
                  v-model="complaintFilter.status"
                  placeholder="全部"
                  clearable
                  style="width: 120px"
                >
                  <el-option label="待处理" value="pending" />
                  <el-option label="处理中" value="processing" />
                  <el-option label="已完成" value="completed" />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleComplaintSearch">搜索</el-button>
                <el-button @click="handleComplaintReset">重置</el-button>
              </el-form-item>
            </el-form>
          </div>

          <div class="table-container">
            <el-table :data="complaintTableData" height="100%" v-loading="complaintLoading">
              <el-table-column prop="complaintNo" label="投诉编号" min-width="180" />
              <el-table-column prop="username" label="用户" width="100" />
              <el-table-column prop="phone" label="手机号" width="130" />
              <el-table-column prop="type" label="类型" width="100">
                <template #default="{ row }">
                  <el-tag>{{ getComplaintTypeText(row.type) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="content" label="内容" min-width="200" show-overflow-tooltip />
              <el-table-column prop="createTime" label="时间" width="180" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="getHandleStatusType(row.status)">{{
                    getHandleStatusText(row.status)
                  }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="100" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" @click="handleComplaint(row)">处理</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <div class="pagination-container">
            <el-pagination
              v-model:current-page="complaintPagination.page"
              v-model:page-size="complaintPagination.pageSize"
              :total="complaintPagination.total"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="fetchComplaintList"
              @current-change="fetchComplaintList"
            />
          </div>
        </el-tab-pane>

        <!-- 用户反馈 -->
        <el-tab-pane label="用户反馈" name="feedback">
          <div class="filter-section">
            <el-form :model="feedbackFilter" inline>
              <el-form-item label="手机号">
                <el-input
                  v-model="feedbackFilter.phone"
                  placeholder="请输入手机号"
                  clearable
                  style="width: 150px"
                />
              </el-form-item>
              <el-form-item label="回复状态">
                <el-select
                  v-model="feedbackFilter.replyStatus"
                  placeholder="全部"
                  clearable
                  style="width: 120px"
                >
                  <el-option label="待回复" value="pending" />
                  <el-option label="已回复" value="replied" />
                </el-select>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="handleFeedbackSearch">搜索</el-button>
                <el-button @click="handleFeedbackReset">重置</el-button>
              </el-form-item>
            </el-form>
          </div>

          <div class="table-container">
            <el-table :data="feedbackTableData" height="100%" v-loading="feedbackLoading">
              <el-table-column prop="feedbackNo" label="反馈编号" min-width="180" />
              <el-table-column prop="username" label="用户" width="100" />
              <el-table-column prop="phone" label="手机号" width="130" />
              <el-table-column
                prop="content"
                label="反馈内容"
                min-width="200"
                show-overflow-tooltip
              />
              <el-table-column prop="createTime" label="时间" width="180" />
              <el-table-column prop="replyStatus" label="回复状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="row.replyStatus === 'replied' ? 'success' : 'info'">
                    {{ row.replyStatus === 'replied' ? '已回复' : '待回复' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="100" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" @click="handleReply(row)">回复</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <div class="pagination-container">
            <el-pagination
              v-model:current-page="feedbackPagination.page"
              v-model:page-size="feedbackPagination.pageSize"
              :total="feedbackPagination.total"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="fetchFeedbackList"
              @current-change="fetchFeedbackList"
            />
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 处理投诉弹窗 -->
    <el-dialog v-model="complaintDialogVisible" title="处理投诉" width="600px">
      <el-form :model="complaintForm" label-width="80px">
        <el-form-item label="投诉内容">
          <div class="complaint-content">{{ currentComplaint?.content }}</div>
        </el-form-item>
        <el-form-item
          label="处理结果"
          prop="result"
          :rules="[{ required: true, message: '请输入处理结果', trigger: 'blur' }]"
        >
          <el-input
            v-model="complaintForm.result"
            type="textarea"
            :rows="4"
            placeholder="请输入处理结果"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="complaintDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="complaintSubmitLoading" @click="submitComplaint"
          >确定</el-button
        >
      </template>
    </el-dialog>

    <!-- 回复反馈弹窗 -->
    <el-dialog v-model="feedbackDialogVisible" title="回复反馈" width="600px">
      <el-form :model="feedbackForm" label-width="80px">
        <el-form-item label="反馈内容">
          <div class="feedback-content">{{ currentFeedback?.content }}</div>
        </el-form-item>
        <el-form-item
          label="回复内容"
          prop="content"
          :rules="[{ required: true, message: '请输入回复内容', trigger: 'blur' }]"
        >
          <el-input
            v-model="feedbackForm.content"
            type="textarea"
            :rows="4"
            placeholder="请输入回复内容"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="feedbackDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="feedbackSubmitLoading" @click="submitFeedback"
          >确定</el-button
        >
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, onMounted } from 'vue'
  import { ElMessage } from 'element-plus'
  import {
    getChargeRecordList,
    getComplaintList,
    handleComplaint as apiHandleComplaint,
    getFeedbackList,
    replyFeedback
  } from '@/api/user'
  import type {
    ChargeRecord,
    Complaint,
    Feedback,
    ComplaintType,
    HandleStatus,
    ReplyStatus
  } from '@/types/user'

  defineOptions({ name: 'ServiceRecordPage' })

  // 当前激活的标签页
  const activeTab = ref('charge')

  // ==================== 充电记录 ====================
  // 筛选表单
  const chargeFilter = reactive({
    phone: '',
    status: ''
  })

  // 日期范围
  const chargeDateRange = ref<string[]>([])

  // 表格数据
  const chargeTableData = ref<ChargeRecord[]>([])
  const chargeLoading = ref(false)

  // 分页
  const chargePagination = reactive({
    page: 1,
    pageSize: 10,
    total: 0
  })

  // 获取订单状态类型
  function getOrderStatusType(
    status: string
  ): 'success' | 'warning' | 'info' | 'danger' | 'primary' {
    const typeMap: Record<string, 'success' | 'warning' | 'info' | 'danger' | 'primary'> = {
      pending: 'info',
      charging: 'primary',
      completed: 'success',
      refunded: 'warning',
      cancelled: 'danger'
    }
    return typeMap[status] || 'info'
  }

  // 获取订单状态文本
  function getOrderStatusText(status: string) {
    const textMap: Record<string, string> = {
      pending: '待支付',
      charging: '充电中',
      completed: '已完成',
      refunded: '已退款',
      cancelled: '已取消'
    }
    return textMap[status] || status
  }

  // 获取充电记录列表
  async function fetchChargeList() {
    chargeLoading.value = true
    try {
      const params = {
        phone: chargeFilter.phone || undefined,
        startTime: chargeDateRange.value?.[0] || undefined,
        endTime: chargeDateRange.value?.[1] || undefined,
        page: chargePagination.page,
        pageSize: chargePagination.pageSize
      }
      const res = await getChargeRecordList(params)
      if (res.code === 200) {
        chargeTableData.value = res.data.list
        chargePagination.total = res.data.total
      }
    } catch (error) {
      ElMessage.error('获取充电记录失败')
    } finally {
      chargeLoading.value = false
    }
  }

  // 搜索
  function handleChargeSearch() {
    chargePagination.page = 1
    fetchChargeList()
  }

  // 重置
  function handleChargeReset() {
    chargeFilter.phone = ''
    chargeDateRange.value = []
    chargePagination.page = 1
    fetchChargeList()
  }

  // ==================== 投诉建议 ====================
  // 筛选表单
  const complaintFilter = reactive({
    phone: '',
    type: '' as ComplaintType | '',
    status: '' as HandleStatus | ''
  })

  // 表格数据
  const complaintTableData = ref<Complaint[]>([])
  const complaintLoading = ref(false)

  // 分页
  const complaintPagination = reactive({
    page: 1,
    pageSize: 10,
    total: 0
  })

  // 当前选中的投诉
  const currentComplaint = ref<Complaint | null>(null)

  // 投诉表单
  const complaintForm = reactive({
    result: ''
  })

  // 投诉弹窗
  const complaintDialogVisible = ref(false)
  const complaintSubmitLoading = ref(false)

  // 获取投诉类型文本
  function getComplaintTypeText(type: ComplaintType) {
    const textMap: Record<ComplaintType, string> = {
      device: '设备问题',
      service: '服务问题',
      fee: '费用问题',
      other: '其他'
    }
    return textMap[type] || type
  }

  // 获取处理状态类型
  function getHandleStatusType(status: HandleStatus): 'success' | 'warning' | 'info' {
    const typeMap: Record<HandleStatus, 'success' | 'warning' | 'info'> = {
      pending: 'info',
      processing: 'warning',
      completed: 'success'
    }
    return typeMap[status] || 'info'
  }

  // 获取处理状态文本
  function getHandleStatusText(status: HandleStatus) {
    const textMap: Record<HandleStatus, string> = {
      pending: '待处理',
      processing: '处理中',
      completed: '已完成'
    }
    return textMap[status] || status
  }

  // 获取投诉列表
  async function fetchComplaintList() {
    complaintLoading.value = true
    try {
      const params = {
        phone: complaintFilter.phone || undefined,
        type: complaintFilter.type || undefined,
        status: complaintFilter.status || undefined,
        page: complaintPagination.page,
        pageSize: complaintPagination.pageSize
      }
      const res = await getComplaintList(params)
      if (res.code === 200) {
        complaintTableData.value = res.data.list
        complaintPagination.total = res.data.total
      }
    } catch (error) {
      ElMessage.error('获取投诉列表失败')
    } finally {
      complaintLoading.value = false
    }
  }

  // 搜索
  function handleComplaintSearch() {
    complaintPagination.page = 1
    fetchComplaintList()
  }

  // 重置
  function handleComplaintReset() {
    complaintFilter.phone = ''
    complaintFilter.type = ''
    complaintFilter.status = ''
    complaintPagination.page = 1
    fetchComplaintList()
  }

  // 处理投诉
  function handleComplaint(row: Complaint) {
    currentComplaint.value = row
    complaintForm.result = ''
    complaintDialogVisible.value = true
  }

  // 提交投诉处理
  async function submitComplaint() {
    if (!complaintForm.result.trim()) {
      ElMessage.warning('请输入处理结果')
      return
    }

    if (!currentComplaint.value) return

    complaintSubmitLoading.value = true
    try {
      const res = await apiHandleComplaint(currentComplaint.value.id, complaintForm.result)
      if (res.code === 200) {
        ElMessage.success(res.message)
        complaintDialogVisible.value = false
        fetchComplaintList()
      }
    } catch (error) {
      ElMessage.error('处理投诉失败')
    } finally {
      complaintSubmitLoading.value = false
    }
  }

  // ==================== 用户反馈 ====================
  // 筛选表单
  const feedbackFilter = reactive({
    phone: '',
    replyStatus: '' as ReplyStatus | ''
  })

  // 表格数据
  const feedbackTableData = ref<Feedback[]>([])
  const feedbackLoading = ref(false)

  // 分页
  const feedbackPagination = reactive({
    page: 1,
    pageSize: 10,
    total: 0
  })

  // 当前选中的反馈
  const currentFeedback = ref<Feedback | null>(null)

  // 反馈表单
  const feedbackForm = reactive({
    content: ''
  })

  // 反馈弹窗
  const feedbackDialogVisible = ref(false)
  const feedbackSubmitLoading = ref(false)

  // 获取反馈列表
  async function fetchFeedbackList() {
    feedbackLoading.value = true
    try {
      const params = {
        phone: feedbackFilter.phone || undefined,
        replyStatus: feedbackFilter.replyStatus || undefined,
        page: feedbackPagination.page,
        pageSize: feedbackPagination.pageSize
      }
      const res = await getFeedbackList(params)
      if (res.code === 200) {
        feedbackTableData.value = res.data.list
        feedbackPagination.total = res.data.total
      }
    } catch (error) {
      ElMessage.error('获取反馈列表失败')
    } finally {
      feedbackLoading.value = false
    }
  }

  // 搜索
  function handleFeedbackSearch() {
    feedbackPagination.page = 1
    fetchFeedbackList()
  }

  // 重置
  function handleFeedbackReset() {
    feedbackFilter.phone = ''
    feedbackFilter.replyStatus = ''
    feedbackPagination.page = 1
    fetchFeedbackList()
  }

  // 回复反馈
  function handleReply(row: Feedback) {
    currentFeedback.value = row
    feedbackForm.content = ''
    feedbackDialogVisible.value = true
  }

  // 提交反馈回复
  async function submitFeedback() {
    if (!feedbackForm.content.trim()) {
      ElMessage.warning('请输入回复内容')
      return
    }

    if (!currentFeedback.value) return

    feedbackSubmitLoading.value = true
    try {
      const res = await replyFeedback(currentFeedback.value.id, feedbackForm.content)
      if (res.code === 200) {
        ElMessage.success(res.message)
        feedbackDialogVisible.value = false
        fetchFeedbackList()
      }
    } catch (error) {
      ElMessage.error('回复反馈失败')
    } finally {
      feedbackSubmitLoading.value = false
    }
  }

  // 初始化
  onMounted(() => {
    fetchChargeList()
    fetchComplaintList()
    fetchFeedbackList()
  })
</script>

<style scoped>
  .page-container {
    height: 100%;
    display: flex;
    flex-direction: column;
    padding: 20px;
    background-color: #f5f7fa;
  }

  .main-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-radius: 12px;
  }

  .filter-section {
    margin-bottom: 16px;
  }

  .table-container {
    flex: 1;
    overflow: hidden;
    margin-bottom: 16px;
  }

  .pagination-container {
    display: flex;
    justify-content: flex-end;
  }

  .complaint-content,
  .feedback-content {
    padding: 12px;
    background-color: #f5f7fa;
    border-radius: 4px;
    color: #606266;
    line-height: 1.6;
  }
</style>
