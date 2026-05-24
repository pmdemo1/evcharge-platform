<template>
  <div class="page-container dashboard-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">运营看板</h1>
      <p class="page-subtitle">实时监控充电运营数据</p>
    </div>

    <!-- 关键指标卡片 -->
    <div class="stats-grid">
      <div class="stat-card" v-for="(stat, index) in statsData" :key="index">
        <div class="stat-icon" :class="stat.iconClass">
          <i class="iconfont-sys">{{ stat.icon }}</i>
        </div>
        <div class="stat-content">
          <p class="stat-value">{{ stat.value }}</p>
          <p class="stat-label">{{ stat.label }}</p>
          <div class="stat-trend" :class="stat.trendClass">
            <i class="iconfont-sys">{{ stat.trendIcon }}</i>
            <span>{{ stat.trend }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 主体内容区 -->
    <div class="content-row">
      <!-- 左侧：数据趋势图表 + 快捷操作 -->
      <div class="main-panel">
        <!-- 数据趋势图表 -->
        <div class="chart-section">
          <div class="section-header">
            <h2 class="section-title">数据趋势</h2>
            <div class="section-tabs">
              <button
                v-for="tab in trendTabs"
                :key="tab.key"
                class="tab-btn"
                :class="{ active: activeTrendTab === tab.key }"
                @click="activeTrendTab = tab.key"
              >
                {{ tab.label }}
              </button>
            </div>
          </div>
          <div class="chart-container">
            <ArtLineChart
              :height="'200px'"
              :data="currentTrendData"
              :xAxisData="weekDays"
              :showAreaColor="true"
              :showTooltip="true"
            />
          </div>
        </div>

        <!-- 快捷操作 -->
        <div class="quick-actions">
          <div class="section-header">
            <h2 class="section-title">快捷操作</h2>
          </div>
          <div class="action-grid">
            <button
              v-for="(action, index) in quickActions"
              :key="index"
              class="action-btn"
              @click="handleQuickAction(action.key)"
            >
              <i class="iconfont-sys">{{ action.icon }}</i>
              <span>{{ action.label }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- 右侧：待办事项 -->
      <div class="side-panel">
        <!-- 待办事项 -->
        <div class="todo-section">
          <div class="section-header">
            <h2 class="section-title">待办事项</h2>
            <span class="todo-count">{{ todoList.length }}</span>
          </div>
          <div class="todo-list">
            <div v-for="(todo, index) in todoList" :key="index" class="todo-item">
              <div class="todo-priority" :class="todo.priority"></div>
              <div class="todo-content">
                <p class="todo-title">{{ todo.title }}</p>
                <p class="todo-time">{{ todo.time }}</p>
              </div>
              <button class="todo-action">
                <i class="iconfont-sys" v-html="'&#xe63b;'"></i>
              </button>
            </div>
            <div v-if="todoList.length === 0" class="empty-todo">
              <i class="iconfont-sys" v-html="'&#xe6da;'"></i>
              <span>暂无待办事项</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 最近订单列表 -->
    <div class="recent-orders">
      <div class="section-header">
        <h2 class="section-title">最近订单</h2>
        <button class="view-all-btn">
          <span>查看全部</span>
          <i class="iconfont-sys" v-html="'&#xe61a;'"></i>
        </button>
      </div>
      <div class="orders-table">
        <table>
          <thead>
            <tr>
              <th>订单编号</th>
              <th>用户</th>
              <th>站点</th>
              <th>电量(kWh)</th>
              <th>金额(元)</th>
              <th>状态</th>
              <th>时间</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(order, index) in recentOrders" :key="index">
              <td class="order-no">{{ order.no }}</td>
              <td>{{ order.user }}</td>
              <td>{{ order.station }}</td>
              <td>{{ order.kwh }}</td>
              <td class="order-amount">{{ order.amount }}</td>
              <td>
                <span class="status-tag" :class="order.status">{{ order.statusText }}</span>
              </td>
              <td>{{ order.time }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed } from 'vue'
  import ArtLineChart from '@/components/core/charts/art-line-chart/index.vue'

  defineOptions({ name: 'DashboardPage' })

  // 关键指标数据
  const statsData = ref([
    {
      icon: '\uE70F',
      iconClass: 'icon-blue',
      value: '1,234',
      label: '今日订单',
      trend: '+12.5%',
      trendIcon: '\uE60F',
      trendClass: 'trend-up'
    },
    {
      icon: '\uE81C',
      iconClass: 'icon-green',
      value: '8,567',
      label: '充电量(kWh)',
      trend: '+8.3%',
      trendIcon: '\uE60F',
      trendClass: 'trend-up'
    },
    {
      icon: '\uE6F5',
      iconClass: 'icon-orange',
      value: '¥26,890',
      label: '今日营收',
      trend: '+15.2%',
      trendIcon: '\uE60F',
      trendClass: 'trend-up'
    },
    {
      icon: '\uE851',
      iconClass: 'icon-purple',
      value: '98',
      label: '在线设备',
      trend: '98%',
      trendIcon: '\uE631',
      trendClass: 'trend-normal'
    }
  ])

  // 趋势图表标签
  const trendTabs = ref([
    { key: 'orders', label: '订单趋势' },
    { key: 'power', label: '充电量趋势' },
    { key: 'revenue', label: '营收趋势' }
  ])

  const activeTrendTab = ref('orders')

  // 最近7天的具体日期
  const getWeekDays = () => {
    const days = []
    const today = new Date()
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(today.getDate() - i)
      const month = date.getMonth() + 1
      const day = date.getDate()
      days.push(`${month}/${day}`)
    }
    return days
  }

  const weekDays = ref(getWeekDays())

  // 趋势数据
  const trendData = ref({
    orders: [120, 150, 135, 180, 165, 200, 210],
    power: [850, 920, 880, 1050, 980, 1100, 1150],
    revenue: [2500, 2800, 2650, 3200, 2980, 3500, 3680]
  })

  const currentTrendData = computed(() => {
    return trendData.value[activeTrendTab.value as keyof typeof trendData.value]
  })

  // 快捷操作
  const quickActions = ref([
    { icon: '\uE70F', label: '创建订单', key: 'create-order' },
    { icon: '\uE820', label: '查看告警', key: 'view-alarm' },
    { icon: '\uE7A8', label: '发布活动', key: 'create-activity' },
    { icon: '\uE851', label: '设备巡检', key: 'device-check' },
    { icon: '\uE721', label: '数据分析', key: 'data-analysis' },
    { icon: '\uE72B', label: '系统设置', key: 'settings' }
  ])

  // 待办事项
  const todoList = ref([
    { title: '审核用户提交的站点申请', time: '10分钟前', priority: 'high' },
    { title: '处理设备故障告警', time: '30分钟前', priority: 'high' },
    { title: '确认本周活动方案', time: '1小时前', priority: 'medium' },
    { title: '查看运营报表', time: '2小时前', priority: 'low' }
  ])

  // 最近订单
  const recentOrders = ref([
    {
      no: 'CD20260523001',
      user: '张**',
      station: '科技园充电站',
      kwh: '25.6',
      amount: '45.00',
      status: 'completed',
      statusText: '已完成',
      time: '10:35'
    },
    {
      no: 'CD20260523002',
      user: '李**',
      station: 'CBD充电站',
      kwh: '42.3',
      amount: '75.00',
      status: 'completed',
      statusText: '已完成',
      time: '10:28'
    },
    {
      no: 'CD20260523003',
      user: '王**',
      station: '工业园充电站',
      kwh: '18.9',
      amount: '33.50',
      status: 'charging',
      statusText: '充电中',
      time: '10:15'
    },
    {
      no: 'CD20260523004',
      user: '赵**',
      station: '商业中心站',
      kwh: '56.2',
      amount: '98.00',
      status: 'completed',
      statusText: '已完成',
      time: '09:45'
    },
    {
      no: 'CD20260523005',
      user: '刘**',
      station: '科技园充电站',
      kwh: '32.1',
      amount: '56.00',
      status: 'pending',
      statusText: '待支付',
      time: '09:30'
    }
  ])

  // 快捷操作处理
  const handleQuickAction = (key: string) => {
    console.log('Quick action:', key)
    // 这里可以添加路由跳转或其他处理逻辑
  }
</script>

<style lang="scss" scoped>
  .dashboard-page {
    min-height: 100%;
    padding: 20px;
    box-sizing: border-box;
  }

  .page-header {
    margin-bottom: 24px;

    .page-title {
      margin: 0 0 8px;
      font-size: 24px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }

    .page-subtitle {
      margin: 0;
      font-size: 14px;
      color: var(--el-text-color-secondary);
    }
  }

  /* 关键指标卡片 */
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
    transition:
      transform 0.2s,
      box-shadow 0.2s;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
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

    &.icon-blue {
      background: linear-gradient(135deg, #eef5ff 0%, #e0ebff 100%);
      color: #4080ff;
    }

    &.icon-green {
      background: linear-gradient(135deg, #e6f7ff 0%, #b3d9ff 100%);
      color: #13c2c2;
    }

    &.icon-orange {
      background: linear-gradient(135deg, #fff7e6 0%, #ffd591 100%);
      color: #fa8c16;
    }

    &.icon-purple {
      background: linear-gradient(135deg, #f9f0ff 0%, #e9d5ff 100%);
      color: #722ed1;
    }
  }

  .stat-content {
    flex: 1;

    .stat-value {
      margin: 0 0 4px;
      font-size: 24px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }

    .stat-label {
      margin: 0 0 8px;
      font-size: 14px;
      color: var(--el-text-color-secondary);
    }

    .stat-trend {
      font-size: 12px;
      display: flex;
      align-items: center;
      gap: 4px;

      &.trend-up {
        color: #52c41a;
      }

      &.trend-down {
        color: #ff4d4f;
      }

      &.trend-normal {
        color: #1890ff;
      }
    }
  }

  /* 主体内容区 */
  .content-row {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 16px;
    margin-bottom: 24px;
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
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }
  }

  /* 图表区域 */
  .chart-section {
    background: var(--el-bg-color-page);
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  }

  .section-tabs {
    display: flex;
    gap: 8px;

    .tab-btn {
      padding: 6px 16px;
      border: none;
      border-radius: 20px;
      font-size: 13px;
      background: transparent;
      color: var(--el-text-color-regular);
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        background: var(--el-fill-color-light);
      }

      &.active {
        background: var(--el-color-primary);
        color: #fff;
      }
    }
  }

  .chart-container {
    width: 100%;
    height: 200px;
  }

  /* 右侧面板 */
  .side-panel {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  /* 快捷操作 */
  .quick-actions {
    background: var(--el-bg-color-page);
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  }

  .action-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
  }

  .action-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 16px 12px;
    border: none;
    border-radius: 12px;
    background: var(--el-fill-color-light);
    cursor: pointer;
    transition: all 0.2s;

    i {
      font-size: 24px;
      color: var(--el-color-primary);
    }

    span {
      font-size: 13px;
      color: var(--el-text-color-regular);
    }

    &:hover {
      background: var(--el-color-primary-light-9);
      transform: translateY(-2px);
    }
  }

  /* 待办事项 */
  .todo-section {
    background: var(--el-bg-color-page);
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

    .section-header {
      .todo-count {
        background: var(--el-color-primary);
        color: #fff;
        font-size: 12px;
        padding: 2px 8px;
        border-radius: 10px;
      }
    }
  }

  .todo-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .todo-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    background: var(--el-fill-color-light);
    border-radius: 8px;

    .todo-priority {
      width: 4px;
      height: 40px;
      border-radius: 2px;

      &.high {
        background: #ff4d4f;
      }

      &.medium {
        background: #fa8c16;
      }

      &.low {
        background: #52c41a;
      }
    }

    .todo-content {
      flex: 1;

      .todo-title {
        margin: 0 0 4px;
        font-size: 14px;
        color: var(--el-text-color-primary);
      }

      .todo-time {
        margin: 0;
        font-size: 12px;
        color: var(--el-text-color-secondary);
      }
    }

    .todo-action {
      padding: 6px;
      border: none;
      background: transparent;
      color: var(--el-text-color-secondary);
      cursor: pointer;
      border-radius: 4px;
      transition: all 0.2s;

      &:hover {
        background: var(--el-fill-color);
        color: var(--el-color-primary);
      }
    }
  }

  .empty-todo {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 30px;
    color: var(--el-text-color-secondary);
    font-size: 14px;

    i {
      font-size: 48px;
      color: var(--el-text-color-placeholder);
    }
  }

  /* 最近订单 */
  .recent-orders {
    background: var(--el-bg-color-page);
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

    .view-all-btn {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 6px 12px;
      border: none;
      background: transparent;
      color: var(--el-color-primary);
      font-size: 13px;
      cursor: pointer;
      border-radius: 4px;
      transition: all 0.2s;

      &:hover {
        background: var(--el-color-primary-light-9);
      }
    }
  }

  .orders-table {
    overflow-x: auto;
  }

  .orders-table table {
    width: 100%;
    border-collapse: collapse;

    thead th {
      text-align: left;
      padding: 12px 16px;
      font-size: 13px;
      font-weight: 600;
      color: var(--el-text-color-secondary);
      border-bottom: 1px solid var(--el-border-color);
    }

    tbody td {
      padding: 14px 16px;
      font-size: 14px;
      color: var(--el-text-color-regular);
      border-bottom: 1px solid var(--el-border-color-light);

      &:last-child {
        border-bottom: none;
      }
    }

    .order-no {
      font-family: monospace;
      color: var(--el-color-primary);
    }

    .order-amount {
      font-weight: 600;
      color: var(--el-text-color-primary);
    }

    .status-tag {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;

      &.completed {
        background: #f6ffed;
        color: #52c41a;
      }

      &.charging {
        background: #e6f7ff;
        color: #1890ff;
      }

      &.pending {
        background: #fff7e6;
        color: #fa8c16;
      }
    }
  }

  /* 响应式布局 */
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

    .action-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }
</style>
