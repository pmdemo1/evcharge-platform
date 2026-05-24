<template>
  <div class="page-container queue-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">充电队列管理</h1>
      <p class="page-subtitle">管理充电排队队列，支持队列的查看、取消和手动调度</p>
    </div>

    <div class="queue-content">
      <!-- 左侧：队列列表 -->
      <div class="queue-list-panel">
        <ElCard shadow="never" class="table-card">
          <template #header>
            <div class="card-header">
              <h2 class="card-title">等待队列</h2>
              <span class="queue-count">共 {{ waitingQueue.length }} 人等待</span>
            </div>
          </template>

          <div class="queue-list">
            <div
              v-for="(item, index) in waitingQueue"
              :key="item.id"
              class="queue-item"
              draggable="true"
              @dragstart="onDragStart($event, index)"
              @dragover.prevent
              @drop="onDrop($event, index)"
            >
              <div class="queue-position">{{ index + 1 }}</div>
              <div class="queue-info">
                <div class="queue-header">
                  <span class="user-name">{{ item.userName }}</span>
                  <span class="priority-tag" :class="'priority-' + item.priority">
                    {{ item.priority }}级优先
                  </span>
                </div>
                <div class="queue-detail">
                  <span class="device">{{ item.deviceName }}</span>
                  <span class="separator">|</span>
                  <span class="station">{{ item.stationName }}</span>
                </div>
                <div class="queue-meta">
                  <span class="wait-time">
                    <i class="iconfont-sys" v-html="'&#xe700;'"></i>
                    等待 {{ item.waitMinutes }} 分钟
                  </span>
                  <span class="queue-actions">
                    <ElButton link type="primary" @click="dispatchUser(item)">调度</ElButton>
                    <ElButton link type="danger" @click="cancelQueue(item)">取消</ElButton>
                  </span>
                </div>
              </div>
            </div>

            <div v-if="waitingQueue.length === 0" class="empty-queue">
              <i class="iconfont-sys" v-html="'&#xe720;'"></i>
              <p>暂无等待队列</p>
            </div>
          </div>
        </ElCard>
      </div>

      <!-- 右侧：设备状态 -->
      <div class="device-status-panel">
        <!-- 统计卡片 -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon waiting">
              <i class="iconfont-sys" v-html="'&#xe70f;'"></i>
            </div>
            <div class="stat-content">
              <p class="stat-value">{{ stats.waiting }}</p>
              <p class="stat-label">等待人数</p>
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
            <div class="stat-icon available">
              <i class="iconfont-sys" v-html="'&#xe720;'"></i>
            </div>
            <div class="stat-content">
              <p class="stat-value">{{ stats.available }}</p>
              <p class="stat-label">可用设备</p>
            </div>
          </div>
        </div>

        <!-- 设备列表 -->
        <ElCard shadow="never" class="table-card" style="margin-top: 16px">
          <template #header>
            <div class="card-header">
              <h2 class="card-title">设备状态</h2>
            </div>
          </template>

          <ElTable v-loading="loading" :data="deviceList" style="width: 100%">
            <ElTableColumn prop="deviceName" label="设备名称" min-width="120" />
            <ElTableColumn prop="stationName" label="站点" min-width="120" show-overflow-tooltip />
            <ElTableColumn prop="status" label="状态" width="100" align="center">
              <template #default="{ row }">
                <span class="status-badge" :class="row.status">
                  {{ getStatusText(row.status) }}
                </span>
              </template>
            </ElTableColumn>
            <ElTableColumn prop="currentUser" label="当前用户" width="100" />
            <ElTableColumn label="操作" width="80" align="center">
              <template #default="{ row }">
                <ElButton
                  v-if="row.status === 'idle'"
                  link
                  type="primary"
                  @click="allocateDevice(row)"
                >
                  分配
                </ElButton>
              </template>
            </ElTableColumn>
          </ElTable>
        </ElCard>

        <!-- 调度记录 -->
        <ElCard shadow="never" class="table-card" style="margin-top: 16px">
          <template #header>
            <div class="card-header">
              <h2 class="card-title">最近调度记录</h2>
            </div>
          </template>

          <div class="dispatch-record-list">
            <div v-for="record in dispatchRecords" :key="record.id" class="dispatch-record">
              <div class="record-time">{{ record.time }}</div>
              <div class="record-content">
                <span class="user-name">{{ record.userName }}</span>
                <span class="arrow">→</span>
                <span class="device-name">{{ record.deviceName }}</span>
              </div>
            </div>
          </div>
        </ElCard>
      </div>
    </div>

    <!-- 分配设备弹窗 -->
    <ElDialog v-model="allocateDialogVisible" title="分配设备" width="450px">
      <ElForm ref="allocateFormRef" :model="allocateForm" label-width="80px">
        <ElFormItem label="用户">
          <span>{{ allocateForm.userName }}</span>
        </ElFormItem>
        <ElFormItem label="等待时间">
          <span>{{ allocateForm.waitMinutes }} 分钟</span>
        </ElFormItem>
        <ElFormItem label="分配设备">
          <ElSelect v-model="allocateForm.deviceId" placeholder="请选择设备" style="width: 100%">
            <ElOption
              v-for="device in availableDevices"
              :key="device.id"
              :label="device.deviceName"
              :value="device.id"
            />
          </ElSelect>
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="allocateDialogVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitAllocate">确定分配</ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, onMounted } from 'vue'
  import {
    ElCard,
    ElSelect,
    ElOption,
    ElButton,
    ElTable,
    ElTableColumn,
    ElDialog,
    ElForm,
    ElFormItem,
    ElMessage
  } from 'element-plus'
  import type { FormInstance } from 'element-plus'

  defineOptions({ name: 'QueueManage' })

  const loading = ref(false)
  const dragIndex = ref(-1)

  // 统计数据
  const stats = reactive({
    waiting: 0,
    charging: 0,
    available: 0
  })

  // 等待队列
  const waitingQueue = ref([
    {
      id: 1,
      userName: '张三',
      userPhone: '13800138001',
      deviceName: '充电桩-A001',
      deviceNo: 'CD-001',
      stationName: '科技园充电站',
      priority: 5,
      waitMinutes: 15,
      status: 'waiting'
    },
    {
      id: 2,
      userName: '李四',
      userPhone: '13800138002',
      deviceName: '充电桩-A002',
      deviceNo: 'CD-002',
      stationName: '科技园充电站',
      priority: 3,
      waitMinutes: 8,
      status: 'waiting'
    },
    {
      id: 3,
      userName: '王五',
      userPhone: '13800138003',
      deviceName: '充电桩-B001',
      deviceNo: 'CD-005',
      stationName: '商业中心充电站',
      priority: 2,
      waitMinutes: 3,
      status: 'waiting'
    }
  ])

  // 设备列表
  const deviceList = ref([
    {
      id: 1,
      deviceName: '充电桩-A001',
      stationName: '科技园充电站',
      status: 'charging',
      currentUser: '赵六'
    },
    {
      id: 2,
      deviceName: '充电桩-A002',
      stationName: '科技园充电站',
      status: 'idle',
      currentUser: '-'
    },
    {
      id: 3,
      deviceName: '充电桩-B001',
      stationName: '商业中心充电站',
      status: 'charging',
      currentUser: '钱七'
    },
    {
      id: 4,
      deviceName: '充电桩-B002',
      stationName: '商业中心充电站',
      status: 'idle',
      currentUser: '-'
    },
    {
      id: 5,
      deviceName: '充电桩-C001',
      stationName: '住宅小区充电站',
      status: 'fault',
      currentUser: '-'
    }
  ])

  // 调度记录
  const dispatchRecords = ref([
    { id: 1, time: '14:32:15', userName: '赵六', deviceName: '充电桩-A001' },
    { id: 2, time: '14:25:30', userName: '张三', deviceName: '充电桩-B002' },
    { id: 3, time: '14:18:45', userName: '李四', deviceName: '充电桩-A003' }
  ])

  // 可用设备
  const availableDevices = ref([
    { id: 2, deviceName: '充电桩-A002', stationName: '科技园充电站' },
    { id: 4, deviceName: '充电桩-B002', stationName: '商业中心充电站' }
  ])

  // 分配设备弹窗
  const allocateDialogVisible = ref(false)
  const allocateFormRef = ref<FormInstance>()

  const allocateForm = reactive({
    userId: 0,
    userName: '',
    waitMinutes: 0,
    deviceId: 0 as number | string
  })

  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      idle: '空闲',
      charging: '充电中',
      fault: '故障'
    }
    return statusMap[status] || status
  }

  const onDragStart = (event: DragEvent, index: number) => {
    dragIndex.value = index
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move'
    }
  }

  const onDrop = (event: DragEvent, dropIndex: number) => {
    event.preventDefault()
    if (dragIndex.value !== -1 && dragIndex.value !== dropIndex) {
      const item = waitingQueue.value.splice(dragIndex.value, 1)[0]
      waitingQueue.value.splice(dropIndex, 0, item)
      ElMessage.success('队列顺序已更新')
    }
    dragIndex.value = -1
  }

  const dispatchUser = (item: (typeof waitingQueue.value)[0]) => {
    allocateForm.userId = item.id
    allocateForm.userName = item.userName
    allocateForm.waitMinutes = item.waitMinutes
    allocateForm.deviceId = ''
    allocateDialogVisible.value = true
  }

  const cancelQueue = (item: (typeof waitingQueue.value)[0]) => {
    waitingQueue.value = waitingQueue.value.filter((q) => q.id !== item.id)
    updateStats()
    ElMessage.success(`已取消用户${item.userName}的排队`)
  }

  const allocateDevice = (device: (typeof deviceList.value)[0]) => {
    if (waitingQueue.value.length === 0) {
      ElMessage.warning('暂无可分配的用户')
      return
    }
    const user = waitingQueue.value[0]
    dispatchRecords.value.unshift({
      id: Date.now(),
      time: new Date().toLocaleTimeString('zh-CN'),
      userName: user.userName,
      deviceName: device.deviceName
    })
    waitingQueue.value.shift()
    updateStats()
    ElMessage.success(`已分配${user.userName}到${device.deviceName}`)
  }

  const submitAllocate = () => {
    if (!allocateForm.deviceId) {
      ElMessage.warning('请选择设备')
      return
    }
    const device = deviceList.value.find((d) => d.id === allocateForm.deviceId)
    const user = waitingQueue.value.find((q) => q.id === allocateForm.userId)
    if (device && user) {
      dispatchRecords.value.unshift({
        id: Date.now(),
        time: new Date().toLocaleTimeString('zh-CN'),
        userName: user.userName,
        deviceName: device.deviceName
      })
      waitingQueue.value = waitingQueue.value.filter((q) => q.id !== allocateForm.userId)
      updateStats()
      allocateDialogVisible.value = false
      ElMessage.success(`已分配${user.userName}到${device.deviceName}`)
    }
  }

  const updateStats = () => {
    stats.waiting = waitingQueue.value.length
    stats.charging = deviceList.value.filter((d) => d.status === 'charging').length
    stats.available = deviceList.value.filter((d) => d.status === 'idle').length
  }

  onMounted(() => {
    updateStats()
  })
