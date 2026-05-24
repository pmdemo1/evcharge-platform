<template>
  <div class="page-container">
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>报表导出记录</span>
          <el-button type="primary" @click="loadData">刷新</el-button>
        </div>
      </template>
      <el-table :data="tableData" border stripe>
        <el-table-column prop="reportName" label="报表名称" />
        <el-table-column prop="reportType" label="报表类型">
          <template #default="scope">
            <el-tag :type="getReportTypeTagType(scope.row.reportType)">{{
              getReportTypeText(scope.row.reportType)
            }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="format" label="文件格式">
          <template #default="scope">
            <el-tag size="small">{{ scope.row.format.toUpperCase() }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">{{
              getStatusText(scope.row.status)
            }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" />
        <el-table-column prop="completeTime" label="完成时间">
          <template #default="scope">{{ scope.row.completeTime || '-' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="scope">
            <el-button
              v-if="scope.row.status === 'success' && scope.row.fileUrl"
              type="primary"
              size="small"
              @click="handleDownload(scope.row)"
            >
              下载
            </el-button>
            <el-button v-if="scope.row.status === 'generating'" type="info" size="small" disabled>
              生成中...
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadData"
        @current-change="loadData"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, onMounted } from 'vue'
  import { ElMessage } from 'element-plus'
  import { getReportExportRecords, downloadReport } from '@/api/report'
  import type { ReportExportRecord } from '@/api/report'

  const tableData = ref<ReportExportRecord[]>([])

  const pagination = reactive({
    page: 1,
    pageSize: 10,
    total: 0
  })

  function getReportTypeTagType(type: string): 'primary' | 'success' | 'warning' | 'info' {
    switch (type) {
      case 'charge':
        return 'primary'
      case 'device':
        return 'success'
      case 'user':
        return 'warning'
      case 'finance':
        return 'info'
      default:
        return 'info'
    }
  }

  function getReportTypeText(type: string): string {
    switch (type) {
      case 'charge':
        return '充电统计'
      case 'device':
        return '设备运行'
      case 'user':
        return '用户消费'
      case 'finance':
        return '财务营收'
      default:
        return type
    }
  }

  function getStatusTagType(status: string): 'success' | 'warning' | 'danger' | 'info' {
    switch (status) {
      case 'success':
        return 'success'
      case 'generating':
        return 'warning'
      case 'failed':
        return 'danger'
      default:
        return 'info'
    }
  }

  function getStatusText(status: string): string {
    switch (status) {
      case 'success':
        return '已完成'
      case 'generating':
        return '生成中'
      case 'failed':
        return '失败'
      default:
        return status
    }
  }

  async function loadData() {
    try {
      const res = await getReportExportRecords({
        page: pagination.page,
        pageSize: pagination.pageSize
      })
      tableData.value = res.data.list
      pagination.total = res.data.total
    } catch (error) {
      ElMessage.error('获取数据失败')
    }
  }

  function handleDownload(record: ReportExportRecord) {
    try {
      downloadReport(record.fileUrl)
      ElMessage.success('开始下载')
    } catch (error) {
      ElMessage.error('下载失败')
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

  .table-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 500;
    }
  }
</style>
