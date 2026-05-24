<template>
  <div class="page-container station-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">站点管理</h1>
      <p class="page-subtitle">管理充电站点，支持站点的增删改查和状态管理</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon total">
          <i class="iconfont-sys" v-html="'&#xe851;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ stats.total }}</p>
          <p class="stat-label">站点总数</p>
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
        <div class="stat-icon orders">
          <i class="iconfont-sys" v-html="'&#xe70f;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ stats.todayOrders }}</p>
          <p class="stat-label">今日订单</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon revenue">
          <i class="iconfont-sys" v-html="'&#xe6f5;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ stats.todayRevenue }}</p>
          <p class="stat-label">今日营收</p>
        </div>
      </div>
    </div>

    <!-- 站点列表 -->
    <ElCard shadow="never" class="table-card">
      <template #header>
        <div class="table-header">
          <div class="header-left">
            <ElInput
              v-model="filters.stationName"
              placeholder="站点名称"
              clearable
              class="filter-input"
            />
            <ElSelect
              v-model="filters.status"
              placeholder="站点状态"
              clearable
              class="filter-select"
            >
              <ElOption label="正常" value="normal" />
              <ElOption label="停用" value="disabled" />
            </ElSelect>
            <ElSelect
              v-model="filters.region"
              placeholder="所属区域"
              clearable
              class="filter-select"
            >
              <ElOption label="海淀区" value="haidian" />
              <ElOption label="朝阳区" value="chaoyang" />
              <ElOption label="东城区" value="dongcheng" />
              <ElOption label="西城区" value="xicheng" />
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
          <ElButton type="primary" @click="addStation">
            <i class="iconfont-sys" v-html="'&#xe6b9;'" style="margin-right: 4px"></i>
            新增站点
          </ElButton>
        </div>
      </template>

      <ElTable v-loading="loading" :data="stationList" style="width: 100%">
        <ElTableColumn prop="stationName" label="站点名称" min-width="180" />
        <ElTableColumn prop="address" label="站点地址" min-width="250" show-overflow-tooltip />
        <ElTableColumn prop="deviceCount" label="设备数量" width="100" align="center" />
        <ElTableColumn prop="onlineCount" label="在线设备" width="100" align="center">
          <template #default="{ row }">
            <span class="online-count">{{ row.onlineCount }}</span>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="todayOrders" label="今日订单" width="100" align="center" />
        <ElTableColumn prop="todayRevenue" label="今日营收" width="120" align="right">
          <template #default="{ row }">
            <span class="revenue">¥ {{ row.todayRevenue }}</span>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <ElSwitch v-model="row.status" @change="toggleStatus(row)" />
          </template>
        </ElTableColumn>
        <ElTableColumn label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <ElButton link type="primary" @click="viewDetail(row)">详情</ElButton>
            <ElButton link type="primary" @click="editStation(row)">编辑</ElButton>
            <ElButton link type="danger" @click="deleteStation(row)">删除</ElButton>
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

    <!-- 站点详情弹窗 -->
    <ElDialog
      v-model="detailVisible"
      :title="selectedStation?.stationName || '站点详情'"
      width="700px"
    >
      <div v-if="selectedStation" class="station-detail">
        <div class="detail-section">
          <h3>基本信息</h3>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">站点名称</span>
              <span class="detail-value">{{ selectedStation.stationName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">站点状态</span>
              <span class="status-badge" :class="selectedStation.status">
                {{ selectedStation.status === 'normal' ? '正常' : '停用' }}
              </span>
            </div>
            <div class="detail-item full-width">
              <span class="detail-label">站点地址</span>
              <span class="detail-value">{{ selectedStation.address }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">所在区域</span>
              <span class="detail-value">{{ selectedStation.region }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">设备数量</span>
              <span class="detail-value">{{ selectedStation.deviceCount }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h3>运营信息</h3>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">运营开始时间</span>
              <span class="detail-value">{{ selectedStation.openTime }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">运营结束时间</span>
              <span class="detail-value">{{ selectedStation.closeTime }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">电价</span>
              <span class="detail-value">{{ selectedStation.electricityPrice }} 元/kWh</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">服务费</span>
              <span class="detail-value">{{ selectedStation.serviceFee }} 元/kWh</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h3>今日数据</h3>
          <div class="stats-row">
            <div class="stat-item">
              <span class="stat-value">{{ selectedStation.todayOrders }}</span>
              <span class="stat-label">今日订单</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ selectedStation.todayCharging }} kWh</span>
              <span class="stat-label">今日充电量</span>
            </div>
            <div class="stat-item">
              <span class="stat-value revenue">¥ {{ selectedStation.todayRevenue }}</span>
              <span class="stat-label">今日营收</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h3>设备列表</h3>
          <ElTable :data="selectedStation.devices" style="width: 100%" size="small">
            <ElTableColumn prop="deviceNo" label="设备编号" width="120" />
            <ElTableColumn prop="deviceName" label="设备名称" min-width="120" />
            <ElTableColumn prop="deviceType" label="设备类型" width="80" align="center">
              <template #default="{ row }">
                {{ row.deviceType === 'fast' ? '直流桩' : '交流桩' }}
              </template>
            </ElTableColumn>
            <ElTableColumn prop="status" label="状态" width="80" align="center">
              <template #default="{ row }">
                <span class="device-status" :class="row.status">
                  {{ getDeviceStatusText(row.status) }}
                </span>
              </template>
            </ElTableColumn>
          </ElTable>
        </div>
      </div>
      <template #footer>
        <ElButton @click="detailVisible = false">关闭</ElButton>
      </template>
    </ElDialog>

    <!-- 新增/编辑站点弹窗 -->
    <ElDialog
      v-model="stationDialogVisible"
      :title="isEdit ? '编辑站点' : '新增站点'"
      width="600px"
      @closed="resetStationForm"
    >
      <ElForm
        ref="stationFormRef"
        :model="stationForm"
        :rules="stationFormRules"
        label-width="100px"
      >
        <ElFormItem label="站点名称" prop="stationName">
          <ElInput v-model="stationForm.stationName" placeholder="请输入站点名称" />
        </ElFormItem>
        <ElFormItem label="站点地址" prop="address">
          <ElInput v-model="stationForm.address" placeholder="请输入站点详细地址" />
        </ElFormItem>
        <ElFormItem label="所在区域" prop="region">
          <ElSelect v-model="stationForm.region" placeholder="请选择区域" style="width: 100%">
            <ElOption label="海淀区" value="海淀区" />
            <ElOption label="朝阳区" value="朝阳区" />
            <ElOption label="东城区" value="东城区" />
            <ElOption label="西城区" value="西城区" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="运营时间" required>
          <div class="time-range">
            <ElTimeSelect
              v-model="stationForm.openTime"
              placeholder="开始时间"
              start="00:00"
              step="00:30"
              end="23:30"
              style="width: 45%"
            />
            <span class="separator">至</span>
            <ElTimeSelect
              v-model="stationForm.closeTime"
              placeholder="结束时间"
              start="00:00"
              step="00:30"
              end="23:30"
              style="width: 45%"
            />
          </div>
        </ElFormItem>
        <ElFormItem label="电价(元/kWh)" prop="electricityPrice">
          <ElInputNumber
            v-model="stationForm.electricityPrice"
            :min="0"
            :precision="2"
            style="width: 100%"
          />
        </ElFormItem>
        <ElFormItem label="服务费(元/kWh)" prop="serviceFee">
          <ElInputNumber
            v-model="stationForm.serviceFee"
            :min="0"
            :precision="2"
            style="width: 100%"
          />
        </ElFormItem>
        <ElFormItem label="备注">
          <ElInput
            v-model="stationForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="stationDialogVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitStation">确定</ElButton>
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
    ElTimeSelect,
    ElButton,
    ElTable,
    ElTableColumn,
    ElDialog,
    ElForm,
    ElFormItem,
    ElInputNumber,
    ElSwitch,
    ElPagination,
    ElMessageBox,
    ElMessage
  } from 'element-plus'
  import type { FormInstance, FormRules } from 'element-plus'

  defineOptions({ name: 'StationManage' })

  const loading = ref(false)
  const detailVisible = ref(false)
  const stationDialogVisible = ref(false)
  const isEdit = ref(false)
  const selectedStation = ref<any>(null)
  const stationFormRef = ref<FormInstance>()

  // 统计数据
  const stats = reactive({
    total: 0,
    online: 0,
    todayOrders: 0,
    todayRevenue: '0.00'
  })

  // 筛选条件
  const filters = reactive({
    stationName: '',
    status: '',
    region: ''
  })

  // 分页
  const pagination = reactive({
    page: 1,
    pageSize: 10,
    total: 0
  })

  // 站点列表
  const stationList = ref([
    {
      id: 1,
      stationName: '科技园充电站',
      address: '北京市海淀区科技路1号院A座',
      region: '海淀区',
      deviceCount: 10,
      onlineCount: 8,
      todayOrders: 45,
      todayRevenue: '1256.80',
      status: 'normal',
      openTime: '00:00',
      closeTime: '23:59',
      electricityPrice: 1.2,
      serviceFee: 0.5,
      todayCharging: 568.5,
      devices: [
        { deviceNo: 'CD-001', deviceName: '充电桩-A001', deviceType: 'fast', status: 'online' },
        { deviceNo: 'CD-002', deviceName: '充电桩-A002', deviceType: 'fast', status: 'online' },
        { deviceNo: 'CD-003', deviceName: '充电桩-B001', deviceType: 'slow', status: 'offline' }
      ]
    },
    {
      id: 2,
      stationName: '商业中心充电站',
      address: '北京市朝阳区商业街88号',
      region: '朝阳区',
      deviceCount: 8,
      onlineCount: 6,
      todayOrders: 32,
      todayRevenue: '892.50',
      status: 'normal',
      openTime: '06:00',
      closeTime: '23:00',
      electricityPrice: 1.5,
      serviceFee: 0.6,
      todayCharging: 386.2,
      devices: [
        { deviceNo: 'CD-004', deviceName: '充电桩-B001', deviceType: 'fast', status: 'online' },
        { deviceNo: 'CD-005', deviceName: '充电桩-B002', deviceType: 'slow', status: 'charging' }
      ]
    },
    {
      id: 3,
      stationName: '住宅小区充电站',
      address: '北京市朝阳区花园路12号',
      region: '朝阳区',
      deviceCount: 5,
      onlineCount: 3,
      todayOrders: 18,
      todayRevenue: '326.00',
      status: 'disabled',
      openTime: '00:00',
      closeTime: '23:59',
      electricityPrice: 1.0,
      serviceFee: 0.4,
      todayCharging: 186.5,
      devices: []
    }
  ])

  // 站点表单
  const stationForm = reactive({
    id: 0,
    stationName: '',
    address: '',
    region: '',
    openTime: '00:00',
    closeTime: '23:59',
    electricityPrice: 1.2,
    serviceFee: 0.5,
    remark: ''
  })

  const stationFormRules: FormRules = {
    stationName: [{ required: true, message: '请输入站点名称', trigger: 'blur' }],
    address: [{ required: true, message: '请输入站点地址', trigger: 'blur' }],
    region: [{ required: true, message: '请选择区域', trigger: 'change' }]
  }

  const getDeviceStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      online: '在线',
      offline: '离线',
      charging: '充电中',
      fault: '故障'
    }
    return statusMap[status] || status
  }

  const viewDetail = (row: (typeof stationList.value)[0]) => {
    selectedStation.value = row
    detailVisible.value = true
  }

  const toggleStatus = (row: (typeof stationList.value)[0]) => {
    ElMessage.success(`站点"${row.stationName}"已${row.status === 'normal' ? '启用' : '停用'}`)
  }

  const addStation = () => {
    isEdit.value = false
    stationDialogVisible.value = true
  }

  const editStation = (row: (typeof stationList.value)[0]) => {
    isEdit.value = true
    Object.assign(stationForm, row)
    stationDialogVisible.value = true
  }

  const deleteStation = (row: (typeof stationList.value)[0]) => {
    ElMessageBox.confirm(`确定要删除站点"${row.stationName}"吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      stationList.value = stationList.value.filter((s) => s.id !== row.id)
      updateStats()
      ElMessage.success('站点已删除')
    })
  }

  const submitStation = async () => {
    await stationFormRef.value?.validate()
    if (isEdit.value) {
      const index = stationList.value.findIndex((s) => s.id === stationForm.id)
      if (index !== -1) {
        stationList.value[index] = { ...stationList.value[index], ...stationForm }
      }
      ElMessage.success('站点已更新')
    } else {
      stationList.value.push({
        ...stationForm,
        id: Date.now(),
        deviceCount: 0,
        onlineCount: 0,
        todayOrders: 0,
        todayRevenue: '0.00',
        status: 'normal',
        todayCharging: 0,
        devices: []
      })
      ElMessage.success('站点已创建')
    }
    updateStats()
    stationDialogVisible.value = false
  }

  const resetStationForm = () => {
    stationFormRef.value?.resetFields()
    Object.assign(stationForm, {
      id: 0,
      stationName: '',
      address: '',
      region: '',
      openTime: '00:00',
      closeTime: '23:59',
      electricityPrice: 1.2,
      serviceFee: 0.5,
      remark: ''
    })
  }

  const handleSearch = () => {
    loading.value = true
    setTimeout(() => {
      loading.value = false
    }, 500)
  }

  const handleReset = () => {
    filters.stationName = ''
    filters.status = ''
    filters.region = ''
  }

  const handleSizeChange = (val: number) => {
    pagination.pageSize = val
    pagination.page = 1
  }

  const handlePageChange = (val: number) => {
    pagination.page = val
  }

  const updateStats = () => {
    stats.total = stationList.value.length
    stats.online = stationList.value.reduce((sum, s) => sum + s.onlineCount, 0)
    stats.todayOrders = stationList.value.reduce((sum, s) => sum + s.todayOrders, 0)
    stats.todayRevenue = stationList.value
      .reduce((sum, s) => sum + parseFloat(s.todayRevenue), 0)
      .toFixed(2)
  }

  onMounted(() => {
    pagination.total = stationList.value.length
    updateStats()
  })
</script>

<style lang="scss" scoped>
  .station-page {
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

      &.orders {
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
      }

      &.revenue {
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

      .filter-input {
        width: 150px;
      }

      .filter-select {
        width: 130px;
      }
    }
  }

  .online-count {
    color: #10b981;
    font-weight: 600;
  }

  .revenue {
    color: #8b5cf6;
    font-weight: 600;
  }

  .pagination-container {
    padding: 16px 20px;
    display: flex;
    justify-content: flex-end;
  }

  .status-badge {
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 12px;

    &.normal {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
    }

    &.disabled {
      background: rgba(107, 114, 128, 0.1);
      color: #6b7280;
    }
  }

  .device-status {
    padding: 2px 8px;
    border-radius: 10px;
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

  .station-detail {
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
        }
      }
    }

    .stats-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;

      .stat-item {
        text-align: center;
        padding: 16px;
        background: var(--el-bg-color);
        border-radius: 8px;

        .stat-value {
          display: block;
          font-size: 20px;
          font-weight: 600;
          color: var(--el-text-color-primary);
          margin-bottom: 4px;

          &.revenue {
            color: #8b5cf6;
          }
        }

        .stat-label {
          font-size: 12px;
          color: var(--el-text-color-secondary);
        }
      }
    }
  }

  .time-range {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;

    .separator {
      color: var(--el-text-color-secondary);
    }
  }
</style>
