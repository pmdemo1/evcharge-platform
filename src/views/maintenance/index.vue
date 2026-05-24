<template>
  <div class="page-container maintenance-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">设备维护记录</h1>
      <p class="page-subtitle">管理设备维护历史，记录设备维修和保养信息</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon total">
          <i class="iconfont-sys" v-html="'&#xe70f;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ stats.total }}</p>
          <p class="stat-label">维护总数</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon repair">
          <i class="iconfont-sys" v-html="'&#xe70f;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ stats.repair }}</p>
          <p class="stat-label">维修次数</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon maintain">
          <i class="iconfont-sys" v-html="'&#xe720;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ stats.maintain }}</p>
          <p class="stat-label">保养次数</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon cost">
          <i class="iconfont-sys" v-html="'&#xe6f5;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">¥ {{ stats.totalCost }}</p>
          <p class="stat-label">维护总成本</p>
        </div>
      </div>
    </div>

    <!-- 维护记录列表 -->
    <ElCard shadow="never" class="table-card">
      <template #header>
        <div class="table-header">
          <div class="header-left">
            <ElInput
              v-model="filters.deviceNo"
              placeholder="设备编号"
              clearable
              class="filter-input"
            />
            <ElSelect
              v-model="filters.maintenanceType"
              placeholder="维护类型"
              clearable
              class="filter-select"
            >
              <ElOption label="维修" value="repair" />
              <ElOption label="保养" value="maintain" />
              <ElOption label="巡检" value="inspection" />
            </ElSelect>
            <ElSelect
              v-model="filters.status"
              placeholder="维护状态"
              clearable
              class="filter-select"
            >
              <ElOption label="待处理" value="pending" />
              <ElOption label="处理中" value="processing" />
              <ElOption label="已完成" value="completed" />
            </ElSelect>
            <ElDatePicker
              v-model="filters.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              class="date-range-picker"
            />
            <ElButton type="primary" @click="handleSearch">
              <i class="iconfont-sys" v-html="'&#xe6b9;'" style="margin-right: 4px"></i>
              搜索
            </ElButton>
            <ElButton @click="handleReset">
              <i class="iconfont-sys" v-html="'&#xe6b9;'" style="margin-right: 4px"></i>
              重置
            </ElButton>
          </div>
          <ElButton type="primary" @click="addRecord">
            <i class="iconfont-sys" v-html="'&#xe6b9;'" style="margin-right: 4px"></i>
            新增记录
          </ElButton>
        </div>
      </template>

      <ElTable v-loading="loading" :data="maintenanceList" style="width: 100%">
        <ElTableColumn prop="recordNo" label="记录编号" width="150" />
        <ElTableColumn prop="deviceNo" label="设备编号" width="130" />
        <ElTableColumn prop="deviceName" label="设备名称" min-width="150" />
        <ElTableColumn prop="stationName" label="所属站点" min-width="150" show-overflow-tooltip />
        <ElTableColumn prop="maintenanceType" label="维护类型" width="100" align="center">
          <template #default="{ row }">
            <span class="type-badge" :class="row.maintenanceType">
              {{ getMaintenanceTypeText(row.maintenanceType) }}
            </span>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="description" label="维护内容" min-width="200" show-overflow-tooltip />
        <ElTableColumn prop="maintainer" label="维护人员" width="100" />
        <ElTableColumn prop="cost" label="维护成本(元)" width="120" align="right">
          <template #default="{ row }">
            <span class="cost-value">¥ {{ row.cost }}</span>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <span class="status-badge" :class="row.status">
              {{ getStatusText(row.status) }}
            </span>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="maintenanceTime" label="维护时间" width="160" />
        <ElTableColumn label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <ElButton link type="primary" @click="viewDetail(row)">详情</ElButton>
            <ElButton
              v-if="row.status === 'pending' || row.status === 'processing'"
              link
              type="success"
              @click="completeRecord(row)"
            >
              完成
            </ElButton>
          </template>
        </ElTableColumn>
      </ElTable>

      <div class="pagination-container">
        <ElPagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </ElCard>

    <!-- 维护详情弹窗 -->
    <ElDialog v-model="detailVisible" title="维护记录详情" width="600px">
      <div v-if="selectedRecord" class="maintenance-detail">
        <div class="detail-section">
          <h3>基本信息</h3>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">记录编号</span>
              <span class="detail-value">{{ selectedRecord.recordNo }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">维护类型</span>
              <span class="type-badge" :class="selectedRecord.maintenanceType">
                {{ getMaintenanceTypeText(selectedRecord.maintenanceType) }}
              </span>
            </div>
            <div class="detail-item">
              <span class="detail-label">设备编号</span>
              <span class="detail-value">{{ selectedRecord.deviceNo }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">设备名称</span>
              <span class="detail-value">{{ selectedRecord.deviceName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">所属站点</span>
              <span class="detail-value">{{ selectedRecord.stationName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">维护状态</span>
              <span class="status-badge" :class="selectedRecord.status">
                {{ getStatusText(selectedRecord.status) }}
              </span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h3>维护详情</h3>
          <div class="detail-grid">
            <div class="detail-item full-width">
              <span class="detail-label">维护内容</span>
              <span class="detail-value">{{ selectedRecord.description }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">维护人员</span>
              <span class="detail-value">{{ selectedRecord.maintainer }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">联系方式</span>
              <span class="detail-value">{{ selectedRecord.maintainerPhone }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">维护时间</span>
              <span class="detail-value">{{ selectedRecord.maintenanceTime }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">维护成本</span>
              <span class="detail-value cost">¥ {{ selectedRecord.cost }}</span>
            </div>
          </div>
        </div>

        <div v-if="selectedRecord.images?.length" class="detail-section">
          <h3>现场图片</h3>
          <div class="image-list">
            <img
              v-for="(img, index) in selectedRecord.images"
              :key="index"
              :src="img"
              class="maintenance-image"
            />
          </div>
        </div>
      </div>
      <template #footer>
        <ElButton @click="detailVisible = false">关闭</ElButton>
      </template>
    </ElDialog>

    <!-- 新增维护记录弹窗 -->
    <ElDialog
      v-model="recordDialogVisible"
      title="新增维护记录"
      width="500px"
      @closed="resetRecordForm"
    >
      <ElForm ref="recordFormRef" :model="recordForm" :rules="recordFormRules" label-width="100px">
        <ElFormItem label="设备" prop="deviceId">
          <ElSelect v-model="recordForm.deviceId" placeholder="请选择设备" style="width: 100%">
            <ElOption
              v-for="device in deviceList"
              :key="device.id"
              :label="`${device.deviceName} (${device.deviceNo})`"
              :value="device.id"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="维护类型" prop="maintenanceType">
          <ElSelect
            v-model="recordForm.maintenanceType"
            placeholder="请选择维护类型"
            style="width: 100%"
          >
            <ElOption label="维修" value="repair" />
            <ElOption label="保养" value="maintain" />
            <ElOption label="巡检" value="inspection" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="维护人员" prop="maintainer">
          <ElInput v-model="recordForm.maintainer" placeholder="请输入维护人员姓名" />
        </ElFormItem>
        <ElFormItem label="联系方式" prop="maintainerPhone">
          <ElInput v-model="recordForm.maintainerPhone" placeholder="请输入联系电话" />
        </ElFormItem>
        <ElFormItem label="维护时间" prop="maintenanceTime">
          <ElDatePicker
            v-model="recordForm.maintenanceTime"
            type="datetime"
            placeholder="请选择维护时间"
            style="width: 100%"
          />
        </ElFormItem>
        <ElFormItem label="维护成本" prop="cost">
          <ElInputNumber v-model="recordForm.cost" :min="0" :precision="2" style="width: 100%" />
        </ElFormItem>
        <ElFormItem label="维护内容" prop="description">
          <ElInput
            v-model="recordForm.description"
            type="textarea"
            :rows="3"
            placeholder="请描述维护内容"
          />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="recordDialogVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitRecord">确定</ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, onMounted } from 'vue'
  import {
    ElCard,
    ElInput,
    ElSelect,
    ElOption,
    ElDatePicker,
    ElButton,
    ElTable,
    ElTableColumn,
    ElDialog,
    ElForm,
    ElFormItem,
    ElInputNumber,
    ElPagination,
    ElMessage
  } from 'element-plus'
  import type { FormInstance, FormRules } from 'element-plus'

  defineOptions({ name: 'MaintenanceRecord' })

  const loading = ref(false)
  const detailVisible = ref(false)
  const recordDialogVisible = ref(false)
  const selectedRecord = ref<any>(null)
  const recordFormRef = ref<FormInstance>()

  // 统计数据
  const stats = reactive({
    total: 0,
    repair: 0,
    maintain: 0,
    totalCost: '0.00'
  })

  // 筛选条件
  const filters = reactive({
    deviceNo: '',
    maintenanceType: '',
    status: '',
    dateRange: null as [Date, Date] | null
  })

  // 分页
  const pagination = reactive({
    page: 1,
    pageSize: 10,
    total: 0
  })

  // 设备列表
  const deviceList = ref([
    { id: 1, deviceNo: 'CD-001', deviceName: '充电桩-A001' },
    { id: 2, deviceNo: 'CD-002', deviceName: '充电桩-A002' },
    { id: 3, deviceNo: 'CD-003', deviceName: '充电桩-B001' },
    { id: 4, deviceNo: 'CD-004', deviceName: '充电桩-B002' },
    { id: 5, deviceNo: 'CD-005', deviceName: '充电桩-C001' }
  ])

  // 维护记录表单
  const recordForm = reactive({
    deviceId: 0,
    maintenanceType: '',
    maintainer: '',
    maintainerPhone: '',
    maintenanceTime: '',
    cost: 0,
    description: ''
  })

  const recordFormRules: FormRules = {
    deviceId: [{ required: true, message: '请选择设备', trigger: 'change' }],
    maintenanceType: [{ required: true, message: '请选择维护类型', trigger: 'change' }],
    maintainer: [{ required: true, message: '请输入维护人员', trigger: 'blur' }],
    maintenanceTime: [{ required: true, message: '请选择维护时间', trigger: 'change' }],
    description: [{ required: true, message: '请输入维护内容', trigger: 'blur' }]
  }

  // 维护记录列表
  const maintenanceList = ref([
    {
      id: 1,
      recordNo: 'MNT20240523001',
      deviceNo: 'CD-001',
      deviceName: '充电桩-A001',
      stationName: '科技园充电站',
      maintenanceType: 'repair',
      description: '充电接口松动维修，更换损坏的连接线',
      maintainer: '张师傅',
      maintainerPhone: '13800138001',
      cost: 350.0,
      status: 'completed',
      maintenanceTime: '2024-05-23 10:30:00',
      images: []
    },
    {
      id: 2,
      recordNo: 'MNT20240522001',
      deviceNo: 'CD-003',
      deviceName: '充电桩-B001',
      stationName: '科技园充电站',
      maintenanceType: 'maintain',
      description: '例行保养，清洁设备内部灰尘，检查电路',
      maintainer: '李师傅',
      maintainerPhone: '13800138002',
      cost: 150.0,
      status: 'completed',
      maintenanceTime: '2024-05-22 14:00:00',
      images: []
    },
    {
      id: 3,
      recordNo: 'MNT20240521001',
      deviceNo: 'CD-005',
      deviceName: '充电桩-C001',
      stationName: '商业中心充电站',
      maintenanceType: 'repair',
      description: '显示屏故障，需要更换显示屏组件',
      maintainer: '王师傅',
      maintainerPhone: '13800138003',
      cost: 800.0,
      status: 'processing',
      maintenanceTime: '2024-05-21 09:00:00',
      images: []
    },
    {
      id: 4,
      recordNo: 'MNT20240520001',
      deviceNo: 'CD-002',
      deviceName: '充电桩-A002',
      stationName: '科技园充电站',
      maintenanceType: 'inspection',
      description: '设备巡检，所有功能正常',
      maintainer: '赵师傅',
      maintainerPhone: '13800138004',
      cost: 50.0,
      status: 'completed',
      maintenanceTime: '2024-05-20 16:00:00',
      images: []
    },
    {
      id: 5,
      recordNo: 'MNT20240519001',
      deviceNo: 'CD-004',
      deviceName: '充电桩-B002',
      stationName: '商业中心充电站',
      maintenanceType: 'repair',
      description: '充电模块故障，正在等待配件',
      maintainer: '刘师傅',
      maintainerPhone: '13800138005',
      cost: 1200.0,
      status: 'pending',
      maintenanceTime: '2024-05-19 11:00:00',
      images: []
    }
  ])

  const getMaintenanceTypeText = (type: string) => {
    const typeMap: Record<string, string> = {
      repair: '维修',
      maintain: '保养',
      inspection: '巡检'
    }
    return typeMap[type] || type
  }

  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      pending: '待处理',
      processing: '处理中',
      completed: '已完成'
    }
    return statusMap[status] || status
  }

  const viewDetail = (row: (typeof maintenanceList.value)[0]) => {
    selectedRecord.value = row
    detailVisible.value = true
  }

  const addRecord = () => {
    recordDialogVisible.value = true
  }

  const completeRecord = (row: (typeof maintenanceList.value)[0]) => {
    row.status = 'completed'
    updateStats()
    ElMessage.success('维护记录已完成')
  }

  const submitRecord = async () => {
    await recordFormRef.value?.validate()
    const device = deviceList.value.find((d) => d.id === recordForm.deviceId)
    if (device) {
      maintenanceList.value.unshift({
        id: Date.now(),
        recordNo: `MNT${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${String(maintenanceList.value.length + 1).padStart(3, '0')}`,
        deviceNo: device.deviceNo,
        deviceName: device.deviceName,
        stationName: '科技园充电站',
        maintenanceType: recordForm.maintenanceType,
        description: recordForm.description,
        maintainer: recordForm.maintainer,
        maintainerPhone: recordForm.maintainerPhone,
        cost: recordForm.cost,
        status: 'pending',
        maintenanceTime: recordForm.maintenanceTime,
        images: []
      })
      updateStats()
      recordDialogVisible.value = false
      ElMessage.success('维护记录已添加')
    }
  }

  const resetRecordForm = () => {
    recordFormRef.value?.resetFields()
    Object.assign(recordForm, {
      deviceId: 0,
      maintenanceType: '',
      maintainer: '',
      maintainerPhone: '',
      maintenanceTime: '',
      cost: 0,
      description: ''
    })
  }

  const handleSearch = () => {
    loading.value = true
    setTimeout(() => {
      loading.value = false
    }, 500)
  }

  const handleReset = () => {
    filters.deviceNo = ''
    filters.maintenanceType = ''
    filters.status = ''
    filters.dateRange = null
  }

  const handleSizeChange = (val: number) => {
    pagination.pageSize = val
    pagination.page = 1
  }

  const handlePageChange = (val: number) => {
    pagination.page = val
  }

  const updateStats = () => {
    stats.total = maintenanceList.value.length
    stats.repair = maintenanceList.value.filter((m) => m.maintenanceType === 'repair').length
    stats.maintain = maintenanceList.value.filter((m) => m.maintenanceType === 'maintain').length
    stats.totalCost = maintenanceList.value.reduce((sum, m) => sum + m.cost, 0).toFixed(2)
  }

  onMounted(() => {
    pagination.total = maintenanceList.value.length
    updateStats()
  })
</script>

<style lang="scss" scoped>
  .maintenance-page {
    padding: 20px;
    background: var(--el-bg-color-page);
    min-height: 100vh;
  }

  .page-header {
    margin-bottom: 24px;

    .page-title {
      font-size: 24px;
      font-weight: 600;
      color: var(--el-text-color-primary);
      margin: 0 0 8px 0;
    }

    .page-subtitle {
      font-size: 14px;
      color: var(--el-text-color-secondary);
      margin: 0;
    }
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 24px;
  }

  .stat-card {
    background: var(--el-bg-color-page);
    border-radius: 12px;
    padding: 20px;
    display: flex;
    align-items: center;
    gap: 16px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

    .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;

      &.total {
        background: rgba(59, 130, 246, 0.1);
        color: #3b82f6;
      }

      &.repair {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }

      &.maintain {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }

      &.cost {
        background: rgba(139, 92, 246, 0.1);
        color: #8b5cf6;
      }
    }

    .stat-content {
      .stat-value {
        font-size: 28px;
        font-weight: 600;
        color: var(--el-text-color-primary);
        margin: 0 0 4px 0;
      }

      .stat-label {
        font-size: 14px;
        color: var(--el-text-color-secondary);
        margin: 0;
      }
    }
  }

  .table-card {
    border: none;
    border-radius: 12px;

    :deep(.el-card__header) {
      padding: 16px 20px;
      border-bottom: 1px solid var(--el-border-color-light);
    }

    :deep(.el-card__body) {
      padding: 0;
    }
  }

  .table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-left {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;

      .filter-input {
        width: 130px;
      }

      .filter-select {
        width: 120px;
      }

      .date-range-picker {
        width: 260px;
      }
    }
  }

  .type-badge {
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 12px;

    &.repair {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    &.maintain {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
    }

    &.inspection {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
    }
  }

  .status-badge {
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 12px;

    &.pending {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    &.processing {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
    }

    &.completed {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
    }
  }

  .cost-value {
    color: #8b5cf6;
    font-weight: 600;
  }

  .pagination-container {
    padding: 16px 20px;
    display: flex;
    justify-content: flex-end;
  }

  .maintenance-detail {
    .detail-section {
      margin-bottom: 24px;
      padding-bottom: 24px;
      border-bottom: 1px solid var(--el-border-color-light);

      &:last-child {
        margin-bottom: 0;
        padding-bottom: 0;
        border-bottom: none;
      }

      h3 {
        font-size: 14px;
        font-weight: 600;
        color: var(--el-text-color-primary);
        margin: 0 0 16px 0;
      }
    }

    .detail-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;

      .detail-item {
        display: flex;
        flex-direction: column;
        gap: 4px;

        &.full-width {
          grid-column: 1 / -1;
        }

        .detail-label {
          font-size: 12px;
          color: var(--el-text-color-secondary);
        }

        .detail-value {
          font-size: 14px;
          color: var(--el-text-color-primary);
          font-weight: 500;

          &.cost {
            color: #8b5cf6;
          }
        }
      }
    }

    .image-list {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;

      .maintenance-image {
        width: 120px;
        height: 80px;
        object-fit: cover;
        border-radius: 8px;
        cursor: pointer;
      }
    }
  }
</style>
