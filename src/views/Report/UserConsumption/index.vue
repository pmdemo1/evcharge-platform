<template>
  <div class="page-container">
    <el-card class="search-card">
      <el-form :model="queryForm" inline>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="queryForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
        <el-form-item>
          <el-button type="success" @click="handleExport">导出</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-value">{{ formatNumber(reportData.summary?.totalUsers || 0) }}</div>
          <div class="stat-label">用户总数</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-value">{{ formatNumber(reportData.summary?.activeUsers || 0) }}</div>
          <div class="stat-label">活跃用户</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-value"
            >¥{{ formatNumber(reportData.summary?.totalConsumption || 0) }}</div
          >
          <div class="stat-label">总消费金额</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-value">¥{{ formatNumber(reportData.summary?.avgConsumption || 0) }}</div>
          <div class="stat-label">人均消费</div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="chart-card">
      <template #header>
        <div class="card-header">
          <span>用户消费趋势</span>
        </div>
      </template>
      <div ref="trendChartRef" class="chart-container"></div>
    </el-card>

    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>用户消费排行</span>
        </div>
      </template>
      <el-table :data="reportData.userData || []" border stripe>
        <el-table-column prop="userName" label="用户名" />
        <el-table-column prop="phone" label="手机号" />
        <el-table-column prop="memberLevel" label="会员等级">
          <template #default="scope">
            <el-tag :type="getMemberLevelTagType(scope.row.memberLevel)">{{
              scope.row.memberLevel
            }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="chargeCount" label="充电次数" sortable>
          <template #default="scope">{{ formatNumber(scope.row.chargeCount) }}</template>
        </el-table-column>
        <el-table-column prop="totalCharge" label="总充电量 (kWh)" sortable>
          <template #default="scope">{{ formatNumber(scope.row.totalCharge) }}</template>
        </el-table-column>
        <el-table-column prop="totalAmount" label="消费金额 (元)" sortable>
          <template #default="scope">¥{{ formatNumber(scope.row.totalAmount) }}</template>
        </el-table-column>
        <el-table-column prop="lastChargeTime" label="最后充电时间" />
      </el-table>
    </el-card>

    <el-dialog v-model="showExportDialog" title="导出报表" width="400px">
      <el-form :model="exportForm" label-width="80px">
        <el-form-item label="报表名称">
          <el-input v-model="exportForm.reportName" placeholder="请输入报表名称" />
        </el-form-item>
        <el-form-item label="导出格式">
          <el-radio-group v-model="exportForm.format">
            <el-radio value="excel">Excel</el-radio>
            <el-radio value="pdf">PDF</el-radio>
            <el-radio value="csv">CSV</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="包含图表">
          <el-switch v-model="exportForm.includeCharts" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showExportDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmExport">确定导出</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, onMounted, nextTick } from 'vue'
  import * as echarts from 'echarts'
  import { ElMessage } from 'element-plus'
  import { getUserConsumptionStatistics, exportReportData } from '@/api/report'
  import type { UserConsumptionReport, ReportQueryParams } from '@/api/report'

  const trendChartRef = ref<HTMLElement>()
  let trendChart: echarts.ECharts | null = null

  const today = new Date()
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)

  const queryForm = reactive({
    dateRange: [thirtyDaysAgo.toISOString().split('T')[0], today.toISOString().split('T')[0]]
  })

  const exportForm = reactive({
    reportName: `用户消费报表_${today.toISOString().split('T')[0]}`,
    format: 'excel' as const,
    includeCharts: true,
    reportType: 'user' as const
  })

  const reportData = ref<UserConsumptionReport>({
    period: 'month',
    startDate: '',
    endDate: '',
    summary: {
      totalUsers: 0,
      activeUsers: 0,
      totalConsumption: 0,
      avgConsumption: 0
    },
    trendData: [],
    userData: []
  })

  const showExportDialog = ref(false)

  function formatNumber(num: number): string {
    return num.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
  }

  function getMemberLevelTagType(level: string): 'success' | 'warning' | 'danger' | 'primary' {
    switch (level) {
      case 'SVIP':
        return 'danger'
      case 'VIP':
        return 'warning'
      case '普通会员':
        return 'primary'
      default:
        return 'success'
    }
  }

  function initTrendChart() {
    if (!trendChartRef.value) return

    if (!trendChart) {
      trendChart = echarts.init(trendChartRef.value)
    }

    const option: echarts.EChartsOption = {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'cross' }
      },
      legend: {
        data: ['活跃用户', '消费金额']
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
        data: reportData.value.trendData.map((item) => item.date)
      },
      yAxis: [
        {
          type: 'value',
          name: '用户数',
          position: 'left'
        },
        {
          type: 'value',
          name: '消费金额 (元)',
          position: 'right'
        }
      ],
      series: [
        {
          name: '活跃用户',
          type: 'line',
          smooth: true,
          data: reportData.value.trendData.map((item) => item.activeUsers),
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(64, 158, 255, 0.5)' },
              { offset: 1, color: 'rgba(64, 158, 255, 0.1)' }
            ])
          }
        },
        {
          name: '消费金额',
          type: 'line',
          smooth: true,
          yAxisIndex: 1,
          data: reportData.value.trendData.map((item) => item.totalConsumption),
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(230, 162, 60, 0.5)' },
              { offset: 1, color: 'rgba(230, 162, 60, 0.1)' }
            ])
          }
        }
      ]
    }

    trendChart.setOption(option)
  }

  async function loadData() {
    if (!queryForm.dateRange || queryForm.dateRange.length < 2) {
      ElMessage.warning('请选择时间范围')
      return
    }

    const params: ReportQueryParams = {
      reportType: 'user',
      periodType: 'custom',
      startDate: queryForm.dateRange[0],
      endDate: queryForm.dateRange[1]
    }

    try {
      const res = await getUserConsumptionStatistics(params)
      reportData.value = res.data

      await nextTick()
      initTrendChart()
    } catch (error) {
      ElMessage.error('获取数据失败')
    }
  }

  function resetQuery() {
    queryForm.dateRange = [
      thirtyDaysAgo.toISOString().split('T')[0],
      today.toISOString().split('T')[0]
    ]
    loadData()
  }

  function handleExport() {
    showExportDialog.value = true
  }

  async function confirmExport() {
    try {
      await exportReportData({
        ...exportForm,
        startDate: queryForm.dateRange[0],
        endDate: queryForm.dateRange[1],
        includeSummary: true
      })
      ElMessage.success('导出任务已创建，请稍后在导出记录中下载')
      showExportDialog.value = false
    } catch (error) {
      ElMessage.error('导出失败')
    }
  }

  onMounted(() => {
    loadData()
  })
</script>

<style scoped lang="scss">
  .page-container {
    padding: 20px;
  }

  .search-card {
    margin-bottom: 20px;
  }

  .stats-row {
    margin-bottom: 20px;
  }

  .stat-card {
    text-align: center;

    .stat-value {
      font-size: 24px;
      font-weight: bold;
      color: #409eff;
      margin-bottom: 8px;
    }

    .stat-label {
      font-size: 14px;
      color: #909399;
    }
  }

  .chart-card {
    margin-bottom: 20px;
  }

  .chart-container {
    height: 400px;
  }

  .table-card {
    margin-bottom: 20px;
  }

  .card-header {
    font-weight: 500;
  }
</style>
