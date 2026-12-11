import { followsMonthlySeeAgreement, readSeeAgreementAmounts } from '../utils/project-budget'
import reportExamples from '../mock/report-examples'
import Vue from 'vue'
import VueRouter from 'vue-router'
import { appliedProjects } from '../mock/projects'
import { editableDraftIds } from '../mock/project-drafts'
import recruitmentDetails from '../mock/recruitment-details.json'
import { createOrganizations } from '../mock/organizations'
import { getBenefitRegion, getBenefitRegionCode } from '../mock/benefit-regions'

Vue.use(VueRouter)

const router = new VueRouter({
  mode: 'hash',
  routes: [
    { path: '/', redirect: '/dashboard' },
    { path: '/dashboard', name: 'dashboard', component: () => import('../views/Dashboard.vue') },
    { path: '/dashboard-see', name: 'dashboard-see', component: () => import('../views/SeeDashboard.vue') },
    { path: '/downloads', name: 'download', component: () => import('../views/DataDownloads.vue') },
    { path: '/benefits/summary', name: 'benefit-summary', component: () => import('../views/BenefitSummary.vue') },
    { path: '/benefits/regions', name: 'benefit-regions', component: () => import('../views/BenefitRegions.vue') },
    { path: '/benefits/regions/detail', name: 'benefit-region-detail', component: () => import('../views/BenefitRegionDetail.vue') },
    { path: '/benefits/regions/example', redirect: route => {
      const regionCode = route.query.regionCode || (route.query.region ? getBenefitRegionCode(route.query.region) : '110000')
      return getBenefitRegion(regionCode) ? { name: 'benefit-region-detail', query: { regionCode } } : { name: 'benefit-regions' }
    } },
    { path: '/benefits/species', name: 'benefit-species-detail', component: () => import('../views/BenefitSpeciesDetail.vue') },
    { path: '/benefits/lists', name: 'benefit-list-detail', component: () => import('../views/BenefitListDetail.vue') },
    { path: '/benefits/documents', name: 'benefit-document-detail', component: () => import('../views/BenefitDocumentDetail.vue') },
    { path: '/organizations', name: 'organization-list', component: () => import('../views/OrganizationList.vue') },
    { path: '/organizations/:id/edit', name: 'organization-form', component: () => import('../views/OrganizationForm.vue'), props: route => ({ organizationId: route.params.id }) },
    { path: '/organizations/:id', name: 'organization-detail', component: () => import('../views/OrganizationDetail.vue'),
      props: route => ({ organizationId: route.params.id, mode: route.query.mode === 'audit' ? 'audit' : 'view', registrationUpdate: route.query.registrationUpdate === '1' })
    },
    { path: '/projects/recruitment-summary', name: 'recruitment-summary', component: () => import('../views/RecruitmentSummary.vue') },
    { path: '/projects/available', name: 'available-projects', component: () => import('../views/AvailableProjects.vue') },
    { path: '/projects/available/new', name: 'recruitment-form', component: () => import('../views/RecruitmentForm.vue') },
    { path: '/projects/available/:id', name: 'recruitment-detail', component: () => import('../views/RecruitmentDetail.vue'),
      props: route => ({ recruitmentId: route.params.id })
    },
    { path: '/projects/applied', name: 'applied-projects', component: () => import('../views/AppliedProjects.vue') },
    { path: '/projects/fundraising-plans', name: 'fundraising-plans', component: () => import('../views/FundraisingPlans.vue') },
    { path: '/projects/fundraising-plans/applications/:id/edit', name: 'fundraising-plan-form', component: () => import('../views/FundraisingPlanForm.vue') },
    { path: '/projects/fundraising-plans/applications/:id', name: 'fundraising-plan-detail', component: () => import('../views/FundraisingPlanDetail.vue'),
      props: route => ({ applicationId: route.params.id, mode: route.query.mode === 'audit' ? 'audit' : 'view' })
    },
    { path: '/projects/framework-agreements', name: 'framework-agreements', component: () => import('../views/FrameworkAgreements.vue') },
    { path: '/projects/fundraising-applications/:id', name: 'fundraising-application-detail', component: () => import('../views/FundraisingApplicationDetail.vue'),
      props: route => ({ mode: route.query.mode === 'audit' ? 'audit' : 'view' })
    },
    { path: '/projects/fundraising-applications/:id/edit', name: 'fundraising-application-form', component: () => import('../views/FundraisingApplicationForm.vue') },
    { path: '/projects/payment-applications', name: 'payment-applications', component: () => import('../views/PaymentApplications.vue') },
    { path: '/projects/reports', name: 'project-reports', component: () => import('../views/ProjectReports.vue') },
    { path: '/projects/reports/:id', name: 'report-detail', component: () => import('../views/ReportDetail.vue'),
      props: route => ({ reportId: route.params.id, mode: route.query.mode === 'audit' ? 'audit' : 'view', viewer: route.query.viewer === 'partner' ? 'partner' : 'see', reportStatus: route.query.reportStatus || '', type: ['progress', 'completion'].includes(route.query.type) ? route.query.type : '' })
    },
    { path: '/projects/:id/report/edit', name: 'report-form', component: () => import('../views/ReportForm.vue'),
      props: route => ({ projectId: route.params.id, type: ['progress', 'completion'].includes(route.query.type) ? route.query.type : ((reportExamples.find(report => report.id === route.query.example) || {}).type === '结项报告' ? 'completion' : 'progress') })
    },
    { path: '/projects/:id/budget', name: 'project-budget-form', component: () => import('../views/ProjectBudgetForm.vue') },
    { path: '/projects/:id/personnel', name: 'project-personnel-form', component: () => import('../views/ProjectPersonnelForm.vue') },
    { path: '/projects/:id/edit', name: 'project-form', component: () => import('../views/ProjectForm.vue') },
    { path: '/projects/:id', name: 'project-detail', component: () => import('../views/ProjectDetail.vue'),
      props: route => ({ projectId: Number(route.params.id), mode: route.query.mode === 'audit' ? 'audit' : 'view', applicationStatus: route.query.applicationStatus || '', detailType: route.query.detailType || 'default', auditType: route.query.auditType || 'default' })
    },
    { path: '*', redirect: '/dashboard' }
  ],
  scrollBehavior (to, from, savedPosition) { return savedPosition || { x: 0, y: 0 } }
})

