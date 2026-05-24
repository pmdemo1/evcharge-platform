<template>
  <div class="page-container appointment-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">充电桩预约管理</h1>
      <p class="page-subtitle">管理充电桩预约记录，支持预约的查看、取消等操作</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon total">
          <i class="iconfont-sys" v-html="'&#xe70f;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ stats.total }}</p>
          <p class="stat-label">全部预约</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon pending">
          <i class="iconfont-sys" v-html="'&#xe70f;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ stats.pending }}</p>
          <p class="stat-label">待使用</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon used">
          <i class="iconfont-sys" v-html="'&#xe720;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ stats.used }}</p>
          <p class="stat-label">已使用</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon cancelled">
          <i class="iconfont-sys" v-html="'&#xe720;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ stats.cancelled }}</p>
          <p class="stat-label">已取消/超时</p>
        </div>
      </div>
    </div>

    <!-- 预约列表 -->
    <ElCard shadow="never" class="table-card">
      <template #header>
        <div class="table-header">
          <div class="header-left">
            <ElInput
              v-model="filters.appointmentNo"
              placeholder="预约编号"
              clearable
              class="filter-input"
            />
            <ElInput
              v-model="filters.userName"
              placeholder="用户名称"
              clearable
              class="filter-input"
            />
            <ElSelect
              v-model="filters.status"
              placeholder="预约状态"
              clearable
              class="filter-select"
            >
              <ElOption label="待使用" value="pending" />
              <ElOption label="已使用" value="used" />
              <ElOption label="已取消" value="cancelled" />
              <ElOption label="超时" value="expired" />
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
        </div>
      </template>

      <ElTable v-loading="loading" :data="appointmentList" style="width: 100%">
        <ElTableColumn
          prop="appointmentNo"
          label="预约编号"
          min-width="180"
          show-overflow-tooltip
        />
        <ElTableColumn prop="userName" label="用户名称" width="100" />
        <ElTableColumn prop="userPhone" label="手机号码" width="130" />
        <ElTableColumn prop="deviceNo" label="设备编号" width="120" />
        <ElTableColumn prop="stationName" label="站点名称" min-width="150" show-overflow-tooltip />
        <ElTableColumn prop="appointmentTime" label="预约开始时间" width="160" />
        <ElTableColumn prop="duration" label="预约时长(小时)" width="120" align="center" />
        <ElTableColumn prop="status" label="预约状态" width="100" align="center">
          <template #default="{ row }">
            <span class="status-badge" :class="row.status">
              {{ getStatusText(row.status) }}
            </span>
          </template>
        </ElTableColumn>
        <ElTableColumn label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <ElButton link type="primary" @click="viewDetail(row)">查看详情</ElButton>
            <ElButton
              v-if="row.status === 'pending'"
              link
              type="danger"
              @click="cancelAppointment(row)"
            >
              取消预约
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

    <!-- 预约详情弹窗 -->
    <ElDialog v-model="detailVisible" title="预约详情" width="600px">
      <div v-if="selectedAppointment" class="appointment-detail">
        <div class="detail-section">
          <h3>预约信息</h3>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">预约编号</span>
              <span class="detail-value">{{ selectedAppointment.appointmentNo }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">预约状态</span>
              <span class="status-badge" :class="selectedAppointment.status">
                {{ getStatusText(selectedAppointment.status) }}
              </span>
            </div>
            <div class="detail-item">
              <span class="detail-label">预约开始时间</span>
              <span class="detail-value">{{ selectedAppointment.appointmentTime }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">预约时长</span>
              <span class="detail-value">{{ selectedAppointment.duration }} 小时</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h3>用户信息</h3>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">用户姓名</span>
              <span class="detail-value">{{ selectedAppointment.userName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">手机号码</span>
              <span class="detail-value">{{ selectedAppointment.userPhone }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h3>设备信息</h3>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">设备编号</span>
              <span class="detail-value">{{ selectedAppointment.deviceNo }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">设备类型</span>
              <span class="detail-value">{{
                selectedAppointment.deviceType === 'fast' ? '直流桩' : '交流桩'
              }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h3>站点信息</h3>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">站点名称</span>
              <span class="detail-value">{{ selectedAppointment.stationName }}</span>
            </div>
            <div class="detail-item full-width">
              <span class="detail-label">站点地址</span>
              <span class="detail-value">{{ selectedAppointment.stationAddress }}</span>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <ElButton @click="detailVisible = false">关闭</ElButton>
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
    ElPagination,
    ElMessageBox,
    ElMessage
  } from 'element-plus'

  defineOptions({ name: 'AppointmentManage' })

  const loading = ref(false)
  const detailVisible = ref(false)
  const selectedAppointment = ref<any>(null)

  // 统计数据
  const stats = reactive({
    total: 0,
    pending: 0,
    used: 0,
    cancelled: 0
  })

  // 筛选条件
  const filters = reactive({
    appointmentNo: '',
    userName: '',
    status: '',
    dateRange: null as [Date, Date] | null
  })

  // 分页
  const pagination = reactive({
    page: 1,
    pageSize: 10,
    total: 0
  })

  // 预约列表
  const appointmentList = ref([
    {
      id: 1,
      appointmentNo: 'APT20240523001',
      userName: '张三',
      userPhone: '13800138001',
      deviceNo: 'CD-001',
      deviceType: 'fast',
      stationName: '科技园充电站',
      stationAddress: '北京市海淀区科技路1号院A座',
      appointmentTime: '2024-05-23 14:00:00',
      duration: 2,
      status: 'pending'
    },
    {
      id: 2,
      appointmentNo: 'APT20240523002',
      userName: '李四',
      userPhone: '13800138002',
      deviceNo: 'CD-002',
      deviceType: 'fast',
      stationName: '商业中心充电站',
      stationAddress: '北京市朝阳区商业街88号',
      appointmentTime: '2024-05-23 15:00:00',
      duration: 3,
      status: 'pending'
    },
    {
      id: 3,
      appointmentNo: 'APT20240522001',
      userName: '王五',
      userPhone: '13800138003',
      deviceNo: 'CD-005',
      deviceType: 'slow',
      stationName: '住宅小区充电站',
      stationAddress: '北京市朝阳区花园路12号',
      appointmentTime: '2024-05-22 10:00:00',
      duration: 4,
      status: 'used'
    },
    {
      id: 4,
      appointmentNo: 'APT20240521001',
      userName: '赵六',
      userPhone: '13800138004',
      deviceNo: 'CD-003',
      deviceType: 'slow',
      stationName: '科技园充电站',
      stationAddress: '北京市海淀区科技路1号院A座',
      appointmentTime: '2024-05-21 09:00:00',
      duration: 2,
      status: 'expired'
    }
  ])

  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      pending: '待使用',
      used: '已使用',
      cancelled: '已取消',
      expired: '超时'
    }
    return statusMap[status] || status
  }

  const viewDetail = (row: (typeof appointmentList.value)[0]) => {
    selectedAppointment.value = row
    detailVisible.value = true
  }

  const cancelAppointment = (row: (typeof appointmentList.value)[0]) => {
    ElMessageBox.confirm('确认取消该预约？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      row.status = 'cancelled'
      updateStats()
      ElMessage.success('预约已取消')
    })
  }

  const handleSearch = () => {
    loading.value = true
    setTimeout(() => {
      loading.value = false
    }, 500)
  }

  const handleReset = () => {
    filters.appointmentNo = ''
    filters.userName = ''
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
    stats.total = appointmentList.value.length
    stats.pending = appointmentList.value.filter((a) => a.status === 'pending').length
    stats.used = appointmentList.value.filter((a) => a.status === 'used').length
    stats.cancelled = appointmentList.value.filter(
      (a) => a.status === 'cancelled' || a.status === 'expired'
    ).length
  }

  onMounted(() => {
    pagination.total = appointmentList.value.length
    updateStats()
  })
</script>

<style lang="scss" scoped>
  .appointment-page {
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

      &.pending {
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
      }

      &.used {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }

      &.cancelled {
        background: rgba(107, 114, 128, 0.1);
        color: #6b7280;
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
        width: 150px;
      }

      .filter-select {
        width: 130px;
      }

      .date-range-picker {
        width: 260px;
      }
    }
  }

  .status-badge {
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 12px;

    &.pending {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
    }

    &.used {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
    }

    &.cancelled {
      background: rgba(107, 114, 128, 0.1);
      color: #6b7280;
    }

    &.expired {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }
  }

  .pagination-container {
    padding: 16px 20px;
    display: flex;
    justify-content: flex-end;
  }

  .appointment-detail {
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
  }
</style>
