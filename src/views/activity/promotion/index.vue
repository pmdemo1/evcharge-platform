<template>
  <div class="page-container">
    <!-- 搜索区域 -->
    <div class="search-bar">
      <el-form :model="filterForm" inline>
        <el-form-item label="活动名称">
          <el-input v-model="filterForm.name" placeholder="请输入活动名称" clearable />
        </el-form-item>
        <el-form-item label="活动类型">
          <el-select v-model="filterForm.type" placeholder="请选择类型" clearable>
            <el-option label="满减活动" value="full_reduction" />
            <el-option label="折扣活动" value="discount" />
            <el-option label="新用户礼包" value="new_user_gift" />
            <el-option label="会员日活动" value="member_day" />
          </el-select>
        </el-form-item>
        <el-form-item label="活动状态">
          <el-select v-model="filterForm.status" placeholder="请选择状态" clearable>
            <el-option label="待开始" value="pending" />
            <el-option label="进行中" value="ongoing" />
            <el-option label="已结束" value="ended" />
          </el-select>
        </el-form-item>
        <el-form-item label="活动时间">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchActivityList">搜索</el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 操作按钮 -->
    <div class="action-bar">
      <el-button type="primary" @click="showAddDialog = true">新增活动</el-button>
    </div>

    <!-- 数据列表 -->
    <el-table :data="tableData" border>
      <el-table-column label="活动名称" prop="name" />
      <el-table-column label="活动类型" prop="type">
        <template #default="scope">
          <el-tag :type="getActivityTypeTagType(scope.row.type)">{{
            getActivityTypeName(scope.row.type)
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="活动时间" prop="startTime">
        <template #default="scope"
          >{{ formatDateTime(scope.row.startTime) }} 至
          {{ formatDateTime(scope.row.endTime) }}</template
        >
      </el-table-column>
      <el-table-column label="参与人数" prop="participantCount" />
      <el-table-column label="核销金额" prop="redeemedAmount">
        <template #default="scope">¥{{ scope.row.redeemedAmount.toFixed(2) }}</template>
      </el-table-column>
      <el-table-column label="活动状态" prop="status">
        <template #default="scope">
          <el-tag :type="getActivityStatusTagType(scope.row.status)">{{
            getActivityStatusName(scope.row.status)
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="300">
        <template #default="scope">
          <el-button size="small" @click="viewDetail(scope.row)">查看详情</el-button>
          <el-button
            size="small"
            @click="editActivity(scope.row)"
            :disabled="scope.row.status === 'ongoing'"
            >编辑</el-button
          >
          <el-button size="small" @click="viewEffect(scope.row)">查看效果</el-button>
          <el-button
            size="small"
            type="danger"
            @click="endActivity(scope.row)"
            :disabled="scope.row.status !== 'ongoing'"
            >结束活动</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <el-pagination
      v-model:current-page="pagination.page"
      v-model:page-size="pagination.pageSize"
      :total="pagination.total"
      :page-sizes="[10, 20, 50, 100]"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="fetchActivityList"
      @current-change="fetchActivityList"
    />

    <!-- 新增/编辑对话框 -->
    <el-dialog :title="isEditing ? '编辑活动' : '新增活动'" v-model="showAddDialog" width="500px">
      <el-form :model="activityForm" label-width="100px">
        <el-form-item label="活动名称" prop="name">
          <el-input v-model="activityForm.name" placeholder="请输入活动名称" />
        </el-form-item>
        <el-form-item label="活动类型" prop="type">
          <el-select v-model="activityForm.type" placeholder="请选择活动类型">
            <el-option label="满减活动" value="full_reduction" />
            <el-option label="折扣活动" value="discount" />
            <el-option label="新用户礼包" value="new_user_gift" />
            <el-option label="会员日活动" value="member_day" />
          </el-select>
        </el-form-item>
        <el-form-item label="活动开始时间" prop="startTime">
          <el-date-picker
            v-model="activityForm.startTime"
            type="datetime"
            placeholder="选择开始时间"
          />
        </el-form-item>
        <el-form-item label="活动结束时间" prop="endTime">
          <el-date-picker
            v-model="activityForm.endTime"
            type="datetime"
            placeholder="选择结束时间"
          />
        </el-form-item>
        <el-form-item label="活动规则" prop="rules">
          <el-input
            v-model="activityForm.rules"
            type="textarea"
            placeholder="请输入活动规则"
            :rows="3"
          />
        </el-form-item>
        <el-form-item label="活动图片" prop="images">
          <el-upload
            action="/api/upload"
            list-type="picture-card"
            :limit="3"
            :on-success="handleImageUpload"
          >
            <el-icon><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="activityForm.remark" type="textarea" placeholder="请输入备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="submitActivity">确定</el-button>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog title="活动详情" v-model="showDetailDialog" width="500px">
      <el-descriptions :column="2" :data="currentActivity">
        <el-descriptions-item label="活动名称">{{ currentActivity?.name }}</el-descriptions-item>
        <el-descriptions-item label="活动类型">{{
          getActivityTypeName(currentActivity?.type)
        }}</el-descriptions-item>
        <el-descriptions-item label="活动时间"
          >{{ formatDateTime(currentActivity?.startTime) }} 至
          {{ formatDateTime(currentActivity?.endTime) }}</el-descriptions-item
        >
        <el-descriptions-item label="参与人数">{{
          currentActivity?.participantCount
        }}</el-descriptions-item>
        <el-descriptions-item label="核销金额"
          >¥{{ currentActivity?.redeemedAmount.toFixed(2) }}</el-descriptions-item
        >
        <el-descriptions-item label="状态">
          <el-tag :type="getActivityStatusTagType(currentActivity?.status)">{{
            getActivityStatusName(currentActivity?.status)
          }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="活动规则" :span="2">{{
          currentActivity?.rules
        }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{
          currentActivity?.remark || '-'
        }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 活动效果分析对话框 -->
    <el-dialog title="活动效果分析" v-model="showEffectDialog" width="800px">
      <div v-if="activityEffect" class="effect-content">
        <div class="effect-stats">
          <div class="stat-item">
            <div class="stat-value">{{ activityEffect.participantCount }}</div>
            <div class="stat-label">参与人数</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ activityEffect.newUserCount }}</div>
            <div class="stat-label">新增用户</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">¥{{ activityEffect.redeemedAmount.toFixed(2) }}</div>
            <div class="stat-label">核销金额</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">¥{{ activityEffect.revenueIncrease.toFixed(2) }}</div>
            <div class="stat-label">带来营收</div>
          </div>
        </div>
        <div class="chart-container">
          <div ref="chartRef" class="chart"></div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, watch, onMounted, nextTick } from 'vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { Plus } from '@element-plus/icons-vue'
  import * as echarts from 'echarts'
  import type { Activity, ActivityType, ActivityStatus, ActivityEffect } from '@/types/activity'
  import {
    getActivityList,
    addActivity,
    updateActivity,
    endActivity as apiEndActivity,
    getActivityEffect
  } from '@/api/activity'

  // 筛选表单
  const filterForm = reactive({
    name: '',
    type: '' as ActivityType | '',
    status: '' as ActivityStatus | '',
    dateRange: [] as string[]
  })

  // 分页
  const pagination = reactive({
    page: 1,
    pageSize: 10,
    total: 0
  })

  // 表格数据
  const tableData = ref<Activity[]>([])

  // 对话框状态
  const showAddDialog = ref(false)
  const showDetailDialog = ref(false)
  const showEffectDialog = ref(false)
  const isEditing = ref(false)
  const submitLoading = ref(false)

  // 当前活动
  const currentActivity = ref<Activity | null>(null)
  const activityEffect = ref<ActivityEffect | null>(null)

  // 活动表单
  const activityForm = reactive({
    name: '',
    type: '' as ActivityType,
    startTime: '',
    endTime: '',
    rules: '',
    images: [] as string[],
    remark: ''
  })

  // 图表引用
  const chartRef = ref<HTMLElement | null>(null)
  let chartInstance: echarts.ECharts | null = null

  // 获取活动类型名称
  function getActivityTypeName(type?: ActivityType): string {
    const typeMap: Record<ActivityType, string> = {
      full_reduction: '满减活动',
      discount: '折扣活动',
      new_user_gift: '新用户礼包',
      member_day: '会员日活动'
    }
    return typeMap[type || 'full_reduction'] || '-'
  }

  // 获取活动类型标签类型
  function getActivityTypeTagType(type?: ActivityType): 'success' | 'warning' | 'info' | 'primary' {
    const typeMap: Record<ActivityType, 'success' | 'warning' | 'info' | 'primary'> = {
      full_reduction: 'success',
      discount: 'warning',
      new_user_gift: 'info',
      member_day: 'primary'
    }
    return typeMap[type || 'full_reduction'] || 'info'
  }

  // 获取活动状态名称
  function getActivityStatusName(status?: ActivityStatus): string {
    const statusMap: Record<ActivityStatus, string> = {
      pending: '待开始',
      ongoing: '进行中',
      ended: '已结束'
    }
    return statusMap[status || 'pending'] || '-'
  }

  // 获取活动状态标签类型
  function getActivityStatusTagType(status?: ActivityStatus): 'primary' | 'success' | 'warning' {
    const statusMap: Record<ActivityStatus, 'primary' | 'success' | 'warning'> = {
      pending: 'primary',
      ongoing: 'success',
      ended: 'warning'
    }
    return statusMap[status || 'pending'] || 'primary'
  }

  // 格式化日期时间
  function formatDateTime(dateTime?: string): string {
    if (!dateTime) return '-'
    return dateTime.replace('T', ' ')
  }

  // 获取活动列表
  async function fetchActivityList() {
    const params = {
      name: filterForm.name || undefined,
      type: filterForm.type || undefined,
      status: filterForm.status || undefined,
      startTime: filterForm.dateRange[0] || undefined,
      endTime: filterForm.dateRange[1] || undefined,
      page: pagination.page,
      pageSize: pagination.pageSize
    }

    try {
      const res = await getActivityList(params)
      tableData.value = res.data.list || []
      pagination.total = res.data.total || 0
    } catch (error) {
      ElMessage.error('获取活动列表失败')
    }
  }

  // 重置筛选
  function resetFilter() {
    filterForm.name = ''
    filterForm.type = ''
    filterForm.status = ''
    filterForm.dateRange = []
    pagination.page = 1
    fetchActivityList()
  }

  // 查看详情
  function viewDetail(row: Activity) {
    currentActivity.value = row
    showDetailDialog.value = true
  }

  // 编辑活动
  function editActivity(row: Activity) {
    isEditing.value = true
    currentActivity.value = row
    activityForm.name = row.name
    activityForm.type = row.type
    activityForm.startTime = row.startTime
    activityForm.endTime = row.endTime
    activityForm.rules = row.rules
    activityForm.images = row.images || []
    activityForm.remark = row.remark
    showAddDialog.value = true
  }

  // 提交活动
  async function submitActivity() {
    if (!activityForm.name) {
      ElMessage.warning('请输入活动名称')
      return
    }
    if (!activityForm.type) {
      ElMessage.warning('请选择活动类型')
      return
    }
    if (!activityForm.startTime || !activityForm.endTime) {
      ElMessage.warning('请选择活动时间')
      return
    }
    if (!activityForm.rules) {
      ElMessage.warning('请输入活动规则')
      return
    }

    submitLoading.value = true
    try {
      const data = {
        name: activityForm.name,
        type: activityForm.type,
        startTime: activityForm.startTime,
        endTime: activityForm.endTime,
        rules: activityForm.rules,
        images: activityForm.images,
        remark: activityForm.remark
      }

      if (isEditing.value && currentActivity.value) {
        await updateActivity(currentActivity.value.id, data)
      } else {
        await addActivity(data)
      }

      ElMessage.success(isEditing.value ? '活动更新成功' : '活动创建成功')
      showAddDialog.value = false
      fetchActivityList()
    } catch (error: any) {
      ElMessage.error(error.message || (isEditing.value ? '更新活动失败' : '创建活动失败'))
    } finally {
      submitLoading.value = false
    }
  }

  // 结束活动
  async function endActivity(row: Activity) {
    try {
      await ElMessageBox.confirm('确认结束该活动？结束后用户将无法继续参与', '提示', {
        type: 'warning'
      })
      await apiEndActivity(row.id)
      ElMessage.success('活动已结束')
      fetchActivityList()
    } catch (error: any) {
      if (error !== 'cancel') {
        ElMessage.error(error.message || '结束活动失败')
      }
    }
  }

  // 查看活动效果
  async function viewEffect(row: Activity) {
    currentActivity.value = row
    try {
      const res = await getActivityEffect(row.id)
      activityEffect.value = res.data
      showEffectDialog.value = true
      await nextTick()
      initChart()
    } catch (error) {
      ElMessage.error('获取活动效果失败')
    }
  }

  // 初始化图表
  function initChart() {
    if (!chartRef.value || !activityEffect.value) return

    if (chartInstance) {
      chartInstance.dispose()
    }

    chartInstance = echarts.init(chartRef.value)
    const option = {
      tooltip: {
        trigger: 'axis'
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: activityEffect.value.trendData.map((item) => item.date)
      },
      yAxis: {
        type: 'value',
        name: '参与人数'
      },
      series: [
        {
          name: '参与人数',
          type: 'line',
          smooth: true,
          data: activityEffect.value.trendData.map((item) => item.count),
          areaStyle: {
            color: 'rgba(64, 158, 255, 0.2)'
          }
        }
      ]
    }
    chartInstance.setOption(option)
  }

  // 图片上传处理
  function handleImageUpload(response: any, file: any, fileList: any) {
    activityForm.images = fileList.map((f: any) => f.url || f.name)
  }

  // 监听对话框关闭
  watch(showAddDialog, (val) => {
    if (!val) {
      isEditing.value = false
      currentActivity.value = null
      activityForm.name = ''
      activityForm.type = 'full_reduction'
      activityForm.startTime = ''
      activityForm.endTime = ''
      activityForm.rules = ''
      activityForm.images = []
      activityForm.remark = ''
    }
  })

  // 监听效果对话框关闭
  watch(showEffectDialog, (val) => {
    if (!val && chartInstance) {
      chartInstance.dispose()
      chartInstance = null
    }
  })

  // 初始化
  fetchActivityList()
</script>

<style scoped>
  .effect-content {
    padding: 20px;
  }

  .effect-stats {
    display: flex;
    justify-content: space-around;
    margin-bottom: 20px;
  }

  .stat-item {
    text-align: center;
    padding: 15px;
    background: #f5f7fa;
    border-radius: 8px;
    min-width: 120px;
  }

  .stat-value {
    font-size: 24px;
    font-weight: bold;
    color: #409eff;
  }

  .stat-label {
    font-size: 14px;
    color: #666;
    margin-top: 5px;
  }

  .chart-container {
    height: 300px;
  }

  .chart {
    width: 100%;
    height: 100%;
  }
</style>
