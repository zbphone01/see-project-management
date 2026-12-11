<template>
<section class="applied-page applied-projects-page">
        <section class="panel filter-panel">
          <div class="filter-grid">
            <label>
              <span>发起人</span>
              <a-select v-model="appliedFilters.initiator" placeholder="选择发起人" allow-clear>
                <a-select-option value="all">全部</a-select-option>
                <a-select-option value="department">我所在部门</a-select-option>
                <a-select-option value="mine">我发起的</a-select-option>
              </a-select>
            </label>
            <label>
              <span>项目状态</span>
              <a-select v-model="appliedFilters.status" placeholder="选择项目状态" allow-clear>
                <a-select-option v-for="status in appliedStatuses" :key="status" :value="status">{{ status }}</a-select-option>
              </a-select>
            </label>
            <label><span>申请编码</span><a-input v-model="appliedFilters.code" placeholder="请输入申请编码" @pressEnter="queryAppliedProjects" /></label>
            <label><span>项目名称</span><a-input v-model="appliedFilters.projectName" placeholder="请输入项目名称" @pressEnter="queryAppliedProjects" /></label>
            <label><span>招募名称</span><a-input v-model="appliedFilters.recruitmentName" placeholder="请输入招募名称" @pressEnter="queryAppliedProjects" /></label>
            <div class="filter-actions shared-list-filter-actions">
              <a-button class="shared-list-filter-button" @click="resetAppliedFilters"><a-icon type="reload" /> 重置</a-button>
              <a-button class="shared-list-filter-button" type="primary" @click="queryAppliedProjects"><a-icon type="search" /> 查询</a-button>
            </div>
          </div>
        </section>

        <section class="panel applied-table-panel">
          <div class="table-toolbar">
            <div class="export-actions">
              <span>导出（只支持对选择的项目进行操作）：</span>
              <a-button :disabled="!selectedProjectKeys.length" @click="exportSelected('申请汇总表')"><a-icon type="file-excel" /> 申请汇总表</a-button>
              <a-button :disabled="!selectedProjectKeys.length" @click="exportSelected('项目申请详情打包')"><a-icon type="file-zip" /> 项目申请详情打包</a-button>
            </div>
            <span class="selected-count">已选择 {{ selectedProjectKeys.length }} 项</span>
          </div>

          <a-table
            class="applied-table shared-list-table shared-list-inset-8 shared-list-operation-spacing"
            :columns="appliedColumns"
            :data-source="filteredAppliedProjects"
            :row-selection="appliedRowSelection"
            :pagination="appliedPagination"
            :scroll="{ x: true }"
            row-key="id"
            @change="handleAppliedTableChange"
          >
            <template slot="project" slot-scope="text, project">
              <div class="table-project">
                <div :class="['table-project-cover', project.cover]">
                  <img v-if="project.image" :src="project.image" :alt="project.name" />
                  <a-icon v-else :type="project.icon" />
                </div>
                <div>
                  <strong :title="project.name">{{ project.name }}</strong>
                  <div class="project-primary-meta">
                    <span class="project-code"><a-icon type="flag" /> {{ project.code }}</span>
                    <span class="project-organization" :title="project.organization"><a-icon type="bank" /> {{ project.organization }}</span>
                  </div>
                  <button class="project-recruitment" type="button" :title="project.recruitment" @click="notify(`打开招募详情：${project.recruitment}`)"><a-icon type="notification" /> {{ project.recruitment }}</button>
                </div>
              </div>
            </template>
            <template slot="status" slot-scope="status, project">
              <span :class="['status-chip', appliedStatusTone(status, project.fundraising)]">{{ status }}</span>
              <span v-if="project.overdue" class="applied-overdue-label"><a-icon type="exclamation-circle" /> 已逾期</span>
            </template>
            <template slot="type" slot-scope="type">
              <span :class="['project-type-chip', projectTypeTone(type)]">
                {{ type }}
              </span>
            </template>
            <template slot="fundraising" slot-scope="fundraising">
              <span v-if="fundraising !== '-'" class="fundraising-state"><i></i>{{ fundraising }}</span>
              <span v-else class="empty-value">—</span>
            </template>
            <template slot="updatedAt" slot-scope="updatedAt">
              <span class="updated-time">
                <span>{{ updatedAt.split(' ')[0] }}</span>
                <span>{{ updatedAt.split(' ')[1] }}</span>
              </span>
            </template>
            <template slot="operation" slot-scope="text, record">
              <a-dropdown placement="bottomRight" :trigger="['hover']">
                <a-button class="operation-button">操作 <a-icon type="down" /></a-button>
                <a-menu slot="overlay" @click="handleProjectAction($event, record)">
                  <template v-if="isDonationDraftExample(record.id, record.detailType)">
                    <template v-if="record.detailType === 'monthly-donation'">
                      <a-menu-item key="draft-see-heading" disabled>--SEE--</a-menu-item>
                      <a-menu-item key="edit-agreement">填写协议金额</a-menu-item>
                    </template>
                    <a-menu-item key="draft-partner-heading" disabled>--伙伴--</a-menu-item>
                    <a-menu-item key="edit-fresh-one-time-donation">编辑（新申请）</a-menu-item>
                    <a-menu-item v-if="record.detailType === 'one-time-donation'" key="edit-one-time-donation">编辑（已填写示例）</a-menu-item>
                    <a-menu-item v-if="record.detailType === 'monthly-donation'" key="edit-one-time-donation-agreement">编辑（填写协议金额）</a-menu-item>
                    <a-menu-item v-if="record.detailType === 'monthly-donation'" key="edit-monthly-budget">填写预算表</a-menu-item>
                  </template>
                  <template v-else-if="record.status === '草稿'">
                    <a-menu-item key="edit-draft">编辑</a-menu-item>
                  </template>
                  <template v-else-if="record.status === '申请待审'">
                    <a-menu-item key="pending-see-heading" disabled>--SEE--</a-menu-item>
                    <a-menu-item key="audit">审核</a-menu-item>
                    <template v-if="record.id === 6">
                      <a-menu-item key="audit-project-center">项目组或中心审核</a-menu-item>
                      <a-menu-item key="audit-functional-department">职能部门审核</a-menu-item>
                    </template>
                    <a-menu-item key="download-pdf">下载待审申请书pdf</a-menu-item>
                    <a-menu-item key="download-word">下载待审申请书word</a-menu-item>
                    <a-menu-item key="download-budget">下载待审预算表</a-menu-item>
                    <a-menu-item key="pending-partner-heading" disabled>--伙伴--</a-menu-item>
                    <a-menu-item key="detail">查看详情</a-menu-item>
                  </template>
                  <template v-else-if="record.status === '进展待审'">
                    <a-menu-item key="progress-see-heading" disabled>--SEE--</a-menu-item>
                    <a-menu-item key="audit-progress">审核</a-menu-item>
                    <a-menu-item key="view-progress-report">查看本进展报告</a-menu-item>
                    <a-menu-item key="project-detail">查看项目详情</a-menu-item>
                    <a-menu-item key="download-progress-pdf">下载待审进展报告pdf</a-menu-item>
                    <a-menu-item key="download-progress-word">下载待审进展报告word</a-menu-item>
                    <a-menu-item key="download-budget">下载待审预算表</a-menu-item>
                    <a-menu-item key="progress-partner-heading" disabled>--伙伴--</a-menu-item>
                    <a-menu-item key="partner-view-progress-report">查看本进展报告</a-menu-item>
                    <a-menu-item key="partner-project-detail">查看详情详情</a-menu-item>
                  </template>
                  <template v-else-if="record.status === '进展已审'">
                    <a-menu-item key="reviewed-see-heading" disabled>--SEE--</a-menu-item>
                    <a-menu-item key="view-progress-report">查看本进展报告</a-menu-item>
                    <a-menu-item key="project-detail">查看项目详情</a-menu-item>
                    <a-menu-item key="download-progress-files">下载进展资料</a-menu-item>
                    <a-menu-item key="reject-progress-report">驳回进展</a-menu-item>
                    <a-menu-item key="change-reviewed-project-status">忽略OA变更为执行中</a-menu-item>
                    <a-menu-item key="reviewed-partner-heading" disabled>--伙伴--</a-menu-item>
                    <a-menu-item key="partner-view-progress-report">查看本进展报告</a-menu-item>
                    <a-menu-item key="partner-download-progress-files">下载进展资料</a-menu-item>
                    <a-menu-item key="upload-budget-scan">上传预算表扫描件</a-menu-item>
                    <a-menu-item key="partner-project-detail">查看项目详情</a-menu-item>
                    <a-menu-item key="download-budget">下载预算表</a-menu-item>
                  </template>
                  <template v-else-if="record.status === '进展驳回'">
                    <a-menu-item key="rejected-progress-partner-heading" disabled>--伙伴--</a-menu-item>
                    <a-menu-item key="edit-rejected-progress">修改本进展</a-menu-item>
                    <a-menu-item key="abandon-progress">放弃本进展</a-menu-item>
                    <a-menu-item key="project-detail">查看项目详情</a-menu-item>
                  </template>
                  <template v-else-if="record.status === '结项驳回'">
                    <a-menu-item key="rejected-completion-partner-heading" disabled>--伙伴--</a-menu-item>
                    <a-menu-item key="edit-rejected-completion">修改本结项</a-menu-item>
                    <a-menu-item key="project-detail">查看项目详情</a-menu-item>
                    <a-menu-item key="partner-request-revision"><span style="color: #bfbfbf">*请求修订*</span></a-menu-item>
                  </template>
                  <template v-else-if="record.status === '正常结项'">
                    <a-menu-item key="completed-see-heading" disabled>--SEE--</a-menu-item>
                    <a-menu-item key="detail">查看详情</a-menu-item>
                    <a-menu-item key="view-reports">查看进展/结项</a-menu-item>
                    <a-menu-item key="completed-partner-heading" disabled>--伙伴--</a-menu-item>
                    <a-menu-item key="partner-detail">查看详情</a-menu-item>
                    <a-menu-item key="partner-view-reports">查看进展/结项</a-menu-item>
                    <a-menu-item key="supplement-completion">补充结项</a-menu-item>
                    <a-menu-item v-if="record.id === 4" key="history">变更记录</a-menu-item>
                  </template>
                  <template v-else-if="record.status === '异常结项'">
                    <a-menu-item key="project-detail">查看项目详情</a-menu-item>
                    <a-menu-item key="view-completion-report">查看结项报告</a-menu-item>
                    <a-menu-item key="supplement-completion">补充结项</a-menu-item>
                  </template>
                  <template v-else-if="record.status === '请求修订'">
                    <a-menu-item key="revision-see-heading" disabled>--SEE--</a-menu-item>
                    <a-menu-item key="agree-revision">同意</a-menu-item>
                    <a-menu-item key="reject-revision">驳回</a-menu-item>
                    <a-menu-item key="revision-partner-heading" disabled>--伙伴--</a-menu-item>
                    <a-menu-item key="withdraw-revision">撤回请求</a-menu-item>
                  </template>
                  <template v-else-if="record.status === '修订中'">
                    <a-menu-item key="revising-see-heading" disabled>--SEE--</a-menu-item>
                    <a-menu-item key="complete-revision">强制完成修订</a-menu-item>
                    <a-menu-item key="revising-partner-heading" disabled>--伙伴--</a-menu-item>
                    <a-menu-item key="edit-revision">修订</a-menu-item>
                  </template>
                  <template v-else-if="record.id === 1 && record.status === '执行中'">
                    <a-menu-item key="executing-see-heading" disabled>--SEE--</a-menu-item>
                    <a-menu-item key="detail">查看详情</a-menu-item>
                    <a-menu-item key="view-reports">查看进展/结项</a-menu-item>
                    <a-sub-menu key="fundraising-status" title="变更筹款状态 ">
                      <a-menu-item key="fundraising-active">筹款中</a-menu-item>
                      <a-menu-item key="fundraising-complete">筹款完成</a-menu-item>
                    </a-sub-menu>
                    <a-menu-item key="download-project-files">下载项目资料</a-menu-item>
                    <a-menu-item key="abnormal-completion"><span style="color: #bfbfbf">*异常结项*</span></a-menu-item>
                    <a-menu-item key="executing-partner-heading" disabled>--伙伴--</a-menu-item>
                    <a-menu-item key="partner-detail">查看详情</a-menu-item>
                    <a-menu-item key="partner-view-reports">查看进展/结项</a-menu-item>
                    <a-menu-item key="partner-publish-progress">发布进展</a-menu-item>
                    <a-menu-item key="partner-publish-completion">发布结项</a-menu-item>
                    <a-menu-item key="partner-adjust-budget">调整预算</a-menu-item>
                    <a-menu-item key="partner-request-revision"><span style="color: #bfbfbf">*请求修订*</span></a-menu-item>
                  </template>
                  <template v-else-if="['待筹款修订', '审核流程中①', '审核流程中②', '审核流程中③'].includes(record.status)">
                    <a-menu-item key="agreement-see-heading" disabled>--SEE--</a-menu-item>
                    <a-menu-item key="detail">查看详情</a-menu-item>
                    <a-menu-item v-if="record.status !== '待筹款修订'" key="download-project-files">下载项目资料</a-menu-item>
                    <a-menu-item v-if="record.status === '审核流程中③'" key="upload-agreement-scan">上传协议扫描件</a-menu-item>
                    <a-sub-menu key="project-status" title="变更项目状态 ">
                      <template v-if="record.status !== '审核流程中②'">
                        <a-menu-item key="status-application-review">申请待审</a-menu-item>
                        <a-menu-item key="status-application-edit">申请待修改</a-menu-item>
                        <a-menu-item key="status-application-pending">申请待定</a-menu-item>
                        <a-menu-item key="status-application-rejected">申请淘汰</a-menu-item>
                      </template>
                      <a-menu-item v-else key="status-revising">修订中</a-menu-item>
                      <a-menu-item key="status-executing">执行中</a-menu-item>
                    </a-sub-menu>
                    <a-sub-menu v-if="record.status === '待筹款修订'" key="fundraising-status" title="变更筹款状态 ">
                      <a-menu-item key="fundraising-active">筹款中</a-menu-item>
                      <a-menu-item key="fundraising-complete">筹款完成</a-menu-item>
                    </a-sub-menu>
                    <a-menu-item key="abnormal-completion"><span style="color: #bfbfbf">*异常结项*</span></a-menu-item>
                    <a-menu-item key="agreement-partner-heading" disabled>--伙伴--</a-menu-item>
                    <a-menu-item v-if="record.status === '待筹款修订'" key="edit-fundraising-revision" :disabled="record.fundraising !== '筹款完成'">筹款修订</a-menu-item>
                    <template v-else>
                      <a-menu-item key="partner-detail">查看详情</a-menu-item>
                      <a-menu-item key="partner-download-project-files">下载项目资料</a-menu-item>
                    </template>
                  </template>
                  <template v-else-if="record.detailType === 'green-home'">
                    <a-menu-item key="edit-green-home">编辑</a-menu-item>
                    <a-menu-item key="edit-fresh-green-home">全新编辑</a-menu-item>
                    <a-menu-item key="audit">审核</a-menu-item>
                    <a-menu-item key="detail">查看详情</a-menu-item>
                  </template>
                  <template v-else-if="record.detailType === 'grass'">
                    <a-menu-item key="edit-grass">编辑</a-menu-item>
                    <a-menu-item key="edit-fresh-grass">全新编辑</a-menu-item>
                    <a-menu-item key="audit">审核</a-menu-item>
                    <a-menu-item key="detail">查看详情</a-menu-item>
                  </template>
                  <template v-else-if="['one-time-donation', 'monthly-donation'].includes(record.detailType)">
                    <a-menu-item key="edit-one-time-donation">编辑</a-menu-item>
                    <a-menu-item key="edit-fresh-one-time-donation">全新编辑</a-menu-item>
                    <a-menu-item key="audit">审核</a-menu-item>
                    <a-menu-item key="detail">查看详情</a-menu-item>
                  </template>
                  <template v-else>
                    <a-menu-item key="detail">查看详情</a-menu-item>
                    <a-menu-item v-if="record.editable" key="edit">修改申请</a-menu-item>
                    <a-menu-item key="history">变更记录</a-menu-item>
                  </template>
                </a-menu>
              </a-dropdown>
            </template>
          </a-table>
        </section>
        <revision-request-modal ref="revisionModal" @confirm="confirmRevision" />
      </section>
