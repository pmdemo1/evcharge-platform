<template>
  <div class="page-container">
    <!-- 用户选择区 -->
    <el-card class="filter-card" shadow="never">
      <el-form :model="filterForm" inline>
        <el-form-item label="用户手机号">
          <el-input
            v-model="filterForm.phone"
            placeholder="请输入用户手机号"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 用户画像数据 -->
    <div v-if="profile" class="profile-container">
      <!-- 用户基本信息 -->
      <el-card class="info-card" shadow="never">
        <template #header>
          <span>用户基本信息</span>
        </template>
        <el-descriptions :column="3" border>
          <el-descriptions-item label="用户名">{{ profile.username }}</el-descriptions-item>
          <el-descriptions-item label="手机号">{{ profile.phone }}</el-descriptions-item>
          <el-descriptions-item label="平均单次充电量"
            >{{ profile.avgChargeAmount.toFixed(2) }} kWh</el-descriptions-item
          >
        </el-descriptions>
      </el-card>

      <!-- 充电习惯分析 -->
      <div class="charts-row">
        <el-card class="chart-card" shadow="never">
          <template #header>
            <span>充电时间偏好</span>
          </template>
          <div class="chart-container">
            <div ref="pieChartRef" style="width: 100%; height: 300px"></div>
          </div>
        </el-card>
        <el-card class="chart-card" shadow="never">
          <template #header>
            <span>充电频率趋势</span>
          </template>
          <div class="chart-container">
            <div ref="lineChartRef" style="width: 100%; height: 300px"></div>
          </div>
        </el-card>
      </div>

      <!-- 偏好站点 TOP5 -->
      <el-card class="station-card" shadow="never">
        <template #header>
          <span>偏好站点 TOP5</span>
        </template>
        <el-table :data="profile.favoriteStations" max-height="250">
          <el-table-column prop="name" label="站点名称" />
          <el-table-column prop="count" label="充电次数" />
          <el-table-column label="占比">
            <template #default="{ row }">
              {{
                (
                  (row.count / profile.favoriteStations.reduce((sum, s) => sum + s.count, 0)) *
                  100
                ).toFixed(1)
              }}%
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <!-- 消费等级与活跃度 -->
      <div class="stats-row">
        <el-card class="stat-card" shadow="never">
          <template #header>
            <span>消费等级划分</span>
          </template>
          <div class="stat-content">
            <div class="stat-item">
              <el-tag :type="getConsumptionLevelType(profile.consumptionLevel)" size="large">
                {{ getConsumptionLevelText(profile.consumptionLevel) }}
              </el-tag>
            </div>
            <div class="stat-item">
              <span class="stat-label">累计消费：</span>
              <span class="stat-value">¥ {{ profile.totalConsumption.toFixed(2) }}</span>
            </div>
          </div>
        </el-card>
        <el-card class="stat-card" shadow="never">
          <template #header>
            <span>活跃度统计</span>
          </template>
          <div class="stat-content">
            <div class="stat-item">
              <span class="stat-label">活跃度等级：</span>
              <el-tag :type="getActivityLevelType(profile.activityLevel)">
                {{ getActivityLevelText(profile.activityLevel) }}
              </el-tag>
            </div>
            <div class="stat-item">
              <span class="stat-label">登录频率：</span>
              <span class="stat-value">{{ profile.loginFrequency }} 次/周</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">充电频率：</span>
              <span class="stat-value">{{ profile.chargeFrequencyWeekly }} 次/周</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">最近活跃：</span>
              <span class="stat-value">{{ profile.lastActiveTime }}</span>
            </div>
          </div>
        </el-card>
      </div>
    </div>

    <!-- 空状态 -->
    <el-empty v-else description="请输入用户手机号查询用户画像" />
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, onMounted, nextTick } from 'vue'
  import * as echarts from 'echarts'
  import { ElMessage } from 'element-plus'
  import { getUserProfile } from '@/api/user'
  import type { UserProfile } from '@/types/user'

  defineOptions({ name: 'UserProfilePage' })

  // 筛选表单
  const filterForm = reactive({
    phone: ''
  })

  // 用户画像数据
  const profile = ref<UserProfile | null>(null)

  // 图表引用
  const pieChartRef = ref<HTMLElement>()
  const lineChartRef = ref<HTMLElement>()

  // 图表实例
  let pieChart: echarts.ECharts | null = null
  let lineChart: echarts.ECharts | null = null

  // 获取消费等级类型
  function getConsumptionLevelType(level: string): 'success' | 'warning' | 'info' {
    const typeMap: Record<string, 'success' | 'warning' | 'info'> = {
      low: 'info',
      medium: 'warning',
      high: 'success'
    }
    return typeMap[level] || 'info'
  }

  // 获取消费等级文本
  function getConsumptionLevelText(level: string) {
    const textMap: Record<string, string> = {
      low: '低消费',
      medium: '中消费',
      high: '高消费'
    }
    return textMap[level] || level
  }

  // 获取活跃度类型
  function getActivityLevelType(level: string): 'success' | 'warning' | 'info' | 'danger' {
    const typeMap: Record<string, 'success' | 'warning' | 'info' | 'danger'> = {
      high: 'success',
      medium: 'warning',
      low: 'info',
      silent: 'danger'
    }
    return typeMap[level] || 'info'
  }

  // 获取活跃度文本
  function getActivityLevelText(level: string) {
    const textMap: Record<string, string> = {
      high: '活跃',
      medium: '一般',
      low: '不活跃',
      silent: '沉默'
    }
    return textMap[level] || level
  }

  // 查询
  async function handleSearch() {
    if (!filterForm.phone.trim()) {
      ElMessage.warning('请输入用户手机号')
      return
    }

    try {
      // 模拟通过手机号查询用户ID
      const mockUserId =
        filterForm.phone.slice(-1) === '1' ? 1 : parseInt(filterForm.phone.slice(-1)) || 1
      const res = await getUserProfile(mockUserId)
      if (res.code === 200) {
        profile.value = res.data
        nextTick(() => {
          initPieChart()
          initLineChart()
        })
      } else {
        ElMessage.error('用户不存在')
        profile.value = null
      }
    } catch (error) {
      ElMessage.error('查询失败')
    }
  }

  // 重置
  function handleReset() {
    filterForm.phone = ''
    profile.value = null
    if (pieChart) {
      pieChart.dispose()
      pieChart = null
    }
    if (lineChart) {
      lineChart.dispose()
      lineChart = null
    }
  }

  // 初始化饼图
  function initPieChart() {
    if (!pieChartRef.value || !profile.value) return

    pieChart = echarts.init(pieChartRef.value)
    const option = {
      tooltip: {
        trigger: 'item',
        formatter: '{b}: {c}次 ({d}%)'
      },
      legend: {
        orient: 'vertical',
        left: 'left'
      },
      series: [
        {
          name: '充电时间偏好',
          type: 'pie',
          radius: '60%',
          data: profile.value.chargeTimePreference,
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }
      ]
    }
    pieChart.setOption(option)
  }

  // 初始化折线图
  function initLineChart() {
    if (!lineChartRef.value || !profile.value) return

    lineChart = echarts.init(lineChartRef.value)
    const option = {
      tooltip: {
        trigger: 'axis'
      },
      xAxis: {
        type: 'category',
        data: profile.value.chargeFrequencyByMonth.map((item) => item.month)
      },
      yAxis: {
        type: 'value',
        name: '充电次数'
      },
      series: [
        {
          name: '充电次数',
          type: 'line',
          smooth: true,
          data: profile.value.chargeFrequencyByMonth.map((item) => item.count),
          areaStyle: {
            color: 'rgba(64, 158, 255, 0.2)'
          }
        }
      ]
    }
    lineChart.setOption(option)
  }

  // 监听窗口变化
  window.addEventListener('resize', () => {
    pieChart?.resize()
    lineChart?.resize()
  })

  // 初始化
  onMounted(() => {
    // 组件挂载时的初始化逻辑
  })
</script>

<style scoped>
  .page-container {
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 20px;
    background-color: #f5f7fa;
    overflow-y: auto;
  }

  .filter-card {
    border: none;
    box-shadow: none;
    border-radius: 12px;
  }

  .profile-container {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .info-card,
  .station-card {
    border-radius: 12px;
  }

  .charts-row {
    display: flex;
    gap: 16px;
  }

  .chart-card {
    flex: 1;
    border-radius: 12px;
  }

  .chart-container {
    min-height: 300px;
  }

  .stats-row {
    display: flex;
    gap: 16px;
  }

  .stat-card {
    flex: 1;
    border-radius: 12px;
  }

  .stat-content {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .stat-item {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .stat-label {
    color: #909399;
    font-size: 14px;
  }

  .stat-value {
    color: #303133;
    font-size: 14px;
    font-weight: 500;
  }
</style>
