<template>
  <div class="page-container monitor-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">运营监控</h1>
      <p class="page-subtitle">实时监控充电设备运行状态</p>
    </div>

    <!-- 设备状态概览 -->
    <div class="stats-grid">
      <div class="stat-card online">
        <div class="stat-icon">
          <i class="iconfont-sys" v-html="'&#xe851;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ deviceStats.online }}</p>
          <p class="stat-label">在线设备</p>
          <div class="stat-trend positive">
            <i class="iconfont-sys" v-html="'&#xe700;'"></i>
            <span>{{ deviceStats.onlineRate }}%</span>
          </div>
        </div>
      </div>
      <div class="stat-card offline">
        <div class="stat-icon">
          <i class="iconfont-sys" v-html="'&#xe850;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ deviceStats.offline }}</p>
          <p class="stat-label">离线设备</p>
          <div class="stat-trend negative">
            <i class="iconfont-sys" v-html="'&#xe701;'"></i>
            <span>{{ deviceStats.offlineRate }}%</span>
          </div>
        </div>
      </div>
      <div class="stat-card charging">
        <div class="stat-icon">
          <i class="iconfont-sys" v-html="'&#xe81c;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ deviceStats.charging }}</p>
          <p class="stat-label">充电中</p>
          <div class="stat-trend">
            <span>实时功率 {{ deviceStats.totalPower }} kW</span>
          </div>
        </div>
      </div>
      <div class="stat-card warning">
        <div class="stat-icon">
          <i class="iconfont-sys" v-html="'&#xe820;'"></i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ deviceStats.alarm }}</p>
          <p class="stat-label">告警设备</p>
          <div class="stat-trend negative">
            <i class="iconfont-sys" v-html="'&#xe60b;'"></i>
            <span>需处理</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 主体内容区 -->
    <div class="content-row">
      <!-- 左侧：实时告警列表 -->
      <div class="main-panel">
        <div class="alarm-section">
          <div class="section-header">
            <h2 class="section-title">实时告警</h2>
            <div class="alarm-filter">
              <button
                v-for="filter in alarmFilters"
                :key="filter.key"
                class="filter-btn"
                :class="{ active: activeAlarmFilter === filter.key }"
                @click="activeAlarmFilter = filter.key"
              >
                {{ filter.label }}
              </button>
            </div>
          </div>
          <div class="alarm-list">
            <div
              v-for="(alarm, index) in filteredAlarms"
              :key="index"
              class="alarm-item"
              :class="alarm.level"
            >
              <div class="alarm-indicator"></div>
              <div class="alarm-content">
                <div class="alarm-header">
                  <span class="alarm-title">{{ alarm.title }}</span>
                  <span class="alarm-time">{{ alarm.time }}</span>
                </div>
                <p class="alarm-desc">{{ alarm.description }}</p>
                <div class="alarm-meta">
                  <span class="alarm-device">{{ alarm.deviceName }}</span>
                  <span class="alarm-location">{{ alarm.location }}</span>
                </div>
              </div>
              <button class="alarm-action" @click="handleAlarmAction(alarm)">
                <i class="iconfont-sys" v-html="'&#xe63b;'"></i>
              </button>
            </div>
            <div v-if="filteredAlarms.length === 0" class="empty-alarm">
              <i class="iconfont-sys" v-html="'&#xe6da;'"></i>
              <span>暂无告警信息</span>
            </div>
          </div>
        </div>

        <!-- 功率监控图表 -->
        <div class="power-chart-section">
          <div class="section-header">
            <h2 class="section-title">实时功率监控</h2>
            <span class="power-total">总功率: {{ currentTotalPower }} kW</span>
          </div>
          <div class="chart-container">
            <ArtLineChart
              :height="'220px'"
              :data="powerData"
              :xAxisData="powerTimeLabels"
              :showAreaColor="true"
              :showTooltip="true"
            />
          </div>
        </div>
      </div>

      <!-- 右侧：设备分布地图 -->
      <div class="side-panel">
        <div class="map-section">
          <div class="section-header">
            <h2 class="section-title">设备分布</h2>
            <select class="location-select">
              <option value="all">全部区域</option>
              <option value="zone1">A区</option>
              <option value="zone2">B区</option>
              <option value="zone3">C区</option>
            </select>
          </div>
          <div class="map-container">
            <div class="map-grid">
              <div
                v-for="(device, index) in devices"
                :key="index"
                class="map-marker"
                :class="device.status"
                :style="{ left: device.x + '%', top: device.y + '%' }"
                @click="showDeviceDetail(device)"
              >
                <div class="marker-icon">
                  <i class="iconfont-sys" v-html="device.icon"></i>
                </div>
                <div class="marker-tooltip">
                  <p class="tooltip-name">{{ device.name }}</p>
                  <p class="tooltip-status" :class="device.status">{{ device.statusText }}</p>
                </div>
              </div>
            </div>
            <div class="map-legend">
              <div class="legend-item">
                <span class="legend-dot online"></span>
                <span>在线</span>
              </div>
              <div class="legend-item">
                <span class="legend-dot offline"></span>
                <span>离线</span>
              </div>
              <div class="legend-item">
                <span class="legend-dot charging"></span>
                <span>充电中</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 设备状态分布 -->
        <div class="status-dist-section">
          <div class="section-header">
            <h2 class="section-title">状态分布</h2>
          </div>
          <div class="status-chart">
            <ArtRingChart
              :data="statusPieData"
              :height="'180px'"
              :showLegend="true"
              legendPosition="bottom"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- 设备详情弹窗 -->
    <ElDialog
      v-model="deviceDetailVisible"
      :title="selectedDevice?.name || '设备详情'"
      width="480px"
    >
      <div v-if="selectedDevice" class="device-detail">
        <div class="detail-row">
          <span class="detail-label">设备编号</span>
          <span class="detail-value">{{ selectedDevice.id }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">设备类型</span>
          <span class="detail-value">{{ selectedDevice.type }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">当前状态</span>
          <span class="detail-value" :class="selectedDevice.status">{{
            selectedDevice.statusText
          }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">功率</span>
          <span class="detail-value">{{ selectedDevice.power }} kW</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">位置</span>
          <span class="detail-value">{{ selectedDevice.location }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">最后更新</span>
          <span class="detail-value">{{ selectedDevice.updateTime }}</span>
        </div>
      </div>
      <template #footer>
        <ElButton @click="deviceDetailVisible = false">关闭</ElButton>
        <ElButton type="primary" @click="handleDeviceControl">远程控制</ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted, onUnmounted } from 'vue'
  import { ElDialog, ElButton } from 'element-plus'
  import ArtLineChart from '@/components/core/charts/art-line-chart/index.vue'
  import ArtRingChart from '@/components/core/charts/art-ring-chart/index.vue'

  defineOptions({ name: 'MonitorOperation' })

  // 设备统计数据
  const deviceStats = ref({
    online: 45,
    offline: 3,
    charging: 12,
    alarm: 2,
    onlineRate: 93.75,
    offlineRate: 6.25,
    totalPower: 285
  })

  // 当前总功率
  const currentTotalPower = ref(285)

  // 告警筛选
  const activeAlarmFilter = ref('all')
  const alarmFilters = [
    { key: 'all', label: '全部' },
    { key: 'critical', label: '严重' },
    { key: 'warning', label: '警告' },
    { key: 'info', label: '提示' }
  ]

  // 告警列表
  const alarmList = ref([
    {
      id: 1,
      title: '设备过温告警',
      description: '设备温度超过安全阈值，当前温度 85°C',
      deviceName: '充电桩-A001',
      location: 'A区-01号车位',
      time: '2分钟前',
      level: 'critical'
    },
    {
      id: 2,
      title: '网络连接异常',
      description: '设备网络连接不稳定，已自动重连3次',
      deviceName: '充电桩-B012',
      location: 'B区-12号车位',
      time: '5分钟前',
      level: 'warning'
    },
    {
      id: 3,
      title: '电量过低',
      description: '设备内置电池电量低于20%，请及时充电',
      deviceName: '充电桩-C008',
      location: 'C区-08号车位',
      time: '15分钟前',
      level: 'warning'
    },
    {
      id: 4,
      title: '充电完成提醒',
      description: '用户已完成充电，总电量 25.6kWh',
      deviceName: '充电桩-A005',
      location: 'A区-05号车位',
      time: '28分钟前',
      level: 'info'
    }
  ])

  const filteredAlarms = computed(() => {
    if (activeAlarmFilter.value === 'all') return alarmList.value
    return alarmList.value.filter((alarm) => alarm.level === activeAlarmFilter.value)
  })

  // 功率数据
  const powerData = ref([120, 145, 130, 165, 150, 180, 175, 190, 210, 195, 220, 205])
  const powerTimeLabels = ref([
    '00:00',
    '02:00',
    '04:00',
    '06:00',
    '08:00',
    '10:00',
    '12:00',
    '14:00',
    '16:00',
    '18:00',
    '20:00',
    '22:00'
  ])

  // 设备分布数据
  const devices = ref([
    {
      id: 'A001',
      name: '充电桩-A001',
      status: 'charging',
      statusText: '充电中',
      type: '直流快充',
      power: 60,
      x: 20,
      y: 25,
      icon: '&#xe81c;',
      location: 'A区-01号车位',
      updateTime: '刚刚'
    },
    {
      id: 'A002',
      name: '充电桩-A002',
      status: 'online',
      statusText: '空闲',
      type: '交流慢充',
      power: 7,
      x: 35,
      y: 25,
      icon: '&#xe851;',
      location: 'A区-02号车位',
      updateTime: '2分钟前'
    },
    {
      id: 'A003',
      name: '充电桩-A003',
      status: 'online',
      statusText: '空闲',
      type: '直流快充',
      power: 60,
      x: 50,
      y: 25,
      icon: '&#xe851;',
      location: 'A区-03号车位',
      updateTime: '5分钟前'
    },
    {
      id: 'B001',
      name: '充电桩-B001',
      status: 'offline',
      statusText: '离线',
      type: '交流慢充',
      power: 7,
      x: 20,
      y: 55,
      icon: '&#xe850;',
      location: 'B区-01号车位',
      updateTime: '30分钟前'
    },
    {
      id: 'B002',
      name: '充电桩-B002',
      status: 'charging',
      statusText: '充电中',
      type: '直流快充',
      power: 120,
      x: 35,
      y: 55,
      icon: '&#xe81c;',
      location: 'B区-02号车位',
      updateTime: '刚刚'
    },
    {
      id: 'B003',
      name: '充电桩-B003',
      status: 'online',
      statusText: '空闲',
      type: '交流慢充',
      power: 7,
      x: 50,
      y: 55,
      icon: '&#xe851;',
      location: 'B区-03号车位',
      updateTime: '8分钟前'
    },
    {
      id: 'C001',
      name: '充电桩-C001',
      status: 'online',
      statusText: '空闲',
      type: '直流快充',
      power: 60,
      x: 20,
      y: 80,
      icon: '&#xe851;',
      location: 'C区-01号车位',
      updateTime: '10分钟前'
    },
    {
      id: 'C002',
      name: '充电桩-C002',
      status: 'charging',
      statusText: '充电中',
      type: '交流慢充',
      power: 7,
      x: 35,
      y: 80,
      icon: '&#xe81c;',
      location: 'C区-02号车位',
      updateTime: '刚刚'
    },
    {
      id: 'C003',
      name: '充电桩-C003',
      status: 'online',
      statusText: '空闲',
      type: '直流快充',
      power: 120,
      x: 50,
      y: 80,
      icon: '&#xe851;',
      location: 'C区-03号车位',
      updateTime: '15分钟前'
    }
  ])

  // 状态分布数据
  const statusPieData = ref([
    { name: '在线', value: 45, itemStyle: { color: '#10b981' } },
    { name: '离线', value: 3, itemStyle: { color: '#6b7280' } },
    { name: '充电中', value: 12, itemStyle: { color: '#3b82f6' } },
    { name: '告警', value: 2, itemStyle: { color: '#ef4444' } }
  ])

  // 设备详情弹窗
  const deviceDetailVisible = ref(false)
  const selectedDevice = ref<(typeof devices.value)[0] | null>(null)

  const showDeviceDetail = (device: (typeof devices.value)[0]) => {
    selectedDevice.value = device
    deviceDetailVisible.value = true
  }

  const handleAlarmAction = (alarm: (typeof alarmList.value)[0]) => {
    console.log('处理告警:', alarm)
  }

  const handleDeviceControl = () => {
    console.log('远程控制:', selectedDevice.value)
  }

  // 模拟实时数据更新
  let updateInterval: ReturnType<typeof setInterval>
  onMounted(() => {
    updateInterval = setInterval(() => {
      // 模拟功率波动
      powerData.value = powerData.value.map((val) => {
        const change = (Math.random() - 0.5) * 30
        return Math.max(80, Math.min(250, val + change))
      })
      currentTotalPower.value = Math.round(powerData.value[powerData.value.length - 1])
    }, 3000)
  })

  onUnmounted(() => {
    clearInterval(updateInterval)
  })
</script>

<style lang="scss" scoped>
  .monitor-page {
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
    border-left: 4px solid transparent;

    &.online {
      border-left-color: #10b981;
      .stat-icon {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }
    }

    &.offline {
      border-left-color: #6b7280;
      .stat-icon {
        background: rgba(107, 114, 128, 0.1);
        color: #6b7280;
      }
    }

    &.charging {
      border-left-color: #3b82f6;
      .stat-icon {
        background: rgba(59, 130, 246, 0.1);
        color: #3b82f6;
      }
    }

    &.warning {
      border-left-color: #ef4444;
      .stat-icon {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }
    }

    .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      flex-shrink: 0;
    }

    .stat-content {
      flex: 1;

      .stat-value {
        font-size: 28px;
        font-weight: 600;
        color: var(--el-text-color-primary);
        margin: 0 0 4px 0;
      }

      .stat-label {
        font-size: 14px;
        color: var(--el-text-color-secondary);
        margin: 0 0 8px 0;
      }

      .stat-trend {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 12px;
        color: var(--el-text-color-secondary);

        &.positive {
          color: #10b981;
        }

        &.negative {
          color: #ef4444;
        }
      }
    }
  }

  .content-row {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 16px;
  }

  .main-panel {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;

    .section-title {
      font-size: 16px;
      font-weight: 600;
      color: var(--el-text-color-primary);
      margin: 0;
    }
  }

  .alarm-section {
    background: var(--el-bg-color-page);
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  }

  .alarm-filter {
    display: flex;
    gap: 8px;

    .filter-btn {
      padding: 4px 12px;
      border: none;
      border-radius: 16px;
      background: var(--el-bg-color);
      color: var(--el-text-color-secondary);
      font-size: 12px;
      cursor: pointer;
      transition: all 0.2s;

      &.active {
        background: var(--el-color-primary);
        color: #fff;
      }
    }
  }

  .alarm-list {
    max-height: 320px;
    overflow-y: auto;
  }

  .alarm-item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 16px;
    background: var(--el-bg-color);
    border-radius: 8px;
    margin-bottom: 12px;
    border-left: 4px solid transparent;

    &.critical {
      border-left-color: #ef4444;
      .alarm-indicator {
        background: #ef4444;
      }
    }

    &.warning {
      border-left-color: #f59e0b;
      .alarm-indicator {
        background: #f59e0b;
      }
    }

    &.info {
      border-left-color: #3b82f6;
      .alarm-indicator {
        background: #3b82f6;
      }
    }

    .alarm-indicator {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      margin-top: 6px;
      flex-shrink: 0;
    }

    .alarm-content {
      flex: 1;

      .alarm-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 4px;

        .alarm-title {
          font-size: 14px;
          font-weight: 500;
          color: var(--el-text-color-primary);
        }

        .alarm-time {
          font-size: 12px;
          color: var(--el-text-color-secondary);
        }
      }

      .alarm-desc {
        font-size: 13px;
        color: var(--el-text-color-secondary);
        margin: 0 0 8px 0;
        line-height: 1.5;
      }

      .alarm-meta {
        display: flex;
        gap: 12px;
        font-size: 12px;
        color: #999;

        .alarm-device::before {
          content: '设备:';
          margin-right: 4px;
        }

        .alarm-location::before {
          content: '位置:';
          margin-right: 4px;
        }
      }
    }

    .alarm-action {
      padding: 4px;
      border: none;
      background: transparent;
      color: var(--el-text-color-secondary);
      cursor: pointer;
      opacity: 0;
      transition: opacity 0.2s;

      &:hover {
        color: var(--el-color-primary);
      }
    }

    &:hover .alarm-action {
      opacity: 1;
    }
  }

  .empty-alarm {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px;
    color: var(--el-text-color-secondary);
    font-size: 14px;

    i {
      font-size: 48px;
      margin-bottom: 8px;
      color: #ccc;
    }
  }

  .power-chart-section {
    background: var(--el-bg-color-page);
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

    .power-total {
      font-size: 14px;
      font-weight: 500;
      color: var(--el-color-primary);
    }
  }

  .chart-container {
    width: 100%;
    height: 220px;
  }

  .side-panel {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .map-section {
    background: var(--el-bg-color-page);
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  }

  .location-select {
    padding: 6px 12px;
    border: 1px solid var(--el-border-color);
    border-radius: 6px;
    background: var(--el-bg-color);
    color: var(--el-text-color-primary);
    font-size: 13px;
    cursor: pointer;
  }

  .map-container {
    position: relative;
    height: 280px;
    background: linear-gradient(180deg, #f0f9ff 0%, #e0f2fe 100%);
    border-radius: 8px;
    overflow: hidden;
  }

  .map-grid {
    position: relative;
    width: 100%;
    height: 100%;
  }

  .map-marker {
    position: absolute;
    transform: translate(-50%, -50%);
    cursor: pointer;
    z-index: 10;

    .marker-icon {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      color: #fff;
      transition: transform 0.2s;

      &:hover {
        transform: scale(1.2);
      }
    }

    &.online .marker-icon {
      background: #10b981;
    }

    &.offline .marker-icon {
      background: #6b7280;
    }

    &.charging .marker-icon {
      background: #3b82f6;
      animation: pulse 2s infinite;
    }

    .marker-tooltip {
      position: absolute;
      bottom: 100%;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(0, 0, 0, 0.8);
      color: #fff;
      padding: 8px 12px;
      border-radius: 6px;
      font-size: 12px;
      white-space: nowrap;
      opacity: 0;
      visibility: hidden;
      transition: all 0.2s;
      margin-bottom: 8px;
      z-index: 20;

      .tooltip-name {
        margin: 0 0 4px 0;
        font-weight: 500;
      }

      .tooltip-status {
        margin: 0;
        font-size: 11px;

        &.online {
          color: #10b981;
        }

        &.offline {
          color: #6b7280;
        }

        &.charging {
          color: #3b82f6;
        }
      }
    }

    &:hover .marker-tooltip {
      opacity: 1;
      visibility: visible;
    }
  }

  @keyframes pulse {
    0%,
    100% {
      box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4);
    }
    50% {
      box-shadow: 0 0 0 8px rgba(59, 130, 246, 0);
    }
  }

  .map-legend {
    position: absolute;
    bottom: 12px;
    left: 12px;
    display: flex;
    gap: 16px;
    background: rgba(255, 255, 255, 0.9);
    padding: 8px 12px;
    border-radius: 6px;

    .legend-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: var(--el-text-color-secondary);

      .legend-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;

        &.online {
          background: #10b981;
        }

        &.offline {
          background: #6b7280;
        }

        &.charging {
          background: #3b82f6;
        }
      }
    }
  }

  .status-dist-section {
    background: var(--el-bg-color-page);
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  }

  .status-chart {
    width: 100%;
    height: 180px;
  }

  /* 设备详情弹窗 */
  .device-detail {
    .detail-row {
      display: flex;
      justify-content: space-between;
      padding: 12px 0;
      border-bottom: 1px solid var(--el-border-color-light);

      &:last-child {
        border-bottom: none;
      }

      .detail-label {
        font-size: 14px;
        color: var(--el-text-color-secondary);
      }

      .detail-value {
        font-size: 14px;
        color: var(--el-text-color-primary);
        font-weight: 500;

        &.online {
          color: #10b981;
        }

        &.offline {
          color: #6b7280;
        }

        &.charging {
          color: #3b82f6;
        }
      }
    }
  }

  /* 响应式 */
  @media (max-width: 1200px) {
    .stats-grid {
      grid-template-columns: repeat(2, 1fr);
    }

    .content-row {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 768px) {
    .stats-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
