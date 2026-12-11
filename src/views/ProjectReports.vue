<template>
  <section class="applied-page reports-page">
    <section class="panel filter-panel">
      <div class="filter-grid reports-filters">
        <label><span>项目名称</span><a-input v-model="filters.projectName" placeholder="请输入项目名称" @pressEnter="queryReports" /></label>
        <label><span>项目编码</span><a-input v-model="filters.projectCode" placeholder="请输入项目编码" @pressEnter="queryReports" /></label>
        <label><span>进展编码</span><a-input v-model="filters.reportCode" placeholder="请输入进展编码" @pressEnter="queryReports" /></label>
        <label><span>报告类型</span><a-select v-model="filters.reportType" placeholder="选择报告类型" allow-clear><a-select-option v-for="type in reportTypes" :key="type" :value="type">{{ type }}</a-select-option></a-select></label>
        <label><span>状态</span><a-select v-model="filters.status" placeholder="选择报告状态" allow-clear><a-select-option v-for="status in reportStatuses" :key="status" :value="status">{{ status }}</a-select-option></a-select></label>
        <label><span>成果指标</span><a-select v-model="filters.outcome" placeholder="选择成果指标状态" allow-clear><a-select-option value="未采纳">未采纳</a-select-option><a-select-option value="已采纳">已采纳</a-select-option></a-select></label>
        <div class="filter-actions shared-list-filter-actions"><a-button class="shared-list-filter-button" @click="resetFilters"><a-icon type="reload" /> 重置</a-button><a-button class="shared-list-filter-button" type="primary" @click="queryReports"><a-icon type="search" /> 查询</a-button></div>
      </div>
    </section>
    <section class="panel applied-table-panel">
      <a-table class="applied-table shared-list-table shared-list-fixed shared-list-inset-8 shared-list-operation-spacing" :columns="columns" :data-source="filteredReports" :pagination="pagination" :scroll="{ x: true }" row-key="id" @change="changePage">
        <template slot="project" slot-scope="text, report">
          <div class="table-project">
            <div :class="['table-project-cover', report.cover]"><img v-if="report.image" :src="report.image" :alt="report.name" /><a-icon v-else :type="report.icon" /></div>
            <div>
              <div class="report-project-name">{{ report.name }}</div>
              <div class="project-primary-meta"><span class="project-code"><a-icon type="flag" /> {{ report.code }}</span></div>
            </div>
          </div>
        </template>
        <template slot="reportType" slot-scope="type"><span :class="['report-type', { 'report-type-progress': type === '进展报告', 'report-type-completion': type === '结项报告', 'report-type-supplement': type === '补充结项' }]">{{ type }}</span></template>
        <template slot="status" slot-scope="status"><span :class="['status-chip', statusTone(status)]">{{ status }}</span></template>
        <template slot="period" slot-scope="text, report"><span class="updated-time"><span>{{ report.periodStart }}</span><span>{{ report.periodEnd }}</span></span></template>
        <template slot="submittedAt" slot-scope="value"><span v-if="value" class="updated-time"><span>{{ value.split(' ')[0] }}</span><span>{{ value.split(' ')[1] }}</span></span><span v-else class="empty-value">—</span></template>
        <template slot="outcome" slot-scope="value"><span :class="{ 'empty-value': value === '-' }">{{ value === '-' ? '—' : value }}</span></template>
        <template slot="operation" slot-scope="text, report">
          <a-dropdown v-if="report.status !== '进展放弃' || report.reportCode === 'P-001000'" :trigger="['hover']" placement="bottomRight">
            <a-button class="operation-button">操作 <a-icon type="down" /></a-button>
            <a-menu slot="overlay" @click="showDemo($event.key, report)">
              <template v-if="report.reportCode === 'P-001000'">
                <a-menu-item key="see-heading" disabled>--SEE--</a-menu-item>
                <a-menu-item key="see-view-report">查看本报告</a-menu-item>
                <a-menu-item key="partner-heading" disabled>--伙伴--</a-menu-item>
                <a-menu-item key="重新修改">重新修改</a-menu-item>
              </template>
              <template v-else-if="report.status === '进展待审' || (report.reportCode === 'P-001010' && report.status === '结项待审')">
                <a-menu-item key="see-heading" disabled>--SEE--</a-menu-item>
                <a-menu-item key="审核">审核</a-menu-item>
                <a-menu-item key="see-view-report">查看本报告</a-menu-item>
                <a-menu-item v-if="['P-001006', 'P-001010'].includes(report.reportCode)" key="下载待审预算表">下载待审预算表</a-menu-item>
                <a-menu-item key="partner-heading" disabled>--伙伴--</a-menu-item>
                <a-menu-item key="partner-view-report">查看本报告</a-menu-item>
              </template>
              <a-menu-item v-else-if="report.freshProgressDraft" key="编辑">编辑</a-menu-item>
              <template v-else-if="report.rejectedProgressExample">
                <a-menu-item key="修改">修改</a-menu-item><a-menu-item key="放弃">放弃</a-menu-item>
              </template>
              <template v-else-if="report.passedProgressExample">
                <a-menu-item key="see-heading" disabled>--SEE--</a-menu-item>
                <a-menu-item key="see-view-progress">查看本报告</a-menu-item>
                <a-menu-item key="partner-heading" disabled>--伙伴--</a-menu-item>
                <a-menu-item key="partner-view-progress">查看本报告</a-menu-item>
              </template>
              <template v-else-if="report.reviewedProgressExample">
                <a-menu-item key="see-heading" disabled>--SEE--</a-menu-item>
                <a-menu-item key="see-view-progress">查看本报告</a-menu-item>
                <a-menu-item key="驳回本进展">驳回本进展</a-menu-item>
                <a-menu-item key="partner-heading" disabled>--伙伴--</a-menu-item>
                <a-menu-item key="partner-view-progress">查看本报告</a-menu-item>
                <a-menu-item key="下载预算表">下载预算表</a-menu-item>
                <a-menu-item key="上传预算表扫描件">上传预算表扫描件</a-menu-item>
              </template>
              <template v-else-if="['green-home', 'grass'].includes(report.detailType)">
                <a-menu-item key="审核">审核</a-menu-item><a-menu-item key="查看">查看</a-menu-item><a-menu-item key="驳回编辑">驳回编辑</a-menu-item><a-menu-item key="全新编辑">全新编辑</a-menu-item>
              </template>
              <template v-else>
              <a-menu-item :key="report.reportType === '进展报告' ? '查看进展报告' : report.reportType === '结项报告' ? '查看结项报告' : '查看报告'">{{ report.reportType === '进展报告' ? '查看进展报告' : report.reportType === '结项报告' ? '查看结项报告' : '查看报告' }}</a-menu-item>
              <a-menu-item v-if="report.status === '草稿'" key="编辑报告">编辑报告</a-menu-item>
              </template>
            </a-menu>
          </a-dropdown>
          <a-button v-else class="operation-button" @click="showDemo('查看报告', report)">查看</a-button>
        </template>
      </a-table>
    </section>
  </section>
