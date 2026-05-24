<template>
  <div class="page-container priority-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">充电优先级设置</h1>
      <p class="page-subtitle">配置充电优先级规则，管理用户充电优先级</p>
    </div>

    <!-- 优先级规则配置 -->
    <ElCard shadow="never" class="table-card">
      <template #header>
        <div class="card-header">
          <h2 class="card-title">优先级规则配置</h2>
          <ElButton type="primary" @click="addRule">
            <i class="iconfont-sys" v-html="'&#xe6b9;'" style="margin-right: 4px"></i>
            添加规则
          </ElButton>
        </div>
      </template>

      <ElTable v-loading="loading" :data="ruleList" style="width: 100%">
        <ElTableColumn prop="priority" label="优先级" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getPriorityType(row.priority)" effect="dark">
              {{ row.priority }}级
            </el-tag>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="name" label="规则名称" min-width="150" />
        <ElTableColumn prop="description" label="规则描述" min-width="200" show-overflow-tooltip />
        <ElTableColumn prop="condition" label="触发条件" min-width="180" />
        <ElTableColumn prop="weight" label="权重" width="100" align="center" />
        <ElTableColumn prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <ElSwitch v-model="row.status" @change="toggleStatus(row)" />
          </template>
        </ElTableColumn>
        <ElTableColumn label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <ElButton link type="primary" @click="editRule(row)">编辑</ElButton>
            <ElButton link type="danger" @click="deleteRule(row)">删除</ElButton>
          </template>
        </ElTableColumn>
      </ElTable>
    </ElCard>

    <!-- 用户优先级管理 -->
    <ElCard shadow="never" class="table-card" style="margin-top: 20px">
      <template #header>
        <div class="card-header">
          <h2 class="card-title">用户优先级管理</h2>
          <div class="header-actions">
            <ElInput
              v-model="searchKeyword"
              placeholder="搜索用户姓名/手机号"
              clearable
              class="search-input"
            />
            <ElButton type="primary" @click="adjustPriority">
              <i class="iconfont-sys" v-html="'&#xe6b9;'" style="margin-right: 4px"></i>
              调整优先级
            </ElButton>
          </div>
        </div>
      </template>

      <ElTable v-loading="loading" :data="userPriorityList" style="width: 100%">
        <ElTableColumn prop="userName" label="用户姓名" width="120" />
        <ElTableColumn prop="userPhone" label="手机号码" width="140" />
        <ElTableColumn prop="memberLevel" label="会员等级" width="100" align="center">
          <template #default="{ row }">
            <span class="member-badge" :class="row.memberLevel">
              {{ getMemberLevelText(row.memberLevel) }}
            </span>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="currentPriority" label="当前优先级" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="getPriorityType(row.currentPriority)" effect="dark">
              {{ row.currentPriority }}级
            </el-tag>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="chargingCount" label="累计充电次数" width="120" align="center" />
        <ElTableColumn
          prop="totalChargingAmount"
          label="累计充电量(kWh)"
          width="140"
          align="right"
        />
        <ElTableColumn prop="lastChargingTime" label="最近充电时间" width="160" />
        <ElTableColumn label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <ElButton link type="primary" @click="viewUserDetail(row)">详情</ElButton>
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

    <!-- 添加/编辑规则弹窗 -->
    <ElDialog
      v-model="ruleDialogVisible"
      :title="isEditRule ? '编辑规则' : '添加规则'"
      width="500px"
      @closed="resetRuleForm"
    >
      <ElForm ref="ruleFormRef" :model="ruleForm" :rules="ruleFormRules" label-width="100px">
        <ElFormItem label="规则名称" prop="name">
          <ElInput v-model="ruleForm.name" placeholder="请输入规则名称" />
        </ElFormItem>
        <ElFormItem label="优先级" prop="priority">
          <ElSelect v-model="ruleForm.priority" placeholder="请选择优先级" style="width: 100%">
            <ElOption label="1级（最低）" :value="1" />
            <ElOption label="2级" :value="2" />
            <ElOption label="3级" :value="3" />
            <ElOption label="4级" :value="4" />
            <ElOption label="5级（最高）" :value="5" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="优先级类型" prop="type">
          <ElSelect v-model="ruleForm.type" placeholder="请选择优先级类型" style="width: 100%">
            <ElOption label="会员等级" value="member" />
            <ElOption label="时段" value="time" />
            <ElOption label="电量" value="power" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="触发条件" prop="condition">
          <ElInput v-model="ruleForm.condition" placeholder="请输入触发条件" />
        </ElFormItem>
        <ElFormItem label="权重" prop="weight">
          <ElInputNumber v-model="ruleForm.weight" :min="1" :max="100" style="width: 100%" />
        </ElFormItem>
        <ElFormItem label="规则描述">
          <ElInput
            v-model="ruleForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入规则描述"
          />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="ruleDialogVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitRule">确定</ElButton>
      </template>
    </ElDialog>

    <!-- 调整优先级弹窗 -->
    <ElDialog v-model="priorityDialogVisible" title="调整用户优先级" width="450px">
      <ElForm ref="priorityFormRef" :model="priorityForm" label-width="100px">
        <ElFormItem label="用户">
          <span>{{ priorityForm.userName }}</span>
        </ElFormItem>
        <ElFormItem label="当前优先级">
          <el-tag :type="getPriorityType(priorityForm.currentPriority)" effect="dark">
            {{ priorityForm.currentPriority }}级
          </el-tag>
        </ElFormItem>
        <ElFormItem label="新优先级">
          <ElSelect
            v-model="priorityForm.newPriority"
            placeholder="请选择新优先级"
            style="width: 100%"
          >
            <ElOption label="1级（最低）" :value="1" />
            <ElOption label="2级" :value="2" />
            <ElOption label="3级" :value="3" />
            <ElOption label="4级" :value="4" />
            <ElOption label="5级（最高）" :value="5" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="调整原因">
          <ElInput
            v-model="priorityForm.reason"
            type="textarea"
            :rows="2"
            placeholder="请输入调整原因"
          />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="priorityDialogVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitPriority">确定</ElButton>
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
    ElButton,
    ElTable,
    ElTableColumn,
    ElDialog,
    ElForm,
    ElFormItem,
    ElInputNumber,
    ElSwitch,
    ElPagination,
    ElMessageBox,
    ElMessage
  } from 'element-plus'
  import type { FormInstance, FormRules } from 'element-plus'

  defineOptions({ name: 'PrioritySetting' })

  const loading = ref(false)
  const searchKeyword = ref('')

  // 优先级规则列表
  const ruleList = ref([
    {
      id: 1,
      priority: 5,
      name: '钻石会员优先',
      type: 'member',
      condition: '钻石会员等级用户',
      weight: 100,
      description: '钻石会员在充电时享有最高优先级',
      status: true
    },
    {
      id: 2,
      priority: 4,
      name: '黄金时段优先',
      type: 'time',
      condition: '每日8:00-10:00,18:00-20:00',
      weight: 80,
      description: '在高峰时段为会员用户提供优先充电服务',
      status: true
    },
    {
      id: 3,
      priority: 3,
      name: '电量低于30%优先',
      type: 'power',
      condition: '车辆电量低于30%',
      weight: 60,
      description: '电量较低的用户享有较高优先级',
      status: true
    },
    {
      id: 4,
      priority: 2,
      name: '常规用户',
      type: 'member',
      condition: '普通注册用户',
      weight: 40,
      description: '常规注册用户的标准优先级',
      status: false
    }
  ])

  // 用户优先级列表
  const userPriorityList = ref([
    {
      id: 1,
      userName: '张三',
      userPhone: '13800138001',
      memberLevel: 'diamond',
      currentPriority: 5,
      chargingCount: 156,
      totalChargingAmount: 3250.5,
      lastChargingTime: '2024-05-23 14:30:00'
    },
    {
      id: 2,
      userName: '李四',
      userPhone: '13800138002',
      memberLevel: 'gold',
      currentPriority: 4,
      chargingCount: 89,
      totalChargingAmount: 1680.2,
      lastChargingTime: '2024-05-23 10:15:00'
    },
    {
      id: 3,
      userName: '王五',
      userPhone: '13800138003',
      memberLevel: 'silver',
      currentPriority: 3,
      chargingCount: 45,
      totalChargingAmount: 725.8,
      lastChargingTime: '2024-05-22 18:45:00'
    },
    {
      id: 4,
      userName: '赵六',
      userPhone: '13800138004',
      memberLevel: 'normal',
      currentPriority: 2,
      chargingCount: 12,
      totalChargingAmount: 180.5,
      lastChargingTime: '2024-05-21 09:30:00'
    }
  ])

  // 分页
  const pagination = reactive({
    page: 1,
    pageSize: 10,
    total: 0
  })

  // 规则弹窗
  const ruleDialogVisible = ref(false)
  const isEditRule = ref(false)
  const ruleFormRef = ref<FormInstance>()

  const ruleForm = reactive({
    id: 0,
    name: '',
    priority: 1,
    type: '',
    condition: '',
    weight: 50,
    description: ''
  })

  const ruleFormRules: FormRules = {
    name: [{ required: true, message: '请输入规则名称', trigger: 'blur' }],
    priority: [{ required: true, message: '请选择优先级', trigger: 'change' }],
    type: [{ required: true, message: '请选择优先级类型', trigger: 'change' }],
    condition: [{ required: true, message: '请输入触发条件', trigger: 'blur' }]
  }

  // 优先级调整弹窗
  const priorityDialogVisible = ref(false)
  const priorityFormRef = ref<FormInstance>()

  const priorityForm = reactive({
    userId: 0,
    userName: '',
    currentPriority: 1,
    newPriority: 1,
    reason: ''
  })

  const getPriorityType = (priority: number) => {
    if (priority >= 5) return 'danger'
    if (priority >= 4) return 'warning'
    if (priority >= 3) return 'success'
    return 'info'
  }

  const getMemberLevelText = (level: string) => {
    const levelMap: Record<string, string> = {
      diamond: '钻石',
      gold: '黄金',
      silver: '白银',
      normal: '普通'
    }
    return levelMap[level] || level
  }

  const toggleStatus = (row: (typeof ruleList.value)[0]) => {
    ElMessage.success(`规则"${row.name}"已${row.status ? '启用' : '停用'}`)
  }

  const addRule = () => {
    isEditRule.value = false
    ruleDialogVisible.value = true
  }

  const editRule = (row: (typeof ruleList.value)[0]) => {
    isEditRule.value = true
    Object.assign(ruleForm, row)
    ruleDialogVisible.value = true
  }

  const deleteRule = (row: (typeof ruleList.value)[0]) => {
    ElMessageBox.confirm(`确定要删除规则"${row.name}"吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      ruleList.value = ruleList.value.filter((r) => r.id !== row.id)
      ElMessage.success('规则已删除')
    })
  }

  const submitRule = async () => {
    await ruleFormRef.value?.validate()
    if (isEditRule.value) {
      const index = ruleList.value.findIndex((r) => r.id === ruleForm.id)
      if (index !== -1) {
        ruleList.value[index] = { ...ruleForm, status: ruleList.value[index].status }
      }
      ElMessage.success('规则已更新')
    } else {
      ruleList.value.push({
        ...ruleForm,
        id: Date.now(),
        status: true
      })
      ElMessage.success('规则已添加')
    }
    ruleDialogVisible.value = false
  }

  const resetRuleForm = () => {
    ruleFormRef.value?.resetFields()
    Object.assign(ruleForm, {
      id: 0,
      name: '',
      priority: 1,
      type: '',
      condition: '',
      weight: 50,
      description: ''
    })
  }

  const adjustPriority = () => {
    ElMessage.info('请先选择要调整的用户')
  }

  const viewUserDetail = (row: (typeof userPriorityList.value)[0]) => {
    ElMessage.info(`查看用户${row.userName}的详细信息`)
  }

  const submitPriority = () => {
    if (!priorityForm.newPriority) {
      ElMessage.warning('请选择新优先级')
      return
    }
    const user = userPriorityList.value.find((u) => u.id === priorityForm.userId)
    if (user) {
      user.currentPriority = priorityForm.newPriority
    }
    priorityDialogVisible.value = false
    ElMessage.success('优先级已调整')
  }

  const handleSizeChange = (val: number) => {
    pagination.pageSize = val
    pagination.page = 1
  }

  const handlePageChange = (val: number) => {
    pagination.page = val
  }

  onMounted(() => {
    pagination.total = userPriorityList.value.length
  })
</script>

<style lang="scss" scoped>
  .priority-page {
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

    .header-actions {
      display: flex;
      gap: 12px;

      .search-input {
        width: 200px;
      }
    }
  }

  .member-badge {
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 12px;

    &.diamond {
      background: rgba(139, 92, 246, 0.1);
      color: #8b5cf6;
    }

    &.gold {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
    }

    &.silver {
      background: rgba(107, 114, 128, 0.1);
      color: #6b7280;
    }

    &.normal {
      background: rgba(156, 163, 175, 0.1);
      color: #9ca3af;
    }
  }

  .pagination-container {
    padding: 16px 20px;
    display: flex;
    justify-content: flex-end;
  }
</style>