</template>

<script>
import { isDonationDraftExample, loadOneTimeDonationDraft } from '../mock/one-time-donation-project-draft'
import { prepareBudgetContext } from '../utils/project-budget'
import { appliedProjects } from '../mock/projects'
import RevisionRequestModal from '../components/RevisionRequestModal.vue'
export default {
  name: 'AppliedProjects',
  components: { RevisionRequestModal },
  data () { return {
    appliedProjects: appliedProjects.filter(project => project.status !== '正常结项' || project.id === 18),
    selectedProjectKeys: [],
    appliedPage: 1,
    appliedFilters: {
        initiator: undefined,
        status: undefined,
        code: '',
        projectName: '',
        recruitmentName: ''
      },
    appliedStatuses: ['草稿', '待筹款修订', '审核流程中①', '审核流程中③', '审核流程中②', '申请待审', '进展待审', '进展已审', '进展驳回', '结项驳回', '执行中', '请求修订', '修订中', '正常结项', '异常结项'],
    appliedColumns: [
        { title: '项目名称', dataIndex: 'name', key: 'project', scopedSlots: { customRender: 'project' } },
        { title: '项目类型', dataIndex: 'type', key: 'type', width: 110, align: 'center', scopedSlots: { customRender: 'type' } },
        { title: '项目状态', dataIndex: 'status', key: 'status', width: 150, align: 'center', scopedSlots: { customRender: 'status' } },
        { title: '筹款状态', dataIndex: 'fundraising', key: 'fundraising', width: 110, align: 'center', scopedSlots: { customRender: 'fundraising' } },
        { title: '状态更新时间', dataIndex: 'updatedAt', key: 'updatedAt', width: 120, align: 'center', scopedSlots: { customRender: 'updatedAt' } },
        { title: '操作', key: 'operation', fixed: 'right', width: 120, align: 'center', scopedSlots: { customRender: 'operation' } }
      ]
  } },
  computed: {
    filteredAppliedProjects () {
      const filters = this.appliedFilters
      return this.appliedProjects.filter(project => {
        if (filters.initiator && filters.initiator !== 'all' && project.initiator !== filters.initiator) return false
        if (filters.status && project.status !== filters.status) return false
        if (filters.code.trim() && !project.code.toLowerCase().includes(filters.code.trim().toLowerCase())) return false
        if (filters.projectName.trim() && !project.name.includes(filters.projectName.trim())) return false
        if (filters.recruitmentName.trim() && !project.recruitment.includes(filters.recruitmentName.trim())) return false
        return true
      })
    },
    appliedRowSelection () {
      return {
        columnWidth: 60,
        selectedRowKeys: this.selectedProjectKeys,
        onChange: keys => { this.selectedProjectKeys = keys }
      }
    },
    appliedPagination () {
      return {
        current: this.appliedPage,
        pageSize: 10,
        pageSizeOptions: ['10', '50', '100'],
        showSizeChanger: true,
        showQuickJumper: false,
        showTotal: total => `共有 ${total} 条数据`
      }
    }
  },
  methods: {
    statusCount (status) { return this.appliedProjects.filter(project => project.status === status).length },
    appliedStatusTone (status, fundraising) {
      if (status === '待筹款修订') return fundraising === '筹款完成' ? 'pending-review' : 'neutral'
      const statusRoles = {
        '审核流程中①': 'neutral',
        '审核流程中③': 'neutral',
        '审核流程中②': 'neutral',
        '执行中': 'active-approved',
        '修订中': 'action-rejected',
        '正常结项': 'neutral',
        '异常结项': 'neutral',
        '申请待审': 'pending-review',
        '请求修订': 'pending-review',
        '进展待审': 'pending-review',
        '进展已审': 'active-approved',
        '进展驳回': 'action-rejected',
        '结项驳回': 'action-rejected'
      }
      return statusRoles[status] || 'neutral'
    },
    projectTypeTone (type) {
      return type === '联合公益' ? 'charity' : 'grant'
    },
    resetAppliedFilters () {
      this.appliedFilters = { initiator: undefined, status: undefined, code: '', projectName: '', recruitmentName: '' }
      this.appliedPage = 1
      this.selectedProjectKeys = []
      this.$message.success('筛选条件已重置')
    },
    queryAppliedProjects () {
      this.appliedPage = 1
      this.selectedProjectKeys = []
      this.$message.success(`已找到 ${this.filteredAppliedProjects.length} 条项目申请`)
    },
    handleAppliedTableChange (pagination) { this.appliedPage = pagination.current },
    exportSelected (type) { this.$message.info(`已选择 ${this.selectedProjectKeys.length} 个项目，准备导出${type}`) },
    isDonationDraftExample,
    handleProjectAction ({ key }, record) {
      if (record.status === '待筹款修订' && key === 'fundraising-active') {
        record.fundraising = '筹款中'
        return
      }
      if ((key === 'edit-agreement' && isDonationDraftExample(record.id, record.detailType)) ||
          (key === 'fundraising-complete' && record.status === '待筹款修订')) {
        const route = { params: { id: String(record.id) }, query: { detailType: record.detailType, mode: 'agreement' } }
        try {
          const draft = loadOneTimeDonationDraft(false, record.detailType, record.id)
          prepareBudgetContext(route, draft, true, JSON.stringify(draft))
          this.$router.push({ name: 'project-budget-form', params: route.params, query: { ...route.query, budgetType: 'donation' } })
        } catch (error) { this.$message.error('无法读取草稿预算，请检查浏览器存储后重试') }
        return
      }
      if (key === 'edit-rejected-progress') {
        this.$router.push({ name: 'report-form', params: { id: '7' }, query: { type: 'progress', example: 'P-001006', rejectedExample: '1', draftId: 'p001006-rejected-v1' } })
        return
      }
      if (key === 'edit-rejected-completion') {
        this.$router.push({ name: 'report-form', params: { id: String(record.id) }, query: { type: 'completion', draftId: 'completion-rejected-1764740216' } })
        return
      }
      if (key === 'partner-view-progress-report') key = 'view-progress-report'
      if (key === 'partner-project-detail') key = 'project-detail'
      if (key === 'partner-detail') key = 'detail'
      if (key === 'partner-download-project-files') key = 'download-project-files'
      if (key === 'edit-revision') {
        this.$router.push({ name: 'project-form', params: { id: String(record.id) }, query: { revisionMode: 'normal' } })
        return
      }
      if (record.status === '请求修订' && ['agree-revision', 'reject-revision'].includes(key)) {
        this.$refs.revisionModal.open(record, key === 'agree-revision' ? '同意' : '驳回')
        return
      }
      if (key === 'edit-draft') {
        this.$router.push({ name: 'project-form', params: { id: String(record.id) }, query: record.id === 12 ? { fresh: '1' } : {} })
        return
      }
      if ([2, 3].includes(record.id) && !['审核流程中①', '审核流程中②', '审核流程中③'].includes(record.status) && key === 'detail') {
        this.$message.info('待后续开发')
        return
      }
      if (['edit-fresh-one-time-donation', 'edit-fresh-green-home', 'edit-fresh-grass'].includes(key)) {
        this.$router.push({ name: 'project-form', params: { id: String(record.id) }, query: { detailType: record.detailType, fresh: '1' } })
        return
      }
      if (key === 'edit-monthly-budget' && record.detailType === 'monthly-donation' && isDonationDraftExample(record.id, record.detailType)) {
        const route = { params: { id: String(record.id) }, query: { detailType: record.detailType, example: 'agreement' } }
        try {
          const draft = loadOneTimeDonationDraft(false, record.detailType, record.id, true)
          prepareBudgetContext(route, draft, true, JSON.stringify(draft))
          this.$router.push({ name: 'project-budget-form', params: route.params, query: { ...route.query, budgetType: 'donation', mode: 'edit' } })
        } catch (error) { this.$message.error('无法读取草稿预算，请检查浏览器存储后重试') }
        return
      }
      if (key === 'edit-fundraising-revision' || key === 'edit-one-time-donation-agreement') {
        const query = { detailType: record.detailType, example: 'agreement' }
        if (key === 'edit-fundraising-revision') {
          if (record.status !== '待筹款修订' || record.fundraising !== '筹款完成') return
          query.revisionMode = 'normal'
        } else if (!isDonationDraftExample(record.id, record.detailType)) return
        this.$router.push({ name: 'project-form', params: { id: String(record.id) }, query })
        return
      }
      if (key === 'edit-green-home' || key === 'edit-grass' || key === 'edit-one-time-donation') {
        this.$router.push({ name: 'project-form', params: { id: String(record.id) }, query: { detailType: key === 'edit-one-time-donation' ? record.detailType : key === 'edit-grass' ? 'grass' : 'green-home' } })
        return
      }
      if (key === 'download-progress-pdf' || key === 'download-progress-word') {
        this.$message.info('待后续开发')
        return
      }
      if (((record.id === 1 && record.status === '执行中') || (record.id === 2 && record.status === '审核流程中①')) && key !== 'detail') {
        this.$message.info('待后续开发')
        return
      }
      if (key === 'audit-progress' || key === 'view-progress-report') {
        const query = key === 'audit-progress' ? { mode: 'audit' } : {}
        if (record.status === '进展待审') query.reportStatus = 'pending'
        this.$router.push({ name: 'report-detail', params: { id: record.reportId }, query })
        return
      }
      const auditTypes = {
        'audit-project-center': 'project-center',
        'audit-functional-department': 'functional-department'
      }
      if (key === 'detail' || key === 'project-detail' || key === 'audit' || auditTypes[key]) {
        const query = key === 'audit' || auditTypes[key] ? { mode: 'audit' } : {}
        if (record.status === '申请待审') query.applicationStatus = 'pending'
        if (/^审核流程中/.test(record.status)) query.applicationStatus = 'agreement-signing'
        if (auditTypes[key]) query.auditType = auditTypes[key]
        if (record.detailType) query.detailType = record.detailType
        this.$router.push({ name: 'project-detail', params: { id: String(record.id) }, query })
        return
      }
      this.$message.info('待后续开发')
    },
    confirmRevision ({ project, result, remark, operation }) {
      if (!project || project.status !== '请求修订') return
      this.$set(project, 'revisionReview', { result, remark, operation })
      if (result === '同意') project.status = '修订中'
      this.$message.success('本地演示：已记录审核结果，未提交服务器')
    },
    notify (label) { this.$message.info(label) }
  },
  
}
</script>

<style scoped>
.project-primary-meta { flex-wrap: wrap; }
.project-code, .project-organization { min-width: 0; overflow: visible; white-space: normal; text-overflow: clip; overflow-wrap: anywhere; line-height: 1.5; }
.applied-overdue-label { display: flex; align-items: center; justify-content: center; gap: 5px; margin-top: 8px; color: #d48806; line-height: 1.5; }
</style>
