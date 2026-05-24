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
        <el-card shadow="hover" class="stat-card revenue">
          <div class="stat-value">¥{{ formatNumber(reportData.summary?.totalRevenue || 0) }}</div>
          <div class="stat-label">总营收</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card expense">
          <div class="stat-value">¥{{ formatNumber(reportData.summary?.totalExpense || 0) }}</div>
          <div class="stat-label">总支出</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card profit">
          <div class="stat-value">¥{{ formatNumber(reportData.summary?.totalProfit || 0) }}</div>
          <div class="stat-label">总利润</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card coupon">
          <div class="stat-value">¥{{ formatNumber(reportData.summary?.couponTotal || 0) }}</div>
          <div class="stat-label">优惠券补贴</div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :span="14">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>营收趋势</span>
            </div>
          </template>
          <div ref="trendChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="10">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>收入构成</span>
            </div>
          </template>
          <div ref="pieChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>收入分类统计</span>
        </div>
      </template>
      <el-table :data="reportData.categoryData || []" border stripe>
        <el-table-column prop="category" label="收入分类" />
        <el-table-column prop="amount" label="收入金额 (元)" sortable>
          <template #default="scope">¥{{ formatNumber(scope.row.amount) }}</template>
        </el-table-column>
        <el-table-column prop="count" label="交易次数" sortable>
          <template #default="scope">{{ formatNumber(scope.row.count) }}</template>
        </el-table-column>
        <el-table-column prop="percentage" label="占比 (%)">
          <template #default="scope">
            <el-progress :percentage="scope.row.percentage" :stroke-width="12" />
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
  import { getFinanceRevenueStatistics, exportReportData } from '@/api/report'
  import type { FinanceRevenueReport, ReportQueryParams } from '@/api/report'

  const trendChartRef = ref<HTMLElement>()
  const pieChartRef = ref<HTMLElement>()
  let trendChart: echarts.ECharts | null = null
  let pieChart: echarts.ECharts | null = null

  const today = new Date()
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)

  const queryForm = reactive({
    dateRange: [thirtyDaysAgo.toISOString().split('T')[0], today.toISOString().split('T')[0]]
  })

  const exportForm = reactive({
    reportName: `财务营收报表_${today.toISOString().split('T')[0]}`,
    format: 'excel' as const,
    includeCharts: true,
    reportType: 'finance' as const
  })

  const reportData = ref<FinanceRevenueReport>({
    period: 'month',
    startDate: '',
    endDate: '',
    summary: {
      totalRevenue: 0,
      totalExpense: 0,
      totalProfit: 0,
      couponTotal: 0
    },
    trendData: [],
    categoryData: []
  })

  const showExportDialog = ref(false)

  function formatNumber(num: number): string {
    return num.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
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
        data: ['营收', '支出', '利润']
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
        name: '金额 (元)'
      },
      series: [
        {
          name: '营收',
          type: 'line',
          smooth: true,
          data: reportData.value.trendData.map((item) => item.revenue),
          itemStyle: { color: '#67c23a' }
        },
        {
          name: '支出',
          type: 'line',
          smooth: true,
          data: reportData.value.trendData.map((item) => item.expense),
          itemStyle: { color: '#f56c6c' }
        },
        {
          name: '利润',
          type: 'line',
          smooth: true,
          data: reportData.value.trendData.map((item) => item.profit),
          itemStyle: { color: '#409eff' }
        }
      ]
    }

    trendChart.setOption(option)
  }

  function initPieChart() {
    if (!pieChartRef.value) return

    if (!pieChart) {
      pieChart = echarts.init(pieChartRef.value)
    }

    const option: echarts.EChartsOption = {
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)'
      },
      legend: {
        orient: 'vertical',
        right: 10,
        top: 'center'
      },
      series: [
        {
          name: '收入构成',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2
          },
          label: {
            show: false,
            position: 'center'
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 20,
              fontWeight: 'bold'
            }
          },
          labelLine: {
            show: false
          },
          data: reportData.value.categoryData.map((item) => ({
            value: item.amount,
            name: item.category
          }))
        }
      ]
    }

    pieChart.setOption(option)
  }

  async function loadData() {
    if (!queryForm.dateRange || queryForm.dateRange.length < 2) {
      ElMessage.warning('请选择时间范围')
      return
    }

    const params: ReportQueryParams = {
      reportType: 'finance',
      periodType: 'custom',
      startDate: queryForm.dateRange[0],
      endDate: queryForm.dateRange[1]
    }

    try {
      const res = await getFinanceRevenueStatistics(params)
      reportData.value = res.data

      await nextTick()
      initTrendChart()
      initPieChart()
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

    &.revenue .stat-value {
      color: #67c23a;
    }

    &.expense .stat-value {
      color: #f56c6c;
    }

    &.profit .stat-value {
      color: #409eff;
    }

    &.coupon .stat-value {
      color: #e6a23c;
    }

    .stat-value {
      font-size: 24px;
      font-weight: bold;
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
