<template>
  <div class="page-container device-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">设备管理</h1>
      <p class="page-subtitle">管理充电设备，支持设备的启用、停用和故障报修</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon total">
          <i class="iconfont-sys" v-html="'&#xe851;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ stats.total }}</p>
          <p class="stat-label">设备总数</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon online">
          <i class="iconfont-sys" v-html="'&#xe851;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ stats.online }}</p>
          <p class="stat-label">在线设备</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon charging">
          <i class="iconfont-sys" v-html="'&#xe81c;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ stats.charging }}</p>
          <p class="stat-label">充电中</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon fault">
          <i class="iconfont-sys" v-html="'&#xe720;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ stats.fault }}</p>
          <p class="stat-label">故障设备</p>
        </div>
      </div>
    </div>

    <!-- 设备列表 -->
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
            <ElInput
              v-model="filters.stationName"
              placeholder="站点名称"
              clearable
              class="filter-input"
            />
            <ElSelect
              v-model="filters.deviceType"
              placeholder="设备类型"
              clearable
              class="filter-select"
            >
              <ElOption label="直流桩" value="fast" />
              <ElOption label="交流桩" value="slow" />
            </ElSelect>
            <ElSelect
              v-model="filters.status"
              placeholder="设备状态"
              clearable
              class="filter-select"
            >
              <ElOption label="在线" value="online" />
              <ElOption label="离线" value="offline" />
              <ElOption label="充电中" value="charging" />
              <ElOption label="故障" value="fault" />
            </ElSelect>
            <ElButton type="primary" @click="handleSearch">
              <i class="iconfont-sys" v-html="'&#xe6b9;'" style="margin-right: 4px"></i>
              搜索
            </ElButton>
            <ElButton @click="handleReset">
              <i class="iconfont-sys" v-html="'&#xe6b9;'" style="margin-right: 4px"></i>
              重置
            </ElButton>
          </div>
        </div>
      </template>

      <ElTable v-loading="loading" :data="deviceList" style="width: 100%">
        <ElTableColumn prop="deviceNo" label="设备编号" width="130" />
        <ElTableColumn prop="deviceName" label="设备名称" min-width="150" />
        <ElTableColumn prop="deviceType" label="设备类型" width="100" align="center">
          <template #default="{ row }">
            <span class="type-badge" :class="row.deviceType">
              {{ row.deviceType === 'fast' ? '直流桩' : '交流桩' }}
            </span>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="stationName" label="所属站点" min-width="150" show-overflow-tooltip />
        <ElTableColumn prop="power" label="功率(kW)" width="100" align="right" />
        <ElTableColumn prop="voltage" label="电压(V)" width="100" align="right" />
        <ElTableColumn prop="current" label="电流(A)" width="100" align="right" />
        <ElTableColumn prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <span class="status-badge" :class="row.status">
              {{ getStatusText(row.status) }}
            </span>
          </template>
        </ElTableColumn>
        <ElTableColumn label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <ElButton
              v-if="row.status === 'offline'"
              link
              type="success"
              @click="enableDevice(row)"
            >
              启用
            </ElButton>
            <ElButton
              v-if="row.status === 'online' || row.status === 'charging'"
              link
              type="warning"
              @click="disableDevice(row)"
            >
              停用
            </ElButton>
            <ElButton v-if="row.status !== 'fault'" link type="danger" @click="reportFault(row)">
              故障报修
            </ElButton>
            <ElButton
              v-if="row.status === 'fault'"
              link
              type="success"
              @click="repairComplete(row)"
            >
              修复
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

    <!-- 故障报修弹窗 -->
    <ElDialog v-model="faultDialogVisible" title="故障报修" width="450px">
      <ElForm ref="faultFormRef" :model="faultForm" label-width="80px">
        <ElFormItem label="设备">
          <span>{{ faultForm.deviceName }}</span>
        </ElFormItem>
        <ElFormItem label="设备编号">
          <span>{{ faultForm.deviceNo }}</span>
        </ElFormItem>
        <ElFormItem label="故障类型" prop="faultType">
          <ElSelect v-model="faultForm.faultType" placeholder="请选择故障类型" style="width: 100%">
            <ElOption label="硬件故障" value="hardware" />
            <ElOption label="软件故障" value="software" />
            <ElOption label="通信故障" value="communication" />
            <ElOption label="电气故障" value="electrical" />
            <ElOption label="其他故障" value="other" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="故障描述" prop="description">
          <ElInput
            v-model="faultForm.description"
            type="textarea"
            :rows="3"
            placeholder="请描述故障情况"
          />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="faultDialogVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitFault">提交报修</ElButton>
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
    ElButton,
    ElTable,
    ElTableColumn,
    ElDialog,
    ElForm,
    ElFormItem,
    ElPagination,
    ElMessage
  } from 'element-plus'
  import type { FormInstance } from 'element-plus'

  defineOptions({ name: 'DeviceManage' })

  const loading = ref(false)
  const faultDialogVisible = ref(false)
  const faultFormRef = ref<FormInstance>()

  // 统计数据
  const stats = reactive({
    total: 0,
    online: 0,
    charging: 0,
    fault: 0
  })

  // 筛选条件
  const filters = reactive({
    deviceNo: '',
    stationName: '',
    deviceType: '',
    status: ''
  })

  // 分页
  const pagination = reactive({
    page: 1,
    pageSize: 10,
    total: 0
  })

  // 故障表单
  const faultForm = reactive({
    deviceId: 0,
    deviceName: '',
    deviceNo: '',
    faultType: '',
    description: ''
  })

  // 设备列表
  const deviceList = ref([
    {
      id: 1,
      deviceNo: 'CD-001',
      deviceName: '充电桩-A001',
      deviceType: 'fast',
      stationName: '科技园充电站',
      power: 60,
      voltage: 500,
      current: 120,
      status: 'online'
    },
    {
      id: 2,
      deviceNo: 'CD-002',
      deviceName: '充电桩-A002',
      deviceType: 'fast',
      stationName: '科技园充电站',
      power: 60,
      voltage: 500,
      current: 120,
      status: 'charging'
    },
    {
      id: 3,
      deviceNo: 'CD-003',
      deviceName: '充电桩-B001',
      deviceType: 'slow',
      stationName: '科技园充电站',
      power: 7,
      voltage: 220,
      current: 32,
      status: 'offline'
    },
    {
      id: 4,
      deviceNo: 'CD-004',
      deviceName: '充电桩-B002',
      deviceType: 'slow',
      stationName: '商业中心充电站',
      power: 7,
      voltage: 220,
      current: 32,
      status: 'online'
    },
    {
      id: 5,
      deviceNo: 'CD-005',
      deviceName: '充电桩-C001',
      deviceType: 'fast',
      stationName: '商业中心充电站',
      power: 120,
      voltage: 750,
      current: 160,
      status: 'fault'
    },
    {
      id: 6,
      deviceNo: 'CD-006',
      deviceName: '充电桩-C002',
      deviceType: 'fast',
      stationName: '住宅小区充电站',
      power: 60,
      voltage: 500,
      current: 120,
      status: 'online'
    }
  ])

  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      online: '在线',
      offline: '离线',
      charging: '充电中',
      fault: '故障'
    }
    return statusMap[status] || status
  }

  const enableDevice = (row: (typeof deviceList.value)[0]) => {
    row.status = 'online'
    updateStats()
    ElMessage.success(`设备${row.deviceName}已启用`)
  }

  const disableDevice = (row: (typeof deviceList.value)[0]) => {
    row.status = 'offline'
    updateStats()
    ElMessage.success(`设备${row.deviceName}已停用`)
  }

  const reportFault = (row: (typeof deviceList.value)[0]) => {
    faultForm.deviceId = row.id
    faultForm.deviceName = row.deviceName
    faultForm.deviceNo = row.deviceNo
    faultForm.faultType = ''
    faultForm.description = ''
    faultDialogVisible.value = true
  }

  const repairComplete = (row: (typeof deviceList.value)[0]) => {
    row.status = 'offline'
    updateStats()
    ElMessage.success(`设备${row.deviceName}已修复，请手动启用`)
  }

  const submitFault = () => {
    if (!faultForm.faultType || !faultForm.description) {
      ElMessage.warning('请填写完整的故障信息')
      return
    }
    const device = deviceList.value.find((d) => d.id === faultForm.deviceId)
    if (device) {
      device.status = 'fault'
    }
    updateStats()
    faultDialogVisible.value = false
    ElMessage.success('故障报修已提交')
  }

  const handleSearch = () => {
    loading.value = true
    setTimeout(() => {
      loading.value = false
    }, 500)
  }

  const handleReset = () => {
    filters.deviceNo = ''
    filters.stationName = ''
    filters.deviceType = ''
    filters.status = ''
  }

  const handleSizeChange = (val: number) => {
    pagination.pageSize = val
    pagination.page = 1
  }

  const handlePageChange = (val: number) => {
    pagination.page = val
  }

  const updateStats = () => {
    stats.total = deviceList.value.length
    stats.online = deviceList.value.filter((d) => d.status === 'online').length
    stats.charging = deviceList.value.filter((d) => d.status === 'charging').length
    stats.fault = deviceList.value.filter((d) => d.status === 'fault').length
  }

  onMounted(() => {
    pagination.total = deviceList.value.length
    updateStats()
  })
</script>

<style lang="scss" scoped>
  .device-page {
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

      &.online {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }

      &.charging {
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
      }

      &.fault {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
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

      .filter-input {
        width: 130px;
      }

      .filter-select {
        width: 120px;
      }
    }
  }

  .type-badge {
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 12px;

    &.fast {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
    }

    &.slow {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
    }
  }

  .status-badge {
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 12px;

    &.online {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
    }

    &.offline {
      background: rgba(107, 114, 128, 0.1);
      color: #6b7280;
    }

    &.charging {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    &.fault {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }
  }

  .pagination-container {
    padding: 16px 20px;
    display: flex;
    justify-content: flex-end;
  }
</style>
