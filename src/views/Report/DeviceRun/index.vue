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
          <div class="stat-value">{{ formatNumber(reportData.summary?.totalDevices || 0) }}</div>
          <div class="stat-label">设备总数</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-value">{{ reportData.summary?.onlineRate || 0 }}%</div>
          <div class="stat-label">在线率</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-value">{{ formatNumber(reportData.summary?.avgUptime || 0) }}h</div>
          <div class="stat-label">平均运行时长</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-value">{{ formatNumber(reportData.summary?.totalFaults || 0) }}</div>
          <div class="stat-label">故障次数</div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="chart-card">
      <template #header>
        <div class="card-header">
          <span>设备运行趋势</span>
        </div>
      </template>
      <div ref="trendChartRef" class="chart-container"></div>
    </el-card>

    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>设备统计</span>
        </div>
      </template>
      <el-table :data="reportData.deviceData || []" border stripe>
        <el-table-column prop="deviceName" label="设备名称" />
        <el-table-column prop="stationName" label="所属站点" />
        <el-table-column prop="status" label="状态">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">{{
              getStatusText(scope.row.status)
            }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="uptime" label="运行时长 (h)" sortable>
          <template #default="scope">{{ formatNumber(scope.row.uptime) }}</template>
        </el-table-column>
        <el-table-column prop="faultCount" label="故障次数" sortable>
          <template #default="scope">{{ formatNumber(scope.row.faultCount) }}</template>
        </el-table-column>
        <el-table-column prop="utilizationRate" label="利用率 (%)" sortable>
          <template #default="scope">
            <el-progress
              :percentage="scope.row.utilizationRate"
              :color="getUtilizationColor(scope.row.utilizationRate)"
            />
          </template>
        </el-table-column>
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
  import { getDeviceRunStatistics, exportReportData } from '@/api/report'
  import type { DeviceRunReport, ReportQueryParams } from '@/api/report'

  const trendChartRef = ref<HTMLElement>()
  let trendChart: echarts.ECharts | null = null

  const today = new Date()
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)

  const queryForm = reactive({
    dateRange: [thirtyDaysAgo.toISOString().split('T')[0], today.toISOString().split('T')[0]]
  })

  const exportForm = reactive({
    reportName: `设备运行报表_${today.toISOString().split('T')[0]}`,
    format: 'excel' as const,
    includeCharts: true,
    reportType: 'device' as const
  })

  const reportData = ref<DeviceRunReport>({
    period: 'month',
    startDate: '',
    endDate: '',
    summary: {
      totalDevices: 0,
      onlineRate: 0,
      avgUptime: 0,
      totalFaults: 0
    },
    trendData: [],
    deviceData: []
  })

  const showExportDialog = ref(false)

  function formatNumber(num: number): string {
    return num.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
  }

  function getStatusTagType(status: string): 'success' | 'warning' | 'danger' | 'info' {
    switch (status) {
      case 'online':
        return 'success'
      case 'offline':
        return 'warning'
      case 'fault':
        return 'danger'
      default:
        return 'info'
    }
  }

  function getStatusText(status: string): string {
    switch (status) {
      case 'online':
        return '在线'
      case 'offline':
        return '离线'
      case 'fault':
        return '故障'
      case 'maintenance':
        return '维护中'
      default:
        return status
    }
  }

  function getUtilizationColor(rate: number): string {
    if (rate >= 80) return '#67c23a'
    if (rate >= 60) return '#e6a23c'
    return '#f56c6c'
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
        data: ['在线设备', '故障设备']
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
      yAxis: {
        type: 'value',
        name: '设备数量'
      },
      series: [
        {
          name: '在线设备',
          type: 'line',
          smooth: true,
          data: reportData.value.trendData.map((item) => item.onlineCount),
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(103, 194, 58, 0.5)' },
              { offset: 1, color: 'rgba(103, 194, 58, 0.1)' }
            ])
          }
        },
        {
          name: '故障设备',
          type: 'line',
          smooth: true,
          data: reportData.value.trendData.map((item) => item.faultCount),
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(245, 108, 108, 0.5)' },
              { offset: 1, color: 'rgba(245, 108, 108, 0.1)' }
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
      reportType: 'device',
      periodType: 'custom',
      startDate: queryForm.dateRange[0],
      endDate: queryForm.dateRange[1]
    }

    try {
      const res = await getDeviceRunStatistics(params)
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
