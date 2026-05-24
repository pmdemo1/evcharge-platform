<template>
  <div class="page-container order-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">订单管理</h1>
      <p class="page-subtitle">管理用户充电订单，支持订单筛选、详情查看和状态变更</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon total">
          <i class="iconfont-sys" v-html="'&#xe70f;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ stats.total }}</p>
          <p class="stat-label">全部订单</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon pending">
          <i class="iconfont-sys" v-html="'&#xe70f;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ stats.pending }}</p>
          <p class="stat-label">待支付</p>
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
        <div class="stat-icon completed">
          <i class="iconfont-sys" v-html="'&#xe720;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ stats.completed }}</p>
          <p class="stat-label">已完成</p>
        </div>
      </div>
    </div>

    <!-- 订单列表 -->
    <ElCard shadow="never" class="table-card">
      <template #header>
        <div class="table-header">
          <div class="header-left">
            <ElInput
              v-model="filters.orderNo"
              placeholder="订单编号"
              clearable
              class="filter-input"
            />
            <ElInput
              v-model="filters.userPhone"
              placeholder="用户手机号"
              clearable
              class="filter-input"
            />
            <ElSelect
              v-model="filters.status"
              placeholder="订单状态"
              clearable
              class="filter-select"
            >
              <ElOption label="待支付" value="pending" />
              <ElOption label="充电中" value="charging" />
              <ElOption label="已完成" value="completed" />
              <ElOption label="已取消" value="cancelled" />
            </ElSelect>
            <ElSelect
              v-model="filters.stationId"
              placeholder="站点名称"
              clearable
              class="filter-select"
            >
              <ElOption
                v-for="station in stationList"
                :key="station.id"
                :label="station.name"
                :value="station.id"
              />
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

      <ElTable v-loading="loading" :data="orderList" style="width: 100%">
        <ElTableColumn prop="orderNo" label="订单编号" min-width="180" show-overflow-tooltip />
        <ElTableColumn prop="userName" label="用户名称" width="100" />
        <ElTableColumn prop="userPhone" label="用户手机号" width="130" />
        <ElTableColumn prop="deviceNo" label="设备编号" width="120" />
        <ElTableColumn prop="stationName" label="站点名称" min-width="150" show-overflow-tooltip />
        <ElTableColumn prop="chargingAmount" label="充电量(kWh)" width="110" align="right">
          <template #default="{ row }">
            {{ row.chargingAmount }}
          </template>
        </ElTableColumn>
        <ElTableColumn prop="orderAmount" label="订单金额(元)" width="110" align="right">
          <template #default="{ row }"> ¥ {{ row.orderAmount }} </template>
        </ElTableColumn>
        <ElTableColumn prop="status" label="订单状态" width="100" align="center">
          <template #default="{ row }">
            <span class="status-badge" :class="row.status">
              {{ getStatusText(row.status) }}
            </span>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="createTime" label="创建时间" width="160" />
        <ElTableColumn label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <ElButton link type="primary" @click="viewDetail(row)">查看详情</ElButton>
            <ElButton
              v-if="row.status === 'pending' || row.status === 'charging'"
              link
              type="danger"
              @click="cancelOrder(row)"
            >
              取消订单
            </ElButton>
            <ElButton
              v-if="row.status === 'completed'"
              link
              type="warning"
              @click="refundOrder(row)"
            >
              退款
            </ElButton>
            <ElButton
              v-if="row.status === 'charging'"
              link
              type="success"
              @click="endCharging(row)"
            >
              结束充电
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

    <!-- 订单详情弹窗 -->
    <ElDialog v-model="detailVisible" title="订单详情" width="650px">
      <div v-if="selectedOrder" class="order-detail">
        <div class="detail-section">
          <h3>订单信息</h3>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">订单编号</span>
              <span class="detail-value">{{ selectedOrder.orderNo }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">订单状态</span>
              <span class="status-badge" :class="selectedOrder.status">
                {{ getStatusText(selectedOrder.status) }}
              </span>
            </div>
            <div class="detail-item">
              <span class="detail-label">创建时间</span>
              <span class="detail-value">{{ selectedOrder.createTime }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h3>用户信息</h3>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">用户姓名</span>
              <span class="detail-value">{{ selectedOrder.userName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">手机号码</span>
              <span class="detail-value">{{ selectedOrder.userPhone }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h3>设备信息</h3>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">设备编号</span>
              <span class="detail-value">{{ selectedOrder.deviceNo }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">设备类型</span>
              <span class="detail-value">{{
                selectedOrder.deviceType === 'fast' ? '直流桩' : '交流桩'
              }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h3>站点信息</h3>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">站点名称</span>
              <span class="detail-value">{{ selectedOrder.stationName }}</span>
            </div>
            <div class="detail-item full-width">
              <span class="detail-label">站点地址</span>
              <span class="detail-value">{{ selectedOrder.stationAddress }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h3>充电信息</h3>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">开始时间</span>
              <span class="detail-value">{{ selectedOrder.startTime || '-' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">结束时间</span>
              <span class="detail-value">{{ selectedOrder.endTime || '-' }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">充电量</span>
              <span class="detail-value highlight">{{ selectedOrder.chargingAmount }} kWh</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h3>支付信息</h3>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">订单金额</span>
              <span class="detail-value">¥ {{ selectedOrder.orderAmount }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">实付金额</span>
              <span class="detail-value highlight">¥ {{ selectedOrder.paidAmount }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">支付方式</span>
              <span class="detail-value">{{
                selectedOrder.payMethod === 'wechat' ? '微信支付' : '支付宝'
              }}</span>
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

  defineOptions({ name: 'OrderManage' })

  const loading = ref(false)
  const detailVisible = ref(false)
  const selectedOrder = ref<any>(null)

  // 统计数据
  const stats = reactive({
    total: 0,
    pending: 0,
    charging: 0,
    completed: 0
  })

  // 筛选条件
  const filters = reactive({
    orderNo: '',
    userPhone: '',
    status: '',
    stationId: '',
    dateRange: null as [Date, Date] | null
  })

  // 站点列表
  const stationList = ref([
    { id: 1, name: '科技园充电站' },
    { id: 2, name: '商业中心充电站' },
    { id: 3, name: '住宅小区充电站' }
  ])

  // 分页
  const pagination = reactive({
    page: 1,
    pageSize: 10,
    total: 0
  })

  // 订单列表
  const orderList = ref([
    {
      id: 1,
      orderNo: 'ORD20240523001',
      userName: '张三',
      userPhone: '13800138001',
      deviceNo: 'CD-001',
      deviceType: 'fast',
      stationName: '科技园充电站',
      stationAddress: '北京市海淀区科技路1号院A座',
      chargingAmount: 45.5,
      orderAmount: '68.25',
      paidAmount: '68.25',
      status: 'completed',
      createTime: '2024-05-23 09:30:00',
      startTime: '2024-05-23 09:35:00',
      endTime: '2024-05-23 12:15:00',
      payMethod: 'wechat'
    },
    {
      id: 2,
      orderNo: 'ORD20240523002',
      userName: '李四',
      userPhone: '13800138002',
      deviceNo: 'CD-002',
      deviceType: 'fast',
      stationName: '商业中心充电站',
      stationAddress: '北京市朝阳区商业街88号',
      chargingAmount: 28.3,
      orderAmount: '42.45',
      paidAmount: '0.00',
      status: 'charging',
      createTime: '2024-05-23 14:20:00',
      startTime: '2024-05-23 14:25:00',
      endTime: null,
      payMethod: 'alipay'
    },
    {
      id: 3,
      orderNo: 'ORD20240522003',
      userName: '王五',
      userPhone: '13800138003',
      deviceNo: 'CD-005',
      deviceType: 'slow',
      stationName: '住宅小区充电站',
      stationAddress: '北京市朝阳区花园路12号',
      chargingAmount: 0,
      orderAmount: '0.00',
      paidAmount: '0.00',
      status: 'pending',
      createTime: '2024-05-22 18:00:00',
      startTime: null,
      endTime: null,
      payMethod: 'wechat'
    },
    {
      id: 4,
      orderNo: 'ORD20240522002',
      userName: '赵六',
      userPhone: '13800138004',
      deviceNo: 'CD-003',
      deviceType: 'slow',
      stationName: '科技园充电站',
      stationAddress: '北京市海淀区科技路1号院A座',
      chargingAmount: 15.2,
      orderAmount: '22.80',
      paidAmount: '22.80',
      status: 'cancelled',
      createTime: '2024-05-22 10:00:00',
      startTime: null,
      endTime: null,
      payMethod: 'alipay'
    }
  ])

  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      pending: '待支付',
      charging: '充电中',
      completed: '已完成',
      cancelled: '已取消'
    }
    return statusMap[status] || status
  }

  const viewDetail = (row: (typeof orderList.value)[0]) => {
    selectedOrder.value = row
    detailVisible.value = true
  }

  const cancelOrder = (row: (typeof orderList.value)[0]) => {
    ElMessageBox.confirm('确认取消该订单？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      row.status = 'cancelled'
      if (row.status === 'charging' && row.chargingAmount > 0) {
        const refundAmount = (row.chargingAmount * 1.5).toFixed(2)
        ElMessage.success(`订单已取消。实际充电量${row.chargingAmount}kWh，退款¥${refundAmount}`)
      } else {
        ElMessage.success('订单已取消')
      }
      updateStats()
    })
  }

  const refundOrder = (row: (typeof orderList.value)[0]) => {
    ElMessageBox.confirm(`确认退款？退款将按实际充电量计算。`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      const refundAmount = (row.chargingAmount * 1.5).toFixed(2)
      row.paidAmount = '0.00'
      ElMessage.success(`退款成功，已退款¥${refundAmount}`)
    })
  }

  const endCharging = (row: (typeof orderList.value)[0]) => {
    ElMessageBox.confirm('确认结束该充电？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      row.status = 'completed'
      row.endTime = new Date()
        .toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        })
        .replace(/\//g, '-')
      updateStats()
      ElMessage.success('充电已结束，生成订单')
    })
  }

  const handleSearch = () => {
    loading.value = true
    setTimeout(() => {
      loading.value = false
    }, 500)
  }

  const handleReset = () => {
    filters.orderNo = ''
    filters.userPhone = ''
    filters.status = ''
    filters.stationId = ''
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
    stats.total = orderList.value.length
    stats.pending = orderList.value.filter((o) => o.status === 'pending').length
    stats.charging = orderList.value.filter((o) => o.status === 'charging').length
    stats.completed = orderList.value.filter((o) => o.status === 'completed').length
  }

  onMounted(() => {
    pagination.total = orderList.value.length
    updateStats()
  })
</script>

<style lang="scss" scoped>
  .order-page {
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

      &.charging {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }

      &.completed {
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

    &.charging {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    &.completed {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
    }

    &.cancelled {
      background: rgba(107, 114, 128, 0.1);
      color: #6b7280;
    }
  }

  .pagination-container {
    padding: 16px 20px;
    display: flex;
    justify-content: flex-end;
  }

  .order-detail {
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

          &.highlight {
            color: #3b82f6;
            font-size: 16px;
          }
        }
      }
    }
  }
</style>