</script>

<style lang="scss" scoped>
  .queue-page {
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

  .queue-content {
    display: grid;
    grid-template-columns: 1fr 400px;
    gap: 20px;
  }

  .queue-list-panel {
    .queue-list {
      padding: 16px;
      max-height: 600px;
      overflow-y: auto;
    }

    .queue-item {
      display: flex;
      gap: 16px;
      padding: 16px;
      background: var(--el-bg-color);
      border-radius: 8px;
      margin-bottom: 12px;
      cursor: move;
      transition: all 0.3s;

      &:hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      }

      &:last-child {
        margin-bottom: 0;
      }
    }

    .queue-position {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: var(--el-color-primary);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      flex-shrink: 0;
    }

    .queue-info {
      flex: 1;

      .queue-header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;

        .user-name {
          font-weight: 600;
          color: var(--el-text-color-primary);
        }

        .priority-tag {
          padding: 2px 8px;
          border-radius: 10px;
          font-size: 12px;

          &.priority-5 {
            background: rgba(239, 68, 68, 0.1);
            color: #ef4444;
          }

          &.priority-4 {
            background: rgba(245, 158, 11, 0.1);
            color: #f59e0b;
          }

          &.priority-3 {
            background: rgba(59, 130, 246, 0.1);
            color: #3b82f6;
          }

          &.priority-2 {
            background: rgba(16, 185, 129, 0.1);
            color: #10b981;
          }

          &.priority-1 {
            background: rgba(156, 163, 175, 0.1);
            color: #9ca3af;
          }
        }
      }

      .queue-detail {
        font-size: 13px;
        color: var(--el-text-color-secondary);
        margin-bottom: 8px;

        .separator {
          margin: 0 8px;
        }
      }

      .queue-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .wait-time {
          font-size: 13px;
          color: var(--el-text-color-secondary);

          i {
            margin-right: 4px;
          }
        }

        .queue-actions {
          display: flex;
          gap: 8px;
        }
      }
    }

    .empty-queue {
      text-align: center;
      padding: 60px 20px;
      color: var(--el-text-color-secondary);

      i {
        font-size: 48px;
        margin-bottom: 16px;
      }

      p {
        margin: 0;
        font-size: 14px;
      }
    }
  }

  .device-status-panel {
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
    }

    .stat-card {
      background: var(--el-bg-color-page);
      border-radius: 12px;
      padding: 16px;
      display: flex;
      align-items: center;
      gap: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

      .stat-icon {
        width: 40px;
        height: 40px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;

        &.waiting {
          background: rgba(245, 158, 11, 0.1);
          color: #f59e0b;
        }

        &.charging {
          background: rgba(16, 185, 129, 0.1);
          color: #10b981;
        }

        &.available {
          background: rgba(59, 130, 246, 0.1);
          color: #3b82f6;
        }
      }

      .stat-content {
        .stat-value {
          font-size: 22px;
          font-weight: 600;
          color: var(--el-text-color-primary);
          margin: 0 0 2px 0;
        }

        .stat-label {
          font-size: 12px;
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

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .card-title {
        font-size: 16px;
        font-weight: 600;
        color: var(--el-text-color-primary);
        margin: 0;
      }

      .queue-count {
        font-size: 13px;
        color: var(--el-text-color-secondary);
      }
    }

    .status-badge {
      padding: 4px 10px;
      border-radius: 12px;
      font-size: 12px;

      &.idle {
        background: rgba(59, 130, 246, 0.1);
        color: #3b82f6;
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

    .dispatch-record-list {
      padding: 16px;

      .dispatch-record {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 10px 0;
        border-bottom: 1px solid var(--el-border-color-light);

        &:last-child {
          border-bottom: none;
        }

        .record-time {
          width: 80px;
          font-size: 13px;
          color: var(--el-text-color-secondary);
        }

        .record-content {
          flex: 1;
          font-size: 14px;

          .user-name {
            color: var(--el-text-color-primary);
            font-weight: 500;
          }

          .arrow {
            margin: 0 8px;
            color: var(--el-text-color-secondary);
          }

          .device-name {
            color: var(--el-color-primary);
          }
        }
      }
    }
  }
</style>