</template>

<script>
import { projectReports, reportTypes, reportStatuses } from '../mock/reports'

const emptyFilters = () => ({ projectName: '', projectCode: '', reportCode: '', reportType: undefined, status: undefined, outcome: undefined })

export default {
  name: 'ProjectReports',
  data () {
    return {
      projectReports, reportTypes, reportStatuses,
      filters: emptyFilters(), appliedFilters: emptyFilters(), page: 1, pageSize: 10,
      columns: [
        { title: '进展ID', dataIndex: 'reportCode', width: 110, align: 'center', className: 'report-id-column' },
        { title: '项目名称', dataIndex: 'name', scopedSlots: { customRender: 'project' } },
        { title: '报告类型', dataIndex: 'reportType', width: 110, align: 'center', scopedSlots: { customRender: 'reportType' } },
        { title: '状态', dataIndex: 'status', width: 150, align: 'center', scopedSlots: { customRender: 'status' } },
        { title: '报告周期', key: 'period', width: 120, align: 'center', scopedSlots: { customRender: 'period' } },
        { title: '提交时间', dataIndex: 'submittedAt', width: 120, align: 'center', scopedSlots: { customRender: 'submittedAt' } },
        { title: '成果指标', dataIndex: 'outcome', width: 90, align: 'center', scopedSlots: { customRender: 'outcome' } },
        { title: '操作', key: 'operation', width: 120, fixed: 'right', align: 'center', scopedSlots: { customRender: 'operation' } }
      ]
    }
  },
  computed: {
    filteredReports () {
      const f = this.appliedFilters
      return this.projectReports.filter(report =>
        (!f.projectName.trim() || report.name.includes(f.projectName.trim())) &&
        (!f.projectCode.trim() || report.code.toLowerCase().includes(f.projectCode.trim().toLowerCase())) &&
        (!f.reportCode.trim() || report.reportCode.toLowerCase().includes(f.reportCode.trim().toLowerCase())) &&
        (!f.reportType || report.reportType === f.reportType) &&
        (!f.status || report.status === f.status) &&
        (!f.outcome || report.outcome === f.outcome)
      ).sort((a, b) => (b.sortCode || b.reportCode).localeCompare(a.sortCode || a.reportCode))
    },
    pagination () {
      return { current: this.page, pageSize: this.pageSize, pageSizeOptions: ['10', '50', '100'], showSizeChanger: true, showTotal: total => `共有 ${total} 条数据` }
    }
  },
  methods: {
    statusTone (status) {
      if (status === '进展驳回') return 'action-rejected'
      if (status === '草稿' || status === '进展放弃') return 'neutral'
      if (status.endsWith('待审')) return 'pending-review'
      return 'active-approved'
    },
    queryReports () { this.appliedFilters = { ...this.filters }; this.page = 1 },
    resetFilters () { this.filters = emptyFilters(); this.queryReports() },
    changePage (pagination) { this.page = pagination.pageSize !== this.pageSize ? 1 : pagination.current; this.pageSize = pagination.pageSize },
    showDemo (action, report) {
      if (action === '下载待审预算表' || report.reportCode === 'P-001015') { this.$message.info('待后续开发'); return }
      if (action === '编辑' && report.freshProgressDraft && ['green-home', 'grass'].includes(report.detailType)) { this.$router.push({ name: 'report-form', params: { id: String(report.projectId) }, query: { type: 'progress', example: report.detailType === 'grass' ? 'P-001009' : 'P-001008', draftId: report.detailType + '-fresh' } }); return }
      const type = report.reportType === '结项报告' || report.reportType === '结项' ? 'completion' : 'progress'
      if (report.reportCode === 'P-001000' && action === 'see-view-report') { this.$router.push({ name: 'report-detail', params: { id: report.reportCode }, query: { type: 'progress', viewer: 'see', reportStatus: 'abandoned' } }); return }
      if (report.reportCode === 'P-001000' && action === '重新修改') { this.$router.push({ name: 'report-form', params: { id: String(report.projectId) }, query: { type: 'progress', example: 'P-001006', rejectedExample: '1', draftId: 'p001006-rejected-v1' } }); return }
      if ((report.reviewedProgressExample || report.passedProgressExample) && ['see-view-progress', 'partner-view-progress'].includes(action)) { this.$router.push({ name: 'report-detail', params: { id: 'P-001006' }, query: { type: 'progress', viewer: action === 'partner-view-progress' ? 'partner' : 'see' } }); return }
      if (report.reviewedProgressExample && ['驳回本进展', '下载预算表', '上传预算表扫描件'].includes(action)) { this.$message.info('待后续开发'); return }
      if (report.rejectedProgressExample && action === '修改') { this.$router.push({ name: 'report-form', params: { id: String(report.projectId) }, query: { type: 'progress', example: 'P-001006', rejectedExample: '1', draftId: 'p001006-rejected-v1' } }); return }
      if (report.rejectedProgressExample && action === '放弃') { this.$message.info('待后续开发'); return }
      if (['green-home', 'grass'].includes(report.detailType) && ['驳回编辑', '全新编辑'].includes(action)) { this.$router.push({ name: 'report-form', params: { id: String(report.projectId) }, query: { type, example: report.reportCode, ...(action === '全新编辑' ? { draftId: report.detailType + '-fresh' } : {}) } }); return }
      if (action === '编辑' && report.freshProgressDraft) { this.$router.push({ name: 'report-form', params: { id: String(report.projectId) }, query: { type: 'progress', example: 'P-001006', draftId: 'p001006-fresh' } }); return }
      if (['审核', '查看', '查看进展报告', '查看结项报告', '查看报告', 'see-view-report', 'partner-view-report'].includes(action)) {
        this.$router.push({ name: 'report-detail', params: { id: report.reportCode }, query: action === '审核' ? { mode: 'audit', type, viewer: 'see' } : { type, viewer: action === 'partner-view-report' ? 'partner' : 'see', ...(report.status === '进展待审' || (report.reportCode === 'P-001010' && report.status === '结项待审') ? { reportStatus: 'pending' } : {}) } })
        return
      }
      this.$message.info(`${action}：${report.reportCode}（演示入口，尚未接入业务功能）`)
    }
  }
}
</script>

<style scoped>
.report-type { white-space: nowrap; }
.report-type-progress { color: #722ed1; }
.report-type-completion { color: #00a870; }
.report-type-supplement { color: #62bfe6; }
.reports-filters { grid-template-columns: minmax(140px, 1.2fr) repeat(3, minmax(120px, 1fr)) minmax(140px, 1fr) minmax(150px, 1fr) 193px; gap: 10px; }
.reports-filters .filter-actions { grid-column: auto; }

.reports-page ::v-deep .applied-table .report-id-column { box-sizing: border-box; width: 110px !important; min-width: 110px !important; max-width: 110px !important; }

.report-project-name { max-width: 100%; min-width: 0; margin-bottom: 5px; color: #18253c; text-align: left; white-space: normal; overflow-wrap: anywhere; line-height: 1.5; }
</style>
