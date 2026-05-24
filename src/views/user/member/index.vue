<template>
  <div class="page-container">
    <!-- 筛选区 -->
    <el-card class="filter-card" shadow="never">
      <el-form :model="filterForm" inline>
        <el-form-item label="用户名">
          <el-input
            v-model="filterForm.username"
            placeholder="请输入用户名"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input
            v-model="filterForm.phone"
            placeholder="请输入手机号"
            clearable
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="会员等级">
          <el-select
            v-model="filterForm.memberLevel"
            placeholder="全部"
            clearable
            style="width: 120px"
          >
            <el-option label="普通" value="normal" />
            <el-option label="银卡" value="silver" />
            <el-option label="金卡" value="gold" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filterForm.status" placeholder="全部" clearable style="width: 100px">
            <el-option label="正常" value="normal" />
            <el-option label="冻结" value="frozen" />
          </el-select>
        </el-form-item>
        <el-form-item label="注册时间">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 数据区 -->
    <el-card class="table-card" shadow="never">
      <template #header>
        <div class="table-header">
          <span>用户列表</span>
        </div>
      </template>
      <div class="table-container">
        <el-table :data="tableData" height="100%" v-loading="loading">
          <el-table-column prop="username" label="用户名" min-width="120" />
          <el-table-column prop="phone" label="手机号" min-width="130" />
          <el-table-column prop="memberLevel" label="会员等级" width="100">
            <template #default="{ row }">
              <el-tag :type="getMemberLevelType(row.memberLevel)">{{
                getMemberLevelText(row.memberLevel)
              }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="totalConsumption" label="累计消费(元)" width="120" sortable>
            <template #default="{ row }">¥ {{ row.totalConsumption.toFixed(2) }}</template>
          </el-table-column>
          <el-table-column prop="balance" label="账户余额(元)" width="120">
            <template #default="{ row }">¥ {{ row.balance.toFixed(2) }}</template>
          </el-table-column>
          <el-table-column prop="registerTime" label="注册时间" width="180" />
          <el-table-column prop="status" label="状态" width="80">
            <template #default="{ row }">
              <el-tag :type="row.status === 'normal' ? 'success' : 'danger'" size="small">
                {{ row.status === 'normal' ? '正常' : '冻结' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="handleViewDetail(row)">详情</el-button>
              <el-button
                link
                :type="row.status === 'normal' ? 'warning' : 'success'"
                @click="handleToggleStatus(row)"
              >
                {{ row.status === 'normal' ? '冻结' : '解冻' }}
              </el-button>
              <el-button link type="danger" @click="handleResetPassword(row)">重置密码</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchList"
          @current-change="fetchList"
        />
      </div>
    </el-card>

    <!-- 用户详情弹窗 -->
    <el-dialog v-model="detailVisible" title="用户详情" width="700px">
      <el-descriptions :column="2" border v-if="currentUser">
        <el-descriptions-item label="用户名">{{ currentUser.username }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ currentUser.phone }}</el-descriptions-item>
        <el-descriptions-item label="会员等级">
          <el-tag :type="getMemberLevelType(currentUser.memberLevel)">{{
            getMemberLevelText(currentUser.memberLevel)
          }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="账户余额"
          >¥ {{ currentUser.balance.toFixed(2) }}</el-descriptions-item
        >
        <el-descriptions-item label="累计消费"
          >¥ {{ currentUser.totalConsumption.toFixed(2) }}</el-descriptions-item
        >
        <el-descriptions-item label="注册时间">{{ currentUser.registerTime }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="currentUser.status === 'normal' ? 'success' : 'danger'">
            {{ currentUser.status === 'normal' ? '正常' : '冻结' }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 处理投诉弹窗 -->
    <el-dialog v-model="handleVisible" title="处理投诉" width="500px">
      <el-form :model="handleForm" label-width="80px">
        <el-form-item label="处理结果">
          <el-input
            v-model="handleForm.result"
            type="textarea"
            :rows="4"
            placeholder="请输入处理结果"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="handleVisible = false">取消</el-button>
        <el-button type="primary" @click="submitHandle">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, onMounted } from 'vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import {
    getUserList,
    getUserDetail,
    freezeUser,
    unfreezeUser,
    resetUserPassword
  } from '@/api/user'
  import type { UserInfo, MemberLevel, UserStatus } from '@/types/user'

  defineOptions({ name: 'MemberManagementPage' })

  // 筛选表单
  const filterForm = reactive({
    username: '',
    phone: '',
    memberLevel: '' as MemberLevel | '',
    status: '' as UserStatus | ''
  })

  // 日期范围
  const dateRange = ref<string[]>([])

  // 表格数据
  const tableData = ref<UserInfo[]>([])
  const loading = ref(false)

  // 分页
  const pagination = reactive({
    page: 1,
    pageSize: 10,
    total: 0
  })

  // 详情弹窗
  const detailVisible = ref(false)
  const currentUser = ref<UserInfo | null>(null)

  // 处理投诉弹窗
  const handleVisible = ref(false)
  const handleForm = reactive({
    id: 0,
    result: ''
  })

  // 获取会员等级类型
  function getMemberLevelType(level: MemberLevel): 'success' | 'warning' | 'info' {
    const typeMap: Record<MemberLevel, 'success' | 'warning' | 'info'> = {
      normal: 'info',
      silver: 'warning',
      gold: 'success'
    }
    return typeMap[level] || 'info'
  }

  // 获取会员等级文本
  function getMemberLevelText(level: MemberLevel) {
    const textMap = {
      normal: '普通',
      silver: '银卡',
      gold: '金卡'
    }
    return textMap[level] || level
  }

  // 获取列表数据
  async function fetchList() {
    loading.value = true
    try {
      const params = {
        username: filterForm.username || undefined,
        phone: filterForm.phone || undefined,
        memberLevel: (filterForm.memberLevel as MemberLevel) || undefined,
        status: (filterForm.status as UserStatus) || undefined,
        startTime: dateRange.value?.[0] || undefined,
        endTime: dateRange.value?.[1] || undefined,
        page: pagination.page,
        pageSize: pagination.pageSize
      }
      const res = await getUserList(params)
      if (res.code === 200) {
        tableData.value = res.data.list
        pagination.total = res.data.total
      }
    } catch (error) {
      ElMessage.error('获取用户列表失败')
    } finally {
      loading.value = false
    }
  }

  // 搜索
  function handleSearch() {
    pagination.page = 1
    fetchList()
  }

  // 重置
  function handleReset() {
    filterForm.username = ''
    filterForm.phone = ''
    filterForm.memberLevel = ''
    filterForm.status = ''
    dateRange.value = []
    pagination.page = 1
    fetchList()
  }

  // 查看详情
  async function handleViewDetail(row: UserInfo) {
    try {
      const res = await getUserDetail(row.id)
      if (res.code === 200) {
        currentUser.value = res.data
        detailVisible.value = true
      }
    } catch (error) {
      ElMessage.error('获取用户详情失败')
    }
  }

  // 切换状态
  async function handleToggleStatus(row: UserInfo) {
    const action = row.status === 'normal' ? '冻结' : '解冻'
    try {
      await ElMessageBox.confirm(`确定要${action}用户"${row.username}"吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })

      const api = row.status === 'normal' ? freezeUser : unfreezeUser
      const res = await api(row.id)
      if (res.code === 200) {
        ElMessage.success(res.message)
        fetchList()
      }
    } catch (error) {
      // 用户取消操作
    }
  }

  // 重置密码
  function handleResetPassword(row: UserInfo) {
    ElMessageBox.confirm(`确定要重置用户"${row.username}"的密码吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(async () => {
        try {
          const res = await resetUserPassword(row.id)
          if (res.code === 200) {
            ElMessage.success(res.message)
          }
        } catch (error) {
          ElMessage.error('重置密码失败')
        }
      })
      .catch(() => {
        // 用户取消操作
      })
  }

  // 提交处理结果
  async function submitHandle() {
    if (!handleForm.result.trim()) {
      ElMessage.warning('请输入处理结果')
      return
    }
    // 这里需要调用处理投诉的API
    ElMessage.success('处理成功')
    handleVisible.value = false
    handleForm.result = ''
  }

  // 初始化
  onMounted(() => {
    fetchList()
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
  }

  .filter-card {
    border: none;
    box-shadow: none;
    border-radius: 12px;
  }

  .table-card {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-radius: 12px;
  }

  .table-header {
    font-size: 16px;
    font-weight: 600;
  }

  .table-container {
    flex: 1;
    overflow: hidden;
  }

  .pagination-container {
    margin-top: 16px;
    display: flex;
    justify-content: flex-end;
  }
</style>