// 全局守卫也覆盖详情页之间仅变更项目 ID 的导航。
router.beforeEach((to, from, next) => {
  if (['project-budget-form', 'project-personnel-form'].includes(to.name) && followsMonthlySeeAgreement(to) && to.query.mode !== 'view') {
    let amounts
    try { amounts = readSeeAgreementAmounts(to) } catch (error) { amounts = null }
    if (!amounts) {
      const query = { detailType: to.query.detailType }
      if (to.query.fresh === '1') query.fresh = '1'
      next({ name: 'project-form', params: to.params, query, replace: true }); return
    }
  }
  if (to.name === 'benefit-region-detail' && !getBenefitRegion(to.query.regionCode)) {
    next({ name: 'benefit-regions', replace: true }); return
  }
  if (['organization-detail', 'organization-form'].includes(to.name) && !(to.name === 'organization-form' && to.params.id === 'new') && !createOrganizations().some(item => item.id === to.params.id)) {
    next({ name: 'organization-list', replace: true }); return
  }
  if (to.name === 'recruitment-detail' && !Object.prototype.hasOwnProperty.call(recruitmentDetails, to.params.id)) {
    next({ name: 'available-projects', replace: true }); return
  }
  if (to.name === 'project-form' && !((to.params.id === '8' && to.query.detailType === 'green-home') || (to.params.id === '9' && to.query.detailType === 'grass') || (['10', '19', '23'].includes(to.params.id) && to.query.detailType === 'one-time-donation') || (['11', '20'].includes(to.params.id) && to.query.detailType === 'monthly-donation')) && !editableDraftIds.some(id => String(id) === String(to.params.id))) {
    next({ name: 'dashboard', replace: true }); return
  }
  if (to.name === 'project-detail' && !appliedProjects.some(project => String(project.id) === to.params.id)) {
    next({ name: 'applied-projects', replace: true })
  } else next()
})

export default router
