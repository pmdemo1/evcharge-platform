<template>
  <div class="page-container">
    <!-- 搜索区域 -->
    <div class="search-bar">
      <el-form :model="filterForm" inline>
        <el-form-item label="优惠券名称">
          <el-input v-model="filterForm.name" placeholder="请输入优惠券名称" clearable />
        </el-form-item>
        <el-form-item label="优惠券类型">
          <el-select v-model="filterForm.type" placeholder="请选择类型" clearable>
            <el-option label="满减券" value="full_reduction" />
            <el-option label="折扣券" value="discount" />
            <el-option label="新用户专享" value="new_user" />
            <el-option label="会员专享" value="member" />
          </el-select>
        </el-form-item>
        <el-form-item label="优惠券状态">
          <el-select v-model="filterForm.status" placeholder="请选择状态" clearable>
            <el-option label="正常" value="normal" />
            <el-option label="停用" value="disabled" />
            <el-option label="已过期" value="expired" />
          </el-select>
        </el-form-item>
        <el-form-item label="有效期">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchCouponList">搜索</el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 操作按钮 -->
    <div class="action-bar">
      <el-button type="primary" @click="showAddDialog = true">新增优惠券</el-button>
    </div>

    <!-- 数据列表 -->
    <el-table :data="tableData" border>
      <el-table-column label="优惠券名称" prop="name" />
      <el-table-column label="优惠券类型" prop="type">
        <template #default="scope">
          <el-tag :type="getCouponTypeTagType(scope.row.type)">{{
            getCouponTypeName(scope.row.type)
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="面额/折扣" prop="amount">
        <template #default="scope">
          <span v-if="scope.row.type === 'full_reduction'"
            >满{{ scope.row.minConsumption }}减{{ scope.row.amount }}</span
          >
          <span v-else-if="scope.row.type === 'discount'">{{ scope.row.discountRate }}折</span>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="使用门槛" prop="minConsumption">
        <template #default="scope">¥{{ scope.row.minConsumption }}</template>
      </el-table-column>
      <el-table-column label="发放数量" prop="issuedQuantity" />
      <el-table-column label="核销数量" prop="usedQuantity" />
      <el-table-column label="有效期" prop="validStart">
        <template #default="scope">{{ scope.row.validStart }} 至 {{ scope.row.validEnd }}</template>
      </el-table-column>
      <el-table-column label="优惠券状态" prop="status">
        <template #default="scope">
          <el-tag :type="getCouponStatusTagType(scope.row.status)">{{
            getCouponStatusName(scope.row.status)
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="300">
        <template #default="scope">
          <el-button size="small" @click="viewDetail(scope.row)">查看详情</el-button>
          <el-button
            size="small"
            @click="editCoupon(scope.row)"
            :disabled="scope.row.status === 'disabled'"
            >编辑</el-button
          >
          <el-button
            size="small"
            type="danger"
            @click="disableCoupon(scope.row)"
            :disabled="scope.row.status !== 'normal'"
            >停用</el-button
          >
          <el-button size="small" @click="showIssueRecords(scope.row)">发放记录</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <el-pagination
      v-model:current-page="pagination.page"
      v-model:page-size="pagination.pageSize"
      :total="pagination.total"
      :page-sizes="[10, 20, 50, 100]"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="fetchCouponList"
      @current-change="fetchCouponList"
    />

    <!-- 新增/编辑对话框 -->
    <el-dialog
      :title="isEditing ? '编辑优惠券' : '新增优惠券'"
      v-model="showAddDialog"
      width="500px"
    >
      <el-form :model="couponForm" label-width="120px">
        <el-form-item label="优惠券名称" prop="name">
          <el-input v-model="couponForm.name" placeholder="请输入优惠券名称" />
        </el-form-item>
        <el-form-item label="优惠券类型" prop="type">
          <el-select v-model="couponForm.type" placeholder="请选择优惠券类型">
            <el-option label="满减券" value="full_reduction" />
            <el-option label="折扣券" value="discount" />
            <el-option label="新用户专享" value="new_user" />
            <el-option label="会员专享" value="member" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="couponForm.type === 'full_reduction'" label="面额" prop="amount">
          <el-input v-model.number="couponForm.amount" placeholder="请输入面额" suffix="元" />
        </el-form-item>
        <el-form-item v-if="couponForm.type === 'discount'" label="折扣比例" prop="discountRate">
          <el-input v-model.number="couponForm.discountRate" placeholder="请输入折扣，如8表示8折" />
        </el-form-item>
        <el-form-item label="使用门槛" prop="minConsumption">
          <el-input
            v-model.number="couponForm.minConsumption"
            placeholder="请输入最低消费金额"
            suffix="元"
          />
        </el-form-item>
        <el-form-item label="发行数量" prop="totalQuantity">
          <el-input v-model.number="couponForm.totalQuantity" placeholder="请输入发行总量" />
        </el-form-item>
        <el-form-item label="有效期开始" prop="validStart">
          <el-date-picker v-model="couponForm.validStart" type="date" placeholder="选择开始日期" />
        </el-form-item>
        <el-form-item label="有效期结束" prop="validEnd">
          <el-date-picker v-model="couponForm.validEnd" type="date" placeholder="选择结束日期" />
        </el-form-item>
        <el-form-item label="适用会员等级" prop="applicableMemberLevels">
          <el-select
            v-model="couponForm.applicableMemberLevels"
            multiple
            placeholder="请选择适用会员等级"
          >
            <el-option label="普通会员" value="normal" />
            <el-option label="银卡会员" value="silver" />
            <el-option label="金卡会员" value="gold" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="couponForm.remark" type="textarea" placeholder="请输入备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="submitCoupon">确定</el-button>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog title="优惠券详情" v-model="showDetailDialog" width="500px">
      <el-descriptions :column="2" :data="currentCoupon">
        <el-descriptions-item label="优惠券名称">{{ currentCoupon?.name }}</el-descriptions-item>
        <el-descriptions-item label="优惠券类型">{{
          getCouponTypeName(currentCoupon?.type)
        }}</el-descriptions-item>
        <el-descriptions-item label="面额/折扣">
          <span v-if="currentCoupon?.type === 'full_reduction'"
            >满{{ currentCoupon.minConsumption }}减{{ currentCoupon.amount }}</span
          >
          <span v-else-if="currentCoupon?.type === 'discount'"
            >{{ currentCoupon.discountRate }}折</span
          >
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="使用门槛"
          >¥{{ currentCoupon?.minConsumption }}</el-descriptions-item
        >
        <el-descriptions-item label="发行总量">{{
          currentCoupon?.totalQuantity
        }}</el-descriptions-item>
        <el-descriptions-item label="已发放">{{
          currentCoupon?.issuedQuantity
        }}</el-descriptions-item>
        <el-descriptions-item label="已核销">{{
          currentCoupon?.usedQuantity
        }}</el-descriptions-item>
        <el-descriptions-item label="有效期"
          >{{ currentCoupon?.validStart }} 至 {{ currentCoupon?.validEnd }}</el-descriptions-item
        >
        <el-descriptions-item label="适用会员等级">
          <span v-if="currentCoupon?.applicableMemberLevels?.length">
            {{ currentCoupon.applicableMemberLevels.map((l) => getMemberLevelName(l)).join(', ') }}
          </span>
          <span v-else>全部</span>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getCouponStatusTagType(currentCoupon?.status)">{{
            getCouponStatusName(currentCoupon?.status)
          }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{
          currentCoupon?.remark || '-'
        }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 发放记录对话框 -->
    <el-dialog title="发放记录" v-model="showIssueRecordsDialog" width="800px">
      <el-table :data="issueRecords" border>
        <el-table-column label="发放记录编号" prop="id" />
        <el-table-column label="用户名称" prop="username" />
        <el-table-column label="手机号码" prop="phone" />
        <el-table-column label="发放时间" prop="issuedAt" />
        <el-table-column label="核销状态" prop="status">
          <template #default="scope">
            <el-tag :type="getIssueStatusTagType(scope.row.status)">{{
              getIssueStatusName(scope.row.status)
            }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="核销时间" prop="usedAt">
          <template #default="scope">{{ scope.row.usedAt || '-' }}</template>
        </el-table-column>
      </el-table>
      <el-pagination
        v-model:current-page="issueRecordsPagination.page"
        v-model:page-size="issueRecordsPagination.pageSize"
        :total="issueRecordsPagination.total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="fetchIssueRecords"
        @current-change="fetchIssueRecords"
      />
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, watch } from 'vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import type { Coupon, CouponType, CouponStatus } from '@/types/activity'
  import {
    getCouponList,
    addCoupon,
    updateCoupon,
    disableCoupon as apiDisableCoupon,
    getCouponIssueRecords
  } from '@/api/activity'

  // 筛选表单
  const filterForm = reactive({
    name: '',
    type: '' as CouponType | '',
    status: '' as CouponStatus | '',
    dateRange: [] as string[]
  })

  // 分页
  const pagination = reactive({
    page: 1,
    pageSize: 10,
    total: 0
  })

  // 表格数据
  const tableData = ref<Coupon[]>([])

  // 对话框状态
  const showAddDialog = ref(false)
  const showDetailDialog = ref(false)
  const showIssueRecordsDialog = ref(false)
  const isEditing = ref(false)
  const submitLoading = ref(false)

  // 当前优惠券
  const currentCoupon = ref<Coupon | null>(null)

  // 优惠券表单
  const couponForm = reactive({
    name: '',
    type: '' as CouponType,
    amount: 0,
    discountRate: 0,
    minConsumption: 0,
    totalQuantity: 0,
    validStart: '',
    validEnd: '',
    applicableMemberLevels: [] as string[],
    remark: ''
  })

  // 发放记录
  const issueRecords = ref<any[]>([])
  const issueRecordsPagination = reactive({
    page: 1,
    pageSize: 10,
    total: 0
  })

  // 获取优惠券类型名称
  function getCouponTypeName(type?: CouponType): string {
    const typeMap: Record<CouponType, string> = {
      full_reduction: '满减券',
      discount: '折扣券',
      new_user: '新用户专享',
      member: '会员专享'
    }
    return typeMap[type || 'full_reduction'] || '-'
  }

  // 获取优惠券类型标签类型
  function getCouponTypeTagType(type?: CouponType): 'success' | 'warning' | 'info' | 'primary' {
    const typeMap: Record<CouponType, 'success' | 'warning' | 'info' | 'primary'> = {
      full_reduction: 'success',
      discount: 'warning',
      new_user: 'info',
      member: 'primary'
    }
    return typeMap[type || 'full_reduction'] || 'info'
  }

  // 获取优惠券状态名称
  function getCouponStatusName(status?: CouponStatus): string {
    const statusMap: Record<CouponStatus, string> = {
      normal: '正常',
      disabled: '停用',
      expired: '已过期'
    }
    return statusMap[status || 'normal'] || '-'
  }

  // 获取优惠券状态标签类型
  function getCouponStatusTagType(status?: CouponStatus): 'success' | 'warning' | 'danger' {
    const statusMap: Record<CouponStatus, 'success' | 'warning' | 'danger'> = {
      normal: 'success',
      disabled: 'warning',
      expired: 'danger'
    }
    return statusMap[status || 'normal'] || 'success'
  }

  // 获取会员等级名称
  function getMemberLevelName(level: string): string {
    const levelMap: Record<string, string> = {
      normal: '普通会员',
      silver: '银卡会员',
      gold: '金卡会员'
    }
    return levelMap[level] || level
  }

  // 获取发放记录状态名称
  function getIssueStatusName(status: string): string {
    const statusMap: Record<string, string> = {
      used: '已核销',
      unused: '未使用',
      expired: '已过期'
    }
    return statusMap[status] || '-'
  }

  // 获取发放记录状态标签类型
  function getIssueStatusTagType(status: string): 'success' | 'warning' | 'danger' {
    const statusMap: Record<string, 'success' | 'warning' | 'danger'> = {
      used: 'success',
      unused: 'warning',
      expired: 'danger'
    }
    return statusMap[status] || 'warning'
  }

  // 获取优惠券列表
  async function fetchCouponList() {
    const params = {
      name: filterForm.name || undefined,
      type: filterForm.type || undefined,
      status: filterForm.status || undefined,
      startTime: filterForm.dateRange[0] || undefined,
      endTime: filterForm.dateRange[1] || undefined,
      page: pagination.page,
      pageSize: pagination.pageSize
    }

    try {
      const res = await getCouponList(params)
      tableData.value = res.data.list || []
      pagination.total = res.data.total || 0
    } catch (error) {
      ElMessage.error('获取优惠券列表失败')
    }
  }

  // 重置筛选
  function resetFilter() {
    filterForm.name = ''
    filterForm.type = ''
    filterForm.status = ''
    filterForm.dateRange = []
    pagination.page = 1
    fetchCouponList()
  }

  // 查看详情
  function viewDetail(row: Coupon) {
    currentCoupon.value = row
    showDetailDialog.value = true
  }

  // 编辑优惠券
  function editCoupon(row: Coupon) {
    isEditing.value = true
    currentCoupon.value = row
    couponForm.name = row.name
    couponForm.type = row.type
    couponForm.amount = row.amount || 0
    couponForm.discountRate = row.discountRate || 0
    couponForm.minConsumption = row.minConsumption
    couponForm.totalQuantity = row.totalQuantity
    couponForm.validStart = row.validStart
    couponForm.validEnd = row.validEnd
    couponForm.applicableMemberLevels = row.applicableMemberLevels || []
    couponForm.remark = row.remark
    showAddDialog.value = true
  }

  // 提交优惠券
  async function submitCoupon() {
    if (!couponForm.name) {
      ElMessage.warning('请输入优惠券名称')
      return
    }
    if (!couponForm.type) {
      ElMessage.warning('请选择优惠券类型')
      return
    }
    if (
      (couponForm.type === 'full_reduction' && !couponForm.amount) ||
      (couponForm.type === 'discount' && !couponForm.discountRate)
    ) {
      ElMessage.warning('请填写面额或折扣比例')
      return
    }
    if (!couponForm.validStart || !couponForm.validEnd) {
      ElMessage.warning('请选择有效期')
      return
    }

    submitLoading.value = true
    try {
      const data = {
        name: couponForm.name,
        type: couponForm.type,
        amount: couponForm.type === 'full_reduction' ? couponForm.amount : undefined,
        discountRate: couponForm.type === 'discount' ? couponForm.discountRate : undefined,
        minConsumption: couponForm.minConsumption,
        totalQuantity: couponForm.totalQuantity,
        validStart: couponForm.validStart,
        validEnd: couponForm.validEnd,
        applicableMemberLevels: couponForm.applicableMemberLevels,
        remark: couponForm.remark
      }

      if (isEditing.value && currentCoupon.value) {
        await updateCoupon(currentCoupon.value.id, data)
      } else {
        await addCoupon(data)
      }

      ElMessage.success(isEditing.value ? '优惠券更新成功' : '优惠券创建成功')
      showAddDialog.value = false
      fetchCouponList()
    } catch (error: any) {
      ElMessage.error(error.message || (isEditing.value ? '更新优惠券失败' : '创建优惠券失败'))
    } finally {
      submitLoading.value = false
    }
  }

  // 停用优惠券
  async function disableCoupon(row: Coupon) {
    try {
      await ElMessageBox.confirm('确认停用该优惠券？停用后不可恢复', '提示', { type: 'warning' })
      await apiDisableCoupon(row.id)
      ElMessage.success('优惠券已停用')
      fetchCouponList()
    } catch (error: any) {
      if (error !== 'cancel') {
        ElMessage.error(error.message || '停用优惠券失败')
      }
    }
  }

  // 显示发放记录
  function showIssueRecords(row: Coupon) {
    currentCoupon.value = row
    issueRecordsPagination.page = 1
    fetchIssueRecords()
    showIssueRecordsDialog.value = true
  }

  // 获取发放记录
  async function fetchIssueRecords() {
    if (!currentCoupon.value) return

    try {
      const res = await getCouponIssueRecords(
        currentCoupon.value.id,
        issueRecordsPagination.page,
        issueRecordsPagination.pageSize
      )
      issueRecords.value = res.data.list || []
      issueRecordsPagination.total = res.data.total || 0
    } catch (error) {
      ElMessage.error('获取发放记录失败')
    }
  }

  // 监听对话框关闭
  watch(showAddDialog, (val) => {
    if (!val) {
      isEditing.value = false
      currentCoupon.value = null
      couponForm.name = ''
      couponForm.type = 'full_reduction'
      couponForm.amount = 0
      couponForm.discountRate = 0
      couponForm.minConsumption = 0
      couponForm.totalQuantity = 0
      couponForm.validStart = ''
      couponForm.validEnd = ''
      couponForm.applicableMemberLevels = []
      couponForm.remark = ''
    }
  })

  // 初始化
  fetchCouponList()
</script>
