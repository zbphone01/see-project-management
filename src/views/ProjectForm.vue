<template>
  <section class="standard-edit-scope project-form-page">
    <div class="detail-back-row"><a-button class="detail-back" @click="goBack"><a-icon type="arrow-left" /> 返回</a-button></div>
    <div v-if="errors.length" class="validation-summary" role="alert"><a-icon type="exclamation-circle" /><div><strong>请完善以下内容后再提交</strong><ul><li v-for="message in errors" :key="message">{{ message }}</li></ul></div></div>

    <section id="form-basic" class="panel form-section"><div class="detail-section-header"><span class="detail-section-icon"><a-icon type="profile" /></span><div><h2>项目基本信息</h2><p v-if="hasBasicReviewComments">请检查并修改标红的项目信息，点击信息小标题可查看具体审核意见</p><div v-if="isOrganizationProject" class="detail-basic-meta"><button class="project-recruitment" type="button" :title="greenHomeRecruitment" @click="$message.info('打开招募详情：' + greenHomeRecruitment)"><a-icon type="notification" /> {{ greenHomeRecruitment }}</button></div><p v-else-if="!hasBasicReviewComments">{{ draft.code }}</p></div></div>
      <div v-if="!isDonationProject" class="form-fields description-grid" :class="{ 'green-home-basic-fields': isOrganizationProject }">
        <div class="field full" :class="reviewClass('name')"><label><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment('name')">项目名称</review-comment-label></label><a-input id="application-name" v-model="draft.name" :placeholder="isGrass ? '请按示例格式填写项目名称，例：劲草同行支持2026级机构名称发展项目（第1年）' : isOrganizationProject ? '请按示例格式填写项目名称，例：创绿家支持“某组织或机构”发展项目' : '请填写项目名称'" :max-length="200" /></div>
        <template v-for="field in inheritedFields">
          <div :key="field.key" class="field"><span class="basic-field-label">{{ field.label }}</span><span class="basic-field-value" :class="{ 'empty-hint': field.key !== 'funding' && !draft[field.key] }">{{ field.key === 'funding' ? fundingSourceText : (draft[field.key] || '选择招募后自动带入') }}</span></div>
        </template>
        <div class="field" :class="reviewClass('targets')"><label><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment('targets')">项目目标板块（多选）</review-comment-label></label><a-select dropdown-class-name="standard-edit-dropdown" id="application-targets" v-model="draft.targets" class="target-select" mode="multiple" placeholder="请选择项目目标板块"><a-select-option v-for="target in targetOptions" :key="target">{{ target }}</a-select-option></a-select></div>
        <div class="field" :class="reviewClass('organization')"><label><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment('organization')">{{ isOrganizationProject ? '申请机构' : '执行机构' }}</review-comment-label></label><span v-if="isOrganizationProject" class="basic-field-value">{{ draft.organization }}</span><a-select dropdown-class-name="standard-edit-dropdown" v-else id="application-organization" v-model="draft.organization" placeholder="请选择执行机构"><a-select-option value="青海省三江源生态环境保护协会">青海省三江源生态环境保护协会</a-select-option><a-select-option value="重庆江北飞地猫盟生态科普保护中心">重庆江北飞地猫盟生态科普保护中心</a-select-option></a-select></div>
          <div v-if="isOrganizationProject" class="field"><span class="basic-field-label">机构信息编码</span><span class="basic-field-value">{{ draft.organizationCode }}</span></div>
        <div class="field" :class="reviewClass('thirdParties')"><label><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment('thirdParties')">第三方</review-comment-label></label><project-third-parties id="application-third-parties" :value="draft.thirdParties" :expanded="thirdVisible" :placeholder="['12', '13', '14'].includes($route.params.id) ? '无' : undefined" @click="openThirdParties" /></div>
        <div class="field execution-period" :class="reviewClass('executionPeriod')"><label><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment('executionPeriod')">{{ isOrganizationProject ? '资助周期' : '执行周期' }}</review-comment-label></label><project-date-range :start.sync="draft.start" :end.sync="draft.end" /></div>
        <div class="field rural-field" :class="reviewClass('rural')"><label><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment('rural')">是否在国家乡村振兴重点帮扶县开展项目</review-comment-label></label><project-binary-choice id="application-rural" v-model="draft.rural" /></div>
        <div class="field" :class="reviewClass('aid')"><label><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment('aid')">直接或委托其他组织资助给受益人款物</review-comment-label></label><project-binary-choice id="application-aid" v-model="draft.aid" /></div>
<template v-if="isOrganizationProject">          <div v-for="field in greenHomeBasicFields.filter(item => ['environmentalFields'].includes(item.key))" :key="field.key" class="field" :class="reviewClass(field.key)"><label><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment(field.key)">{{ field.label }}</review-comment-label></label><a-select dropdown-class-name="standard-edit-dropdown" v-if="field.key === 'environmentalFields'" v-model="draft.environmentalFieldSelection" class="target-select" mode="multiple" placeholder="请选择"><a-select-option v-for="option in environmentalOptions" :key="option">{{ option }}</a-select-option></a-select><a-textarea v-else-if="field.multiline" v-model="draft[field.key]" :rows="3" :placeholder="'请填写' + field.label" /><a-input v-else v-model="draft[field.key]" :placeholder="'请填写' + field.label" /></div></template>
        <div v-if="!isOrganizationProject" class="field full" :class="reviewClass('beneficiaries')"><label><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment('beneficiaries')">受益对象</review-comment-label></label><a-textarea id="application-beneficiaries" v-model="draft.beneficiaries" class="resizable-textarea" :rows="1" placeholder="请填写受益对象" /></div>
        <div v-if="!isOrganizationProject" class="field full" :class="reviewClass('publicBenefit')"><label><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment('publicBenefit')">项目公益性</review-comment-label></label><a-textarea id="application-publicBenefit" v-model="draft.publicBenefit" class="resizable-textarea" :rows="1" placeholder="请说明项目的公益目的、受益范围和成果共享方式" /></div>
        <div class="amount-fields full"><div v-for="field in amountFields" :key="field.key" class="field" :class="reviewClass(field.key)"><label><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment(field.key)">{{ field.label }}</review-comment-label></label><template v-if="isAutomaticBudgetTotal && field.key === 'total'"><span class="basic-field-value">{{ automaticBudgetTotal === null ? '0' : money(automaticBudgetTotal) }} 元</span><small v-if="automaticBudgetTotal === null" class="budget-total-note">{{ isOrganizationProject ? '由申请SEE资金和其他地方资助自动计算' : '由申请SEE资金和配套金额自动计算' }}</small><small v-else>大写：{{ uppercaseMoney(automaticBudgetTotal) }}</small></template><template v-else><project-amount-input :id="'application-' + field.key" v-model="draft[field.key]" :label="field.label" /><small>{{ draft[field.key] === null ? '填写金额后自动显示大写' : '大写：' + uppercaseMoney(draft[field.key]) }}</small></template></div></div>
        <div v-if="isOrganizationProject" class="field" :class="reviewClass('otherLocalFunding')"><label><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment('otherLocalFunding')">其他地方资助</review-comment-label></label><a-textarea v-model="draft.otherLocalFundingDescription" class="resizable-textarea" :rows="1" placeholder="请填写其他地方资助说明" /><project-amount-input v-model="draft.otherLocalFundingAmount" label="其他地方资助金额" /><small>{{ draft.otherLocalFundingAmount === null || draft.otherLocalFundingAmount === '' ? '填写金额后自动显示大写' : '大写：' + uppercaseMoney(draft.otherLocalFundingAmount) }}</small></div>
        <div class="field" :class="reviewClass('leader')"><label><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment('leader')">负责人</review-comment-label></label><a-input class="contact-input" id="application-leader" v-model="draft.leader" placeholder="请填写负责人姓名" /></div><div class="field" :class="reviewClass('phone')"><label><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment('phone')">联系方式</review-comment-label></label><a-input class="contact-input" id="application-phone" v-model="draft.phone" placeholder="请填写联系电话" /></div>
<template v-if="isGrass">          <div v-for="field in greenHomeBasicFields.filter(item => ['email','mailingAddress'].includes(item.key))" :key="field.key" class="field" :class="reviewClass(field.key)"><label><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment(field.key)">{{ field.label }}</review-comment-label></label><a-textarea v-if="field.multiline" v-model="draft[field.key]" :rows="1" class="resizable-textarea" :placeholder="'请填写' + field.label" /><a-input v-else v-model="draft[field.key]" :placeholder="'请填写' + field.label" /><a-input v-if="field.key === 'mailingAddress'" v-model="draft.postalCode" placeholder="请填写邮编" aria-label="邮编" /></div></template>

      </div>

      <div v-else class="form-fields description-grid one-time-donation-fields">
        <div v-for="field in donationBasicFields" :key="field.key" class="field" :class="[field.full ? 'full' : '', field.readonly ? {} : reviewClass(field.key), { 'project-name-item': isMonthlyDonation && field.key === 'name', 'execution-period': !!field.start }]">
          <label><review-comment-label overlay-class-name="project-review-comment" :comment="field.readonly ? '' : reviewComment(field.key)">{{ field.label }}</review-comment-label></label>
          <strong v-if="isMonthlyDonation && field.key === 'name'" class="basic-field-value">{{ draft.name || '—' }}</strong>
          <span v-else-if="isDonationProject && !isMonthlyDonation && field.key === 'frameworkAgreementNumber'" class="donation-field-hint">项目审核通过后由SEE填写</span>
          <div v-else-if="isMonthlyDonation && field.key === 'requested'" class="donation-allocation-prompt"><span v-if="seeAgreementAmounts">{{ money(seeAgreementAmount) }} 元</span><span v-else>金额由SEE在审核前填写</span><a-button v-if="!seeAgreementAmounts && !monthlyAgreementEdit && !isNewMonthlyDraftExample" class="donation-reminder" type="primary" @click="saveAndRemind">保存草稿并提醒SEE填写</a-button></div>
          <span v-else-if="field.readonly" class="basic-field-value">{{ field.money ? money(draft[field.key]) + ' 元（' + uppercaseMoney(draft[field.key]) + '）' : draft[field.key] || '—' }}</span>
          <a-select dropdown-class-name="standard-edit-dropdown" v-else-if="field.key === 'targets'" v-model="draft.targets" mode="multiple" class="target-select" placeholder="请选择项目目标板块"><a-select-option v-for="option in targetOptions" :key="option">{{ option }}</a-select-option></a-select>
          <a-select dropdown-class-name="standard-edit-dropdown" v-else-if="field.key === 'organization'" v-model="draft.organization" placeholder="请选择执行机构"><a-select-option :value="donationOrganization">{{ donationOrganization }}</a-select-option></a-select>
          <project-third-parties v-else-if="field.key === 'thirdParties'" :value="draft.thirdParties" :expanded="thirdVisible" :placeholder="['12', '13', '14'].includes($route.params.id) ? '无' : undefined" @click="openThirdParties" />
          <a-select dropdown-class-name="standard-edit-dropdown" v-else-if="field.key === 'onlineFundraisingPlatform'" v-model="draft.onlineFundraisingPlatform" placeholder="请选择" allow-clear><a-select-option v-for="option in donationPlatformOptions" :key="option">{{ option }}</a-select-option></a-select>
          <project-date-range v-else-if="field.start" :start.sync="draft[field.start]" :end.sync="draft[field.end]" :label="field.label" />
          <project-binary-choice v-else-if="field.key === 'rural' || field.key === 'aid'" v-model="draft[field.key]" />
          <template v-else-if="field.money"><project-amount-input v-model="draft[field.key]" :label="field.label" /><small>{{ draft[field.key] === null ? '填写金额后自动显示大写' : '大写：' + uppercaseMoney(draft[field.key]) }}</small></template>
          <a-textarea v-else-if="field.multiline" v-model="draft[field.key]" class="resizable-textarea" :rows="1" :placeholder="field.key === 'donationUsePlan' ? '实际筹款金额低于最低执行额时的使用预案' : '请填写' + field.label" />
          <a-input v-else :class="{ 'contact-input': field.key === 'leader' || field.key === 'phone' }" :id="field.key === 'name' ? 'application-name' : undefined" v-model="draft[field.key]" :placeholder="'请填写' + field.label" :max-length="field.key === 'name' ? 200 : undefined" />
        </div>
      </div>
    </section>

    <section v-if="isOrganizationProject" class="panel form-section"><div class="detail-section-header"><span class="detail-section-icon green"><a-icon type="bank" /></span><div><h2>机构基本信息</h2><p v-if="hasOrganizationReviewComments">请检查并修改标红的项目信息，点击信息小标题或行任意位置可查看具体审核意见</p></div></div><div class="project-module-content">
      <div class="form-fields description-grid"><div class="field full organization-overview-field" :class="reviewClass('organizationBasicInfo.entrepreneurshipOverview')"><label><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment('organizationBasicInfo.entrepreneurshipOverview')">{{ isGrass ? '机构简介' : '创业概述' }}</review-comment-label></label><a-textarea v-model="draft.organizationBasicInfo.entrepreneurshipOverview" class="resizable-textarea organization-overview-input" :rows="2" :max-length="isGrass ? 200 : undefined" :placeholder="isGrass ? '请填写机构简介' : '请用精炼的语言概括说明创业计划'" /></div><div v-for="item in organizationStaffCounts" :key="item.label" class="field"><span class="basic-field-label">{{ item.label }}</span><review-comment-label overlay-class-name="project-review-comment" v-if="isGrass" :comment="reviewComment(item.key)"><span class="basic-field-value" :class="reviewClass(item.key)">{{ item.count }}</span></review-comment-label><span v-else class="basic-field-value">{{ item.count }}</span></div></div>
      <div class="field organization-table-heading"><label>组织信息</label></div><template v-for="section in tableSections.filter(section => section.key === 'organizationMembers')">
      <div class="detail-table-wrap"><table class="detail-table team-table organization-members-table"><colgroup><col style="width: 70px" /><col class="team-col-name" /><col class="team-col-role" /><col /><col class="organization-work-type-col" /><col style="width: 130px" /></colgroup><thead><tr><th>序号</th><th v-for="field in section.fields.filter(field => field.key !== 'usesLingxi')" :key="field.key">{{ field.key === 'responsibilities' ? '团队分工' : field.key === 'workType' ? '工作性质' : field.label }}</th><th>操作</th></tr></thead><tbody><tr v-for="(row, index) in draft[section.key]" :key="row.id" :class="rowReviewClass(section.key, row)" :role="rowReviewComment(section.key, row) ? 'button' : undefined" :tabindex="rowReviewComment(section.key, row) ? 0 : undefined" @click="openRowReview(section.key, row)" @keydown.enter.prevent="openRowReview(section.key, row)" @keydown.space.prevent="openRowReview(section.key, row)"><td><a-popover v-if="rowReviewComment(section.key, row)" :visible="rowReviewKey === section.key + '.' + row.id" trigger="click" placement="topLeft" @visibleChange="visible => changeRowReviewVisibility(section.key, row, visible)"><template slot="content"><div class="row-review-content"><div><a-icon type="exclamation-circle" theme="filled" /><p>{{ rowReviewComment(section.key, row) }}</p></div><a-button size="small" type="primary" @click.stop="rowReviewKey = ''">关闭</a-button></div></template><span class="row-review-anchor">{{ index + 1 }}</span></a-popover><template v-else>{{ index + 1 }}</template></td><td v-for="field in section.fields.filter(field => field.key !== 'usesLingxi')" :key="field.key" :class="reviewClass(section.key + '.' + row.id + '.' + field.key)"><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment(section.key + '.' + row.id + '.' + field.key)">{{ field.key === 'workType' ? organizationWorkType(row) : (row[field.key] || '—') }}</review-comment-label></td><td class="team-actions" @click.stop @keydown.stop><a-button type="link" @click="openRow(section.key, index)">编辑</a-button><a-button type="link" class="danger-link" @click="removeRow(section.key, index)">删除</a-button></td></tr><tr class="team-entry-row"><td>{{ draft[section.key].length + 1 }}</td><td v-for="field in section.fields.filter(field => field.key !== 'usesLingxi')" :key="field.key"></td><td class="team-actions"><a-button type="link" @click="openRow(section.key)">新增</a-button></td></tr></tbody></table></div>
      </template>
      <div v-if="isGrass" class="rich-fields"><div v-for="field in organizationFields.filter(item => item.key !== 'entrepreneurshipOverview')" :key="field.key" class="field"><label><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment('organizationBasicInfo.' + field.key)">{{ field.label }}</review-comment-label></label><rich-editor v-model="draft.organizationBasicInfo[field.key]" :label="field.label" :placeholder="isGrass && field.key === 'governanceStructure' ? '请添加结构图并通过不超过300字的描述进行说明' : isGrass && field.key === 'businessLogic' ? '请添加逻辑图并通过不超过500字的描述进行说明' : undefined" :class="{ 'rich-review-has-comment': !!reviewComment('organizationBasicInfo.' + field.key) }" /></div></div>

      <template v-if="isGrass">
        <div class="field organization-table-heading"><label>机构最高决策层</label></div>
        <div class="detail-table-wrap"><table class="detail-table grass-decision-table"><colgroup><col /><col style="width:130px" /></colgroup><thead><tr><th>机构最高决策层</th><th>选择</th></tr></thead><tbody><tr v-for="option in grassDecisionOptions" :key="option.id" :class="rowReviewClass('highestDecisionMakingBody', option)"><td><review-comment-label overlay-class-name="project-review-comment" v-if="option.id !== 'decision-body-4'" :comment="rowReviewComment('highestDecisionMakingBody', option)">{{ option.label }}</review-comment-label><a-input v-if="option.id === 'decision-body-4'" v-model="draft.decisionBodyOther" class="grass-decision-input" aria-label="其他决策层" placeholder="其他请填写" @input="selectCustomDecision" /></td><td><a-checkbox :aria-label="'选择' + option.label" :checked="draft.decisionBodySelection.includes(option.id)" @change="setDecisionSelection(option.id, $event.target.checked)" /></td></tr></tbody></table></div>
        <div class="field organization-table-heading"><label>筹资情况（机构前三年）</label></div>
        <div class="detail-table-wrap"><table class="detail-table grass-fundraising-table"><colgroup><col style="width:100px" /><col /><col style="width:180px" /><col style="width:130px" /><col style="width:130px" /></colgroup><thead><tr><th>年份</th><th>主要资助方</th><th>筹资额度（单位：元）</th><th>支撑费比例</th><th>操作</th></tr></thead><tbody><tr v-for="row in draft.organizationBasicInfo.fundraising.rows" :key="row.id" :class="rowReviewClass('organizationFundraising', row)" :role="rowReviewComment('organizationFundraising', row) ? 'button' : undefined" :tabindex="rowReviewComment('organizationFundraising', row) ? 0 : undefined" @click="openRowReview('organizationFundraising', row)" @keydown.enter.self.prevent="openRowReview('organizationFundraising', row)" @keydown.space.self.prevent="openRowReview('organizationFundraising', row)"><td><a-popover v-if="rowReviewComment('organizationFundraising', row)" :visible="rowReviewKey === 'organizationFundraising.' + row.id" trigger="click" placement="topLeft" @visibleChange="visible => changeRowReviewVisibility('organizationFundraising', row, visible)"><template slot="content"><div class="row-review-content"><p>{{ rowReviewComment('organizationFundraising', row) }}</p><a-button size="small" type="primary" @click.stop="rowReviewKey = ''">关闭</a-button></div></template><span>{{ row.year }}</span></a-popover><template v-else>{{ row.year }}</template></td><td :class="reviewClass('organizationFundraising.' + row.id + '.funders')"><a-textarea v-if="fundraisingEdit.id === row.id" v-model="fundraisingEdit.value.funders" :rows="2" placeholder="请填写主要资助方" @click.native.stop @keydown.native.stop /><template v-else>{{ row.funders }}</template></td><td :class="reviewClass('organizationFundraising.' + row.id + '.amount')"><a-input-number v-if="fundraisingEdit.id === row.id" v-model="fundraisingEdit.value.amount" :min="0" :precision="2" placeholder="请输入金额" @click.native.stop @keydown.native.stop /><template v-else>{{ money(row.amount) }}</template></td><td :class="reviewClass('organizationFundraising.' + row.id + '.supportRatio')"><a-input-number v-if="fundraisingEdit.id === row.id" v-model="fundraisingEdit.value.supportRatio" :min="0" :max="100" :precision="2" placeholder="请输入比例" @click.native.stop @keydown.native.stop /><template v-else>{{ row.supportRatio }}%</template></td><td class="team-actions" @click.stop @keydown.stop><template v-if="fundraisingEdit.id === row.id"><a-button type="link" @click="saveFundraising">保存</a-button><a-button type="link" @click="fundraisingEdit = { id: '', value: {}, error: '' }">取消</a-button></template><a-button v-else type="link" @click="editFundraising(row)">编辑</a-button></td></tr><tr><td>合计</td><td></td><td>{{ money(fundraisingTotal) }}</td><td></td><td></td></tr></tbody></table></div><p v-if="fundraisingEdit.error" class="form-error" role="alert">{{ fundraisingEdit.error }}</p>
      </template>
    </div></section>
    <section v-if="isGrass" class="panel form-section"><div class="detail-section-header"><span class="detail-section-icon green"><a-icon type="solution" /></span><div><h2>机构成长需求分析</h2><p v-if="draft.organizationDevelopment.growthNeeds.some(item => reviewComment(item.key))">请检查并修改标红的项目信息，点击信息小标题可查看具体审核意见</p></div></div><div class="project-module-content"><div class="form-fields description-grid grass-growth-fields"><div v-for="item in draft.organizationDevelopment.growthNeeds" :key="item.key" class="field full" :class="reviewClass(item.key)"><label><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment(item.key)">{{ item.title }}</review-comment-label></label><template v-if="item.key === 'organizationCoachingNeeds'"><div class="detail-table-wrap"><table class="detail-table grass-decision-table"><colgroup><col /><col style="width:130px" /></colgroup><thead><tr><th>机构层面的辅导需求</th><th>选择</th></tr></thead><tbody><tr v-for="option in grassCoachingOptions" :key="option"><td>{{ option }}</td><td><a-checkbox :aria-label="'选择' + option" :checked="draft.coachingSelection.includes(option)" @change="setCoachingSelection(option, $event.target.checked)" /></td></tr><tr><td><a-input v-model="draft.coachingOther" class="grass-decision-input" aria-label="其他辅导需求" placeholder="其他请填写" @input="selectCustomCoaching" /></td><td><a-checkbox v-model="draft.coachingOtherSelected" aria-label="选择其他辅导需求" /></td></tr></tbody></table></div></template><template v-else><a-textarea v-model="item.content" :rows="3" :max-length="item.key === 'bottleneckAnalysis' ? 500 : undefined" :placeholder="item.key === 'bottleneckAnalysis' ? '机构战略、业务、团队、资源发展的瓶颈与困惑？它的现象是什么？原因？（500字以内）' : item.key === 'priorityNeeds' ? '请在个人层面或者机构层面，各选择一个最优需求进行详细说明' : '请填写' + item.title" /></template></div></div></div></section>
 <section v-for="section in isOrganizationProject ? greenHomeDevelopmentSections : []" :key="section.key" class="panel form-section"><div class="detail-section-header"><span class="detail-section-icon green"><a-icon type="solution" /></span><div><h2>{{ section.title }}</h2><p v-if="draft.organizationDevelopment[section.key].some(item => reviewComment('organizationDevelopment.' + section.key + '.' + item.key))">请检查并修改标红的项目信息，点击信息小标题可查看具体审核意见</p></div></div><div class="project-module-content"><div class="rich-fields"><div v-for="item in draft.organizationDevelopment[section.key]" :key="item.key" class="field"><label><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment('organizationDevelopment.' + section.key + '.' + item.key)">{{ item.title }}</review-comment-label></label><rich-editor v-model="item.content" :label="item.title" :placeholder="section.key === 'plan' ? item.paragraphs.join('\n') : undefined" :class="{ 'rich-review-has-comment': !!reviewComment('organizationDevelopment.' + section.key + '.' + item.key) }" /></div></div></div></section>

    <section v-if="!isOrganizationProject" class="panel form-section"><div class="detail-section-header"><span class="detail-section-icon green"><a-icon type="read" /></span><div><h2>{{ isDonationProject ? '详细资料' : '附加信息' }}</h2><p v-if="hasAdditionalReviewComments">请检查并修改标红的项目信息，点击信息小标题可查看具体审核意见</p></div></div><div class="project-module-content"><div class="rich-fields"><div v-for="field in richFields" :key="field.key" class="field"><label><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment(field.key)">{{ field.label }}</review-comment-label></label><rich-editor v-model="draft[field.key]" :label="field.label" :placeholder="field.placeholder" :class="{ 'rich-review-has-comment': !!reviewComment(field.key) }" /></div></div></div></section>

    <section v-if="!isOrganizationProject" id="form-areas" class="panel form-section area-section"><div class="detail-section-header"><span class="detail-section-icon cyan"><a-icon type="environment" /></span><div><h2>项目实施区域</h2><p v-if="hasAreaReviewComments">请检查并修改标红的项目信息，点击行任意位置可查看具体审核意见</p></div></div><div class="project-module-content">
      <div class="detail-table-wrap area-entry-wrap"><table class="detail-table area-entry-table"><thead><tr><th class="index-col">序号</th><th>省 / 直辖市</th><th>地级市 / 直辖市区</th><th>县 / 行政区</th><th class="action-col">操作</th></tr></thead><tbody><tr v-for="(row, index) in draft.areas" :key="row.id" :class="rowReviewClass('areas', row)" :role="rowReviewComment('areas', row) ? 'button' : undefined" :tabindex="rowReviewComment('areas', row) ? 0 : undefined" @click="openRowReview('areas', row)" @keydown.enter.prevent="openRowReview('areas', row)" @keydown.space.prevent="openRowReview('areas', row)"><td><a-popover v-if="rowReviewComment('areas', row)" :visible="rowReviewKey === 'areas.' + row.id" trigger="click" placement="topLeft" @visibleChange="visible => changeRowReviewVisibility('areas', row, visible)"><template slot="content"><div class="row-review-content"><div><a-icon type="exclamation-circle" theme="filled" /><p>{{ rowReviewComment('areas', row) }}</p></div><a-button size="small" type="primary" @click.stop="rowReviewKey = ''">关闭</a-button></div></template><span class="row-review-anchor">{{ index + 1 }}</span></a-popover><template v-else>{{ index + 1 }}</template></td><td :class="reviewClass('areas.' + row.id + '.province')"><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment('areas.' + row.id + '.province')">{{ row.province }}</review-comment-label></td><td :class="reviewClass('areas.' + row.id + '.city')"><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment('areas.' + row.id + '.city')">{{ row.city === '全部' ? '' : row.city }}</review-comment-label></td><td :class="reviewClass('areas.' + row.id + '.district')"><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment('areas.' + row.id + '.district')">{{ row.city === '全部' || row.district === '全部' ? '' : row.district }}</review-comment-label></td><td class="area-actions" @click.stop @keydown.stop><a-button type="link" class="danger-link" @click="removeRow('areas', index)">删除</a-button></td></tr><tr class="area-entry-row"><td>{{ draft.areas.length + 1 }}</td><td></td><td></td><td></td><td class="area-actions"><a-button type="link" @click="openAreaPicker">新增</a-button></td></tr></tbody></table></div>
    </div></section>

    <section v-for="section in tableSections.filter(section => !isOrganizationProject && section.key === 'team')" :key="section.key" :id="'form-' + section.key" class="panel form-section team-section"><div class="detail-section-header"><span class="detail-section-icon" :class="section.tone"><a-icon :type="section.icon" /></span><div><h2>{{ section.title }}</h2><p v-if="hasTeamReviewComments">请检查并修改标红的项目信息，点击信息小标题或行任意位置可查看具体审核意见</p></div></div><div class="project-module-content">
      <div class="detail-table-wrap"><table class="detail-table team-table team-entry-table"><colgroup><col class="team-col-index" /><col class="team-col-name" /><col class="team-col-role" /><col /><col v-if="isOrganizationProject" /><col class="team-col-actions" /></colgroup><thead><tr><th>序号</th><th v-for="field in section.fields" :key="field.key">{{ field.label }}</th><th>操作</th></tr></thead><tbody><tr v-for="(row, index) in draft[section.key]" :key="row.id" :class="rowReviewClass(section.key, row)" :role="rowReviewComment(section.key, row) ? 'button' : undefined" :tabindex="rowReviewComment(section.key, row) ? 0 : undefined" @click="openRowReview(section.key, row)" @keydown.enter.prevent="openRowReview(section.key, row)" @keydown.space.prevent="openRowReview(section.key, row)"><td><a-popover v-if="rowReviewComment(section.key, row)" :visible="rowReviewKey === section.key + '.' + row.id" trigger="click" placement="topLeft" @visibleChange="visible => changeRowReviewVisibility(section.key, row, visible)"><template slot="content"><div class="row-review-content"><div><a-icon type="exclamation-circle" theme="filled" /><p>{{ rowReviewComment(section.key, row) }}</p></div><a-button size="small" type="primary" @click.stop="rowReviewKey = ''">关闭</a-button></div></template><span class="row-review-anchor">{{ index + 1 }}</span></a-popover><template v-else>{{ index + 1 }}</template></td><td v-for="field in section.fields" :key="field.key" :class="reviewClass(section.key + '.' + row.id + '.' + field.key)"><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment(section.key + '.' + row.id + '.' + field.key)">{{ row[field.key] || '—' }}</review-comment-label></td><td class="team-actions" @click.stop @keydown.stop><a-button type="link" @click="openRow(section.key, index)">编辑</a-button><a-button type="link" class="danger-link" @click="removeRow(section.key, index)">删除</a-button></td></tr><tr class="team-entry-row"><td>{{ draft[section.key].length + 1 }}</td><td v-for="field in section.fields" :key="field.key"></td><td class="team-actions"><a-button type="link" @click="openRow(section.key)">新增</a-button></td></tr></tbody></table></div>
      <div v-if="section.key === 'team'" class="team-experience field"><label><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment('experience')">团队或成员项目管理执行经验</review-comment-label></label><rich-editor v-model="draft.experience" label="团队或成员项目管理执行经验" :class="{ 'rich-review-has-comment': !!reviewComment('experience') }" /></div>
    </div></section>

    <section id="form-outputs" class="panel form-section"><div class="detail-section-header"><span class="detail-section-icon orange"><a-icon type="project" /></span><div><h2>{{ isOrganizationProject ? '机构发展衡量指标及活动' : '项目产出 / 活动' }}</h2><p v-if="hasOutputReviewComments">请检查并修改标红的产出或活动内容，点击产出行或活动表任意位置可查看具体审核意见</p></div></div><div class="project-module-content">
      <div class="outputs-body"><a-empty v-if="!draft.outputs.length" class="output-empty-add" description="点击添加产出" role="button" tabindex="0" @click="openOutput()" @keydown.enter.native.prevent="openOutput()" @keydown.space.native.prevent="openOutput()" /><article v-for="(output, index) in draft.outputs" :key="output.id" class="output-block form-output"><a-popover :visible="!!rowReviewComment('outputs', output) && rowReviewKey === 'outputs.' + output.id" trigger="click" placement="topLeft" @visibleChange="visible => changeRowReviewVisibility('outputs', output, visible)"><template slot="content"><div class="row-review-content"><div><a-icon type="exclamation-circle" theme="filled" /><p>{{ rowReviewComment('outputs', output) }}</p></div><a-button size="small" type="primary" @click.stop="rowReviewKey = ''">关闭</a-button></div></template><div class="output-title" :class="{ 'review-has-comment': !!rowReviewComment('outputs', output), 'output-review-trigger': !!rowReviewComment('outputs', output) }" :role="rowReviewComment('outputs', output) ? 'button' : undefined" :tabindex="rowReviewComment('outputs', output) ? 0 : undefined" @click="openRowReview('outputs', output)" @keydown.enter.self.prevent="openRowReview('outputs', output)" @keydown.space.self.prevent="openRowReview('outputs', output)"><span>产出 {{ index + 1 }}</span><strong>{{ output.name }}</strong><div class="row-actions" @click.stop @keydown.stop><a-button type="link" @click="openOutput(index)">编辑</a-button><a-button type="link" class="danger-link" @click="removeRow('outputs', index)">删除</a-button></div></div></a-popover><div class="output-standard"><span>产出衡量标准</span><div><p v-for="(paragraph, paragraphIndex) in output.standard.split('\n')" :key="paragraphIndex">{{ paragraph }}</p></div></div>
        <a-popover v-for="(activity, activityIndex) in output.activities" :key="activity.id" :visible="!!rowReviewComment('activities', activity) && rowReviewKey === 'activities.' + activity.id" trigger="click" placement="topLeft" @visibleChange="visible => changeRowReviewVisibility('activities', activity, visible)"><template slot="content"><div class="row-review-content"><div><a-icon type="exclamation-circle" theme="filled" /><p>{{ rowReviewComment('activities', activity) }}</p></div><a-button size="small" type="primary" @click.stop="rowReviewKey = ''">关闭</a-button></div></template><div class="activity-card form-activity" :class="{ 'review-has-comment': !!rowReviewComment('activities', activity), 'output-review-trigger': !!rowReviewComment('activities', activity) }" :role="rowReviewComment('activities', activity) ? 'button' : undefined" :tabindex="rowReviewComment('activities', activity) ? 0 : undefined" @click="openRowReview('activities', activity)" @keydown.enter.self.prevent="openRowReview('activities', activity)" @keydown.space.self.prevent="openRowReview('activities', activity)"><div><span>活动 {{ index + 1 }}.{{ activityIndex + 1 }}</span><strong>{{ activity.name }}</strong><div class="row-actions" @click.stop @keydown.stop><a-button type="link" @click="openActivity(index, activityIndex)">编辑</a-button><a-button type="link" class="danger-link" @click="removeActivity(index, activityIndex)">删除</a-button></div></div><dl><div><dt>活动时间</dt><dd>{{ activity.start }} 至 {{ activity.end }}</dd></div><div><dt>活动地点</dt><dd>{{ activity.location }}</dd></div><div><dt>执行人员</dt><dd>{{ activity.people }}</dd></div></dl><p>{{ activity.content }}</p></div></a-popover>
        <a-button class="add-activity" type="dashed" icon="plus" @click="openActivity(index)">增加活动</a-button></article><a-button v-if="draft.outputs.length" class="add-output" type="dashed" icon="plus" @click="openOutput()">增加产出</a-button></div>
    </div></section>

    <section v-if="!isDonationProject" class="panel form-section"><div class="detail-section-header"><span class="detail-section-icon red"><a-icon type="safety-certificate" /></span><div><h2>项目管理计划</h2><p v-if="hasManagementReviewComments">请检查并修改标红的项目信息，点击行任意位置可查看具体审核意见</p></div></div><div class="project-module-content"><div v-for="section in tableSections.filter(section => isOrganizationProject ? section.key === 'risks' : ['stakeholders', 'risks', 'monitoring'].includes(section.key))" :key="section.key" class="management-section"><div class="field organization-table-heading"><label>{{ section.title }}</label></div><div class="detail-table-wrap management-table-wrap"><table class="detail-table management-entry-table" :class="{ 'stakeholder-table': section.key === 'stakeholders', 'risk-table': section.key === 'risks', 'monitoring-table': section.key === 'monitoring' }"><colgroup><col class="management-col-index" /><col v-for="field in section.fields" :key="field.key" :class="{ 'stakeholder-col-party': section.key === 'stakeholders' && field.key === 'party', 'stakeholder-col-interest': section.key === 'stakeholders' && field.key === 'interest', 'stakeholder-col-impact': section.key === 'stakeholders' && field.key === 'impact', 'management-risk-level-col': section.key === 'risks' && field.key === 'likelihood' }" /><col class="management-col-actions" /></colgroup><thead><tr><th>序号</th><th v-for="field in section.fields" :key="field.key">{{ section.key === 'risks' && field.key === 'likelihood' ? '可能性' : field.label }}</th><th>操作</th></tr></thead><tbody><tr v-for="(row, index) in draft[section.key]" :key="row.id" :class="rowReviewClass(section.key, row)" :role="rowReviewComment(section.key, row) ? 'button' : undefined" :tabindex="rowReviewComment(section.key, row) ? 0 : undefined" @click="openRowReview(section.key, row)" @keydown.enter.prevent="openRowReview(section.key, row)" @keydown.space.prevent="openRowReview(section.key, row)"><td><a-popover v-if="rowReviewComment(section.key, row)" :visible="rowReviewKey === section.key + '.' + row.id" trigger="click" placement="topLeft" @visibleChange="visible => changeRowReviewVisibility(section.key, row, visible)"><template slot="content"><div class="row-review-content"><div><a-icon type="exclamation-circle" theme="filled" /><p>{{ rowReviewComment(section.key, row) }}</p></div><a-button size="small" type="primary" @click.stop="rowReviewKey = ''">关闭</a-button></div></template><span class="row-review-anchor">{{ index + 1 }}</span></a-popover><template v-else>{{ index + 1 }}</template></td><td v-for="field in section.fields" :key="field.key" :class="reviewClass(section.key + '.' + row.id + '.' + field.key)"><review-comment-label overlay-class-name="project-review-comment" :comment="reviewComment(section.key + '.' + row.id + '.' + field.key)"><span v-if="section.key === 'stakeholders' && field.key === 'impact'" :class="{ 'positive-tag': row.impact === '积极', 'negative-tag': row.impact === '消极' }">{{ row.impact }}</span><template v-else>{{ section.key === 'risks' && field.key === 'affectedActivities' ? riskTargetLabel(row) : row[field.key] }}</template></review-comment-label></td><td class="management-actions" @click.stop @keydown.stop><a-button type="link" @click="openRow(section.key, index)">编辑</a-button><a-button type="link" class="danger-link" @click="removeRow(section.key, index)">删除</a-button></td></tr><tr class="management-entry-row"><td>{{ draft[section.key].length + 1 }}</td><td v-for="field in section.fields" :key="field.key"></td><td class="management-actions"><a-button type="link" @click="openRow(section.key)">新增</a-button></td></tr></tbody></table></div></div></div></section>

        <section id="form-budget" class="panel form-section budget-section"><div class="detail-section-header"><span class="detail-section-icon gold"><a-icon type="fund" /></span><div><h2>{{ isDonationProject ? '在线预算表' : '预算表' }}</h2></div></div><div class="project-module-content"><project-budget-editor :donation-project="isDonationProject" :hide-cost-type-analysis="isOrganizationProject" :agreement-status="monthlyAgreementStatus" :waiting-for-see="waitingForSee" v-model="draft.budget" :project-name="draft.name" @open="openBudget" /></div></section>

    <section v-if="!isOrganizationProject" class="panel form-section attachment-section"><div class="detail-section-header"><span class="detail-section-icon blue"><a-icon type="paper-clip" /></span><div><h2>附件</h2></div></div><div class="project-module-content"><a-empty v-if="!draft.attachments.length" class="output-empty-add attachment-empty-add" description="点击添加附件" role="button" tabindex="0" @click="openAttachmentPicker" @keydown.enter.native.prevent="openAttachmentPicker" @keydown.space.native.prevent="openAttachmentPicker" /><template v-else><div class="attachment-list form-attachment-list"><div v-for="file in draft.attachments" :key="file.id"><div><strong>{{ file.name }}</strong><span>{{ file.category }} · {{ file.example ? '示例文件' : formatSize(file.size) }} · {{ file.time }}</span></div><a-button type="link" @click="previewAttachment(file)">预览</a-button><a-button type="link" @click="downloadAttachment(file)">下载</a-button><a-button type="link" class="danger-link" @click="removeAttachment(file)">删除</a-button></div></div><a-button class="add-more-attachment" type="dashed" icon="plus" @click="openAttachmentPicker">添加更多附件</a-button></template></div></section>

    <section v-if="draft.auditHistory.length" class="panel form-section">
      <div class="detail-section-header"><span class="detail-section-icon gray"><a-icon type="history" /></span><div><h2>审核信息</h2></div></div><div class="project-module-content">
      <a-timeline class="audit-timeline">
        <a-timeline-item v-for="entry in draft.auditHistory" :key="entry.id" color="blue">
          <div class="audit-entry"><strong>审核结果：{{ entry.result }}</strong><div class="audit-result-row"><span class="audit-info-chip audit-time">{{ entry.time }} · {{ entry.reviewer || entry.account }}</span></div><div v-if="entry.remark" class="audit-result-details"><p><b>审核备注：</b>{{ entry.remark }}</p></div></div>
        </a-timeline-item>
      </a-timeline>
    </div></section>

    <footer class="form-footer">
      <span><a-icon type="info-circle" /> {{ dirty ? '填写内容尚未保存' : draft.savedAt ? '草稿内容已保留' : '请填写项目信息，可随时存为草稿' }}</span>
      <div>
        <a-button @click="goBack">取消</a-button>
        <a-button v-if="isNewMonthlyDraftExample" type="primary" icon="save" :disabled="uploading > 0" @click="saveAndRemind">保存草稿并提醒SEE填写</a-button>
        <a-button v-else icon="save" :disabled="uploading > 0" @click="save">存为草稿</a-button>
        <a-button v-if="!isNewMonthlyDraftExample && !waitingForSee" type="primary" :class="{ 'revision-progress-submit': revisionMode === 'with-progress' }" :disabled="uploading > 0" @click="submit">{{ submitLabel }}</a-button>
      </div>
    </footer>

    <a-modal v-model="modal.visible" wrap-class-name="standard-form-modal standard-edit-scope standard-edit-modal" :title="modal.title" :width="modal.kind === 'team' || modal.kind === 'organizationMembers' || modal.kind === 'output' || modal.kind === 'activity' || modal.kind === 'stakeholders' || modal.kind === 'monitoring' || modal.kind === 'risks' ? 550 : 620" :mask-closable="false" :keyboard="false" :body-style="{ maxHeight: '65vh', overflowY: 'auto' }">
      <div v-if="modal.kind === 'team' || modal.kind === 'organizationMembers'" class="area-picker team-picker" :class="{ 'organization-member-picker': modal.kind === 'organizationMembers' }"><div v-for="field in modal.fields" :key="field.key" class="area-picker-row"><label :for="'dialog-team-' + field.key">{{ field.label }}</label><a-select dropdown-class-name="standard-edit-dropdown" v-if="field.options" :id="'dialog-team-' + field.key" v-model="modal.value[field.key]" placeholder="请选择"><a-select-option v-for="option in field.options" :key="option">{{ option }}</a-select-option></a-select><a-textarea v-else-if="field.type === 'textarea'" :id="'dialog-team-' + field.key" v-model="modal.value[field.key]" :rows="3" :placeholder="'请填写' + field.label" /><a-input v-else :id="'dialog-team-' + field.key" v-model="modal.value[field.key]" :placeholder="'请填写' + field.label" /></div><p v-if="modal.error" class="form-error" role="alert">{{ modal.error }}</p></div>
      <div v-else class="modal-form" :class="{ 'output-modal-form': modal.kind === 'output', 'compact-modal-form': modal.kind === 'stakeholders' || modal.kind === 'monitoring', 'area-standard-modal-form': modal.kind === 'risks' || modal.kind === 'activity' || modal.kind === 'areas' }"><div v-for="field in modal.fields" v-if="field.key !== 'end'" :key="field.key" class="modal-field" :class="{ 'activity-divider': field.key === 'name' && modal.kind === 'output', 'activity-modal-field': modal.kind === 'activity', 'has-field-error': ['output', 'activity'].includes(modal.kind) && !!modalFieldErrors[field.key] }"><label :for="'dialog-' + field.key">{{ field.key === 'start' ? '开展时间' : field.label }}</label>
        <div v-if="modal.kind === 'risks' && field.key === 'affectedActivities'" class="risk-target-input">
          <a-tree-select id="dialog-affectedActivities" v-model="riskTargetSelection" class="risk-target-tree" :tree-data="riskTargetTree" :dropdown-match-select-width="true" tree-default-expand-all :show-search="false" dropdown-class-name="standard-edit-dropdown risk-target-tree-dropdown" :dropdown-style="{ maxHeight: '320px', overflowY: 'auto', overflowX: 'hidden' }" placeholder="请选择" @change="changeRiskTarget" />
          <a-textarea v-if="riskTargetSelection === 'other'" v-model="modal.value.affectedActivities" :rows="3" aria-label="自定义风险影响的目标或活动" placeholder="请填写风险影响的目标或活动" />
        </div>
        <a-select dropdown-class-name="standard-edit-dropdown" v-else-if="field.key === 'people'" :id="'dialog-' + field.key" v-model="modal.value[field.key]" class="people-select" :show-arrow="true" :max-tag-count="0" :max-tag-placeholder="(modal.value[field.key] || []).join('、')" mode="multiple" :disabled="!teamMemberOptions.length" :placeholder="activityPeoplePlaceholder"><a-select-option v-for="name in teamMemberOptions" :key="name" :value="name">{{ name }}</a-select-option></a-select>
        <a-select dropdown-class-name="standard-edit-dropdown" v-else-if="field.options" :id="'dialog-' + field.key" v-model="modal.value[field.key]" placeholder="请选择"><a-select-option v-for="option in field.options" :key="option">{{ option }}</a-select-option></a-select>
        <project-month-range v-else-if="field.key === 'start'" :start.sync="modal.value.start" :end.sync="modal.value.end" />
        <a-auto-complete dropdown-class-name="standard-edit-dropdown" v-else-if="field.key === 'province'" :id="'dialog-' + field.key" v-model="modal.value[field.key]" :data-source="provinces" :filter-option="filterOption" placeholder="请选择或输入省 / 直辖市" @change="resetRegion" />
        <a-input v-else-if="field.key === 'city' || field.key === 'district'" :id="'dialog-' + field.key" v-model="modal.value[field.key]" :disabled="modal.value.province === '全国'" :placeholder="'请填写' + field.label + '（可留空）'" />
        <a-textarea v-else-if="field.type === 'textarea'" :id="'dialog-' + field.key" v-model="modal.value[field.key]" :rows="field.rows || 3" :placeholder="'请填写' + field.label" />
        <a-input v-else :id="'dialog-' + field.key" v-model="modal.value[field.key]" :placeholder="'请填写' + field.label" />
      <p v-if="['output', 'activity'].includes(modal.kind) && modalFieldErrors[field.key]" class="form-error modal-field-error" role="alert">{{ modalFieldErrors[field.key] }}</p></div></div><p v-if="modal.error && !['team', 'organizationMembers', 'output', 'activity'].includes(modal.kind)" class="form-error" role="alert">{{ modal.error }}</p><template slot="footer"><a-button @click="modal.visible = false">{{ modal.kind === 'team' || (modal.kind === 'organizationMembers' && modal.index < 0) ? '关闭' : '取消' }}</a-button><a-button type="primary" @click="confirmModal">{{ modal.kind === 'team' || modal.kind === 'organizationMembers' ? (modal.index < 0 ? '添加' : '保存') : '确定' }}</a-button></template>
    </a-modal>

    <a-modal v-model="areaVisible" wrap-class-name="standard-form-modal standard-edit-scope standard-edit-modal" title="项目实施区域" :width="550" :mask-closable="false" :keyboard="false" ok-text="确定" cancel-text="关闭" @ok="confirmArea"><div class="area-picker"><div class="area-picker-row"><label>省 / 直辖市</label><a-select dropdown-class-name="standard-edit-dropdown" v-model="areaSelection.province" placeholder="请选择" @change="changeAreaProvince"><a-select-option v-for="option in regionOptions" :key="option.value" :value="option.value">{{ option.label }}</a-select-option></a-select></div><div class="area-picker-row"><label>地级市 / 直辖市区</label><a-select dropdown-class-name="standard-edit-dropdown" v-model="areaSelection.city" :disabled="!areaSelection.province" placeholder="请选择" @change="changeAreaCity"><a-select-option v-for="option in areaCityOptions" :key="option.value" :value="option.value">{{ option.label }}</a-select-option></a-select></div><div class="area-picker-row"><label>县 / 行政区</label><a-select dropdown-class-name="standard-edit-dropdown" v-model="areaSelection.district" :disabled="!areaSelection.city || areaSelection.city === '全部'" placeholder="请选择"><a-select-option v-for="option in areaDistrictOptions" :key="option.value" :value="option.value">{{ option.label }}</a-select-option></a-select></div><p v-if="areaError" class="form-error" role="alert">{{ areaError }}</p></div></a-modal>

    <a-modal v-model="thirdVisible" title="编辑第三方名单" wrap-class-name="standard-form-modal standard-edit-scope standard-edit-modal" :width="550" :mask-closable="false" :keyboard="false" :body-style="{ maxHeight: '65vh', overflowY: 'auto' }" @ok="confirmThirdParties" ok-text="确定" cancel-text="取消">
      <div class="third-picker">
        <div class="detail-table-wrap third-selection-wrap"><table class="detail-table third-selection-table"><colgroup><col /><col style="width:65px" /></colgroup><thead><tr><th>第三方</th><th>操作</th></tr></thead><tbody><tr v-for="(name, index) in thirdDraft" :key="name"><td>{{ name }}</td><td><button type="button" class="third-delete-text" :aria-label="'删除' + name" @click="thirdDraft.splice(index, 1)">删除</button></td></tr><tr v-if="!thirdDraft.length"><td colspan="2" class="third-selection-empty">可搜索并添加第三方</td></tr></tbody></table></div>
        <a-input-search v-model="thirdQuery" aria-label="搜索第三方机构" placeholder="请输入机构名称" enter-button="搜索" @search="thirdSearch = thirdQuery.trim()" />
        <div v-if="thirdSearch" class="third-results"><div v-for="name in thirdResults" :key="name"><span>{{ name }}</span><button type="button" class="third-add-text" :disabled="thirdDraft.includes(name)" :aria-label="'添加' + name" @click="thirdDraft.push(name)">添加</button></div></div>
      </div>
    </a-modal>
    <a-modal v-model="attachmentVisible" wrap-class-name="standard-form-modal standard-edit-scope standard-edit-modal" title="添加附件" :width="550" :mask-closable="false" :keyboard="false" :confirm-loading="uploading > 0" ok-text="上传" cancel-text="取消" @ok="confirmAttachment" @afterClose="resetAttachmentPicker"><div class="area-picker attachment-picker"><div class="area-picker-row"><label for="attachment-category">附件类型</label><a-select dropdown-class-name="standard-edit-dropdown" id="attachment-category" v-model="attachmentDraft.category" placeholder="请选择附件类型"><a-select-option v-for="category in attachmentCategories" :key="category" :value="category">{{ category }}</a-select-option></a-select></div><div class="area-picker-row"><label>选择文件</label><div class="attachment-file-picker"><a-upload :before-upload="selectAttachment" :show-upload-list="false" accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"><a-button icon="upload">选择文件</a-button></a-upload><span v-if="attachmentDraft.file">{{ attachmentDraft.file.name }}</span></div></div><p v-if="attachmentDraft.error" class="form-error" role="alert">{{ attachmentDraft.error }}</p></div></a-modal>
    <a-modal v-model="previewVisible" :title="previewName" :width="960" :mask-closable="false" :footer="null" @afterClose="clearPreview"><img v-if="previewType === 'image'" :src="previewUrl" :alt="previewName" class="attachment-preview-image" /><iframe v-else-if="previewType === 'pdf'" :src="previewUrl" :title="previewName" class="attachment-preview-pdf"></iframe><p v-else>此格式请下载后使用对应办公软件查看。</p></a-modal>
  </section>
</template>

<script>
import { createRegionOptions, regionFieldOptions, regionPathComplete } from '../utils/administrative-regions'
import { isDonationDraftExample, createOneTimeDonationDraft, loadOneTimeDonationDraft, saveOneTimeDonationDraft, donationOrganization, monthlyDonationOrganization, donationPlatformOptions } from '../mock/one-time-donation-project-draft'
import greenHomeDetail from '../mock/project-green-home-detail.json'
import { createGrassDraft, loadGrassDraft, saveGrassDraft, grassDecisionOptions, grassCoachingOptions } from '../mock/grass-project-draft'
import { createGreenHomeDraft, loadGreenHomeDraft, saveGreenHomeDraft } from '../mock/green-home-project-draft'
import ReviewCommentLabel from '../components/ReviewCommentLabel.vue'
import ProjectBudgetEditor from '../components/ProjectBudgetEditor.vue'
import datePickerZhCN from 'ant-design-vue/es/date-picker/locale/zh_CN'
import { budgetKey, prepareBudgetContext, readBudgetContext, readSavedBudget, clearBudgetContext, saveProjectBudget, normalizeBudget, readSeeAgreementAmounts, readAgreementExampleAmounts, followsMonthlySeeAgreement } from '../utils/project-budget'
import { createDraft, loadDraft, saveDraft, createDashboardDraft, clone, money, uppercaseMoney, budgetTotal, roundMoney, draftFile } from '../mock/project-drafts'

// 只保留编辑器提供的基础排版，粘贴内容不携带外部 HTML、脚本或样式。
function cleanRichText (html) {
  const source = document.createElement('div'); source.innerHTML = html
  const allowed = ['P', 'DIV', 'BR', 'B', 'STRONG', 'I', 'EM', 'U', 'UL', 'OL', 'LI', 'TABLE', 'TBODY', 'TR', 'TD', 'TH', 'IMG']
  Array.from(source.querySelectorAll('*')).reverse().forEach(element => {
    if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT'].includes(element.tagName)) element.remove()
    else if (!allowed.includes(element.tagName)) element.replaceWith(...element.childNodes)
    else if (element.tagName === 'IMG') {
      if (!/^data:image\/(png|jpeg|gif|webp);base64,/i.test(element.getAttribute('src') || '') && !['/assets/grass-governance-example.svg', '/assets/project-suosuo.png'].includes(element.getAttribute('src'))) element.remove()
      else Array.from(element.attributes).forEach(attribute => { if (!['src', 'alt'].includes(attribute.name)) element.removeAttribute(attribute.name) })
    } else Array.from(element.attributes).forEach(attribute => element.removeAttribute(attribute.name))
  })
  return source.innerHTML
}
// Compare JSON draft fields without allocating a full JSON string on every keystroke.
function sameDraftValue (value, saved) {
  if (value === saved) return true
  if (!value || !saved || typeof value !== 'object' || typeof saved !== 'object') return false
  if (Array.isArray(value) !== Array.isArray(saved)) return false
  const keys = Object.keys(value)
  const savedKeys = Object.keys(saved)
  return keys.length === savedKeys.length && keys.every(key => Object.prototype.hasOwnProperty.call(saved, key) && sameDraftValue(value[key], saved[key]))
}
const RichEditor = {
  props: ['value', 'label', 'placeholder'],
  data () { return { composing: false, lastEmittedValue: null, lastInputHtml: null } },
  mounted () { this.$refs.editor.innerHTML = cleanRichText(this.value || '') },
  watch: {
    value (value) {
      if (this.composing || value === this.lastEmittedValue) return
      const editor = this.$refs.editor
      if (editor.innerHTML !== (value || '')) editor.innerHTML = cleanRichText(value || '')
      this.lastInputHtml = null
      this.lastEmittedValue = null
    }
  },
  methods: {
    update (event) {
      if (this.composing || (event && event.isComposing)) return
      const editor = this.$refs.editor
      const html = editor.innerHTML
      if (html === this.lastInputHtml) return
      this.lastInputHtml = html
      const value = editor.textContent.trim() || editor.querySelector('table,img') ? cleanRichText(html) : ''
      this.lastEmittedValue = value
      if (value !== this.value) this.$emit('input', value)
    },
    compositionStart () { this.composing = true },
    compositionEnd () { this.composing = false; this.update() },
    command (command) { this.$refs.editor.focus(); document.execCommand(command, false, null); this.update() },
    paste (event) {
      event.preventDefault()
      const clipboard = event.clipboardData
      if (!clipboard) return
      const images = Array.from(clipboard.items || []).filter(item => item.kind === 'file' && /^image\//i.test(item.type)).map(item => item.getAsFile()).filter(Boolean)
      if (images.length) { this.insertImages(images); return }
      document.execCommand('insertText', false, clipboard.getData('text/plain')); this.update()
    },
    chooseImage () { this.$refs.imageInput.click() },
    insertImage (event) {
      const file = event.target.files[0]; event.target.value = ''
      if (file) this.insertImages([file])
    },
    async insertImages (files) {
      const editor = this.$refs.editor
      const selection = window.getSelection()
      const range = selection.rangeCount && editor.contains(selection.getRangeAt(0).commonAncestorContainer) ? selection.getRangeAt(0).cloneRange() : null
      const fragments = []
      for (const file of files) {
        if (!/^image\/(png|jpeg|gif|webp)$/i.test(file.type) || file.size > 1024 * 1024) { this.$message.error('请选择 1 MB 以内的 PNG、JPG、GIF 或 WebP 图片'); continue }
        try {
          const data = await new Promise((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = () => resolve(reader.result)
            reader.onerror = reject
            reader.onabort = reject
            reader.readAsDataURL(file)
          })
          fragments.push(`<img src="${data}" alt="${(file.name || '粘贴图片').replace(/["<>]/g, '')}"><p><br></p>`)
        } catch (error) { this.$message.error('图片读取失败，请重试') }
      }
      if (!fragments.length || this.$refs.editor !== editor) return
      editor.focus()
      if (range && editor.contains(range.commonAncestorContainer)) { selection.removeAllRanges(); selection.addRange(range) }
      document.execCommand('insertHTML', false, fragments.join('')); this.update()
    }
  },
  render (h) {
    const actions = [['bold', 'B', '加粗'], ['italic', 'I', '斜体'], ['underline', 'U', '下划线'], ['insertUnorderedList', '• 列表', '无序列表'], ['insertOrderedList', '1. 列表', '有序列表'], ['removeFormat', '清除格式', '清除格式']]
    const toolbar = actions.map(([command, text, label]) => h('button', { attrs: { type: 'button', title: label, 'aria-label': this.label + '：' + label }, on: { mousedown: event => event.preventDefault(), click: () => this.command(command) } }, text))
    toolbar.push(h('button', { attrs: { type: 'button', title: '插入图片', 'aria-label': this.label + '：插入图片' }, on: { mousedown: event => event.preventDefault(), click: this.chooseImage } }, '图片'))
    return h('div', { class: 'rich-editor' }, [h('div', { class: 'rich-toolbar' }, toolbar), h('input', { ref: 'imageInput', class: 'rich-image-input', attrs: { type: 'file', accept: 'image/png,image/jpeg,image/gif,image/webp', 'aria-label': this.label + '：选择图片' }, on: { change: this.insertImage } }), h('div', { ref: 'editor', class: 'rich-editable', attrs: { contenteditable: 'true', role: 'textbox', 'aria-label': this.label, 'aria-multiline': 'true', 'data-placeholder': this.placeholder || ('请填写' + this.label) }, on: { input: this.update, compositionstart: this.compositionStart, compositionend: this.compositionEnd, paste: this.paste, drop: event => event.preventDefault() } })])
  }
}
// 普通项目与次捐共用的基础控件，仅负责展示和回传输入。
const ProjectDateRange = {
  functional: true,
  props: { start: String, end: String, label: { type: String, default: '执行' } },
  render (h, { props, listeners }) {
    const input = (key, title) => h('a-date-picker', {
      class: 'execution-date-picker',
      attrs: { 'aria-label': props.label + title + '日期' },
      props: {
        value: props[key] || null,
        valueFormat: 'YYYY-MM-DD',
        format: 'YYYY-MM-DD',
        placeholder: '请选择' + title + '日期',
        locale: { ...datePickerZhCN, lang: { ...datePickerZhCN.lang, monthFormat: 'M月' } },
        monthCellContentRender: value => value.format('M月'),
        dropdownClassName: 'project-execution-calendar'
      },
      on: {
        change: value => listeners['update:' + key](value || '')
      }
    })
    return h('div', { class: 'date-pair' }, [input('start', '开始'), h('span', '至'), input('end', '结束')])
  }
}
const ProjectMonthRange = {
  functional: true,
  props: { start: String, end: String },
  render (h, { props, listeners }) {
    const input = (key, title) => h('a-month-picker', {
      attrs: { id: 'dialog-' + key, 'aria-label': '开展' + title + '月份' },
      props: {
        value: props[key] || null,
        valueFormat: 'YYYY-MM',
        format: 'YYYY-MM',
        placeholder: '请选择' + title + '月份',
        locale: datePickerZhCN,
        monthCellContentRender: value => value.format('M月'),
        dropdownClassName: 'project-execution-calendar'
      },
      on: { change: value => listeners['update:' + key](value || '') }
    })
    return h('div', { class: 'activity-period-inputs' }, [input('start', '开始'), h('span', '至'), input('end', '结束')])
  }
}
const ProjectThirdParties = {
  functional: true,
  props: { value: { type: Array, required: true }, expanded: Boolean, id: String, placeholder: { type: String, default: '非必填，如有请选择参与的第三方机构' } },
  render (h, { props, listeners }) {
    return h('button', {
      class: ['third-parties', 'third-parties-trigger'],
      attrs: { id: props.id, type: 'button', 'aria-haspopup': 'dialog', 'aria-expanded': props.expanded },
      on: { click: listeners.click }
    }, [h('span', { class: { 'empty-hint': !props.value.length } }, props.value.length ? props.value.join('、') : props.placeholder), h('a-icon', { props: { type: 'down' } })])
  }
}
const ProjectBinaryChoice = {
  functional: true,
  props: ['value', 'id'],
  render (h, { props, listeners }) {
    return h('a-radio-group', { class: 'binary-choice', attrs: { id: props.id }, props: { value: props.value }, on: { change: event => listeners.input(event.target.value) } }, ['否', '是'].map(value => h('a-radio', { props: { value } }, value)))
  }
}
const ProjectAmountInput = {
  functional: true,
  props: ['value', 'label', 'id'],
  render (h, { props, listeners }) {
    return h('div', { class: 'amount-input' }, [h('a-input-number', {
      attrs: { id: props.id, 'aria-label': props.label },
      props: { value: props.value, min: 0, max: 1000000000, precision: 2, placeholder: '请输入' + props.label },
      on: { change: listeners.input }
    }), h('span', { class: 'amount-unit-outside' }, '元')])
  }
}
// 月捐原型中基本信息以外的填写指引同样适用于次捐。
const donationPlanGuidance = [
  '请机构根据自身情况具体制定，北京市企业家环保基金会将会对您的传播筹款计划进行评估：',
  '1、传播资源：公众号（机构/其他大号）、媒体资源、微博等传播渠道；',
  '2、传播筹款推广活动：线上/线下活动策划及推广计划；',
  '3、传播筹款人群：项目所能发动的劝募人群、志愿者团队等；',
  '4、其他筹款传播资源。'
].join('\n')
const textField = (key, label, type = 'textarea', extra = {}) => ({ key, label, type, ...extra })
function outputActivityFieldErrors (fields, value, projectStart, projectEnd) {
  const errors = {}
  fields.forEach(field => {
    if (field.optional || String(value[field.key] || '').trim()) return
    if (field.key === 'start' || field.key === 'end') errors.start = '请选择开展时间的开始和结束月份'
    else errors[field.key] = '请填写' + field.label
  })
  if (!errors.start && value.start && (value.start > value.end || value.start < projectStart.slice(0, 7) || value.end > projectEnd.slice(0, 7))) {
    errors.start = '活动结束月份不得早于开始月份，且活动时间应在项目执行周期内。'
  }
  return errors
}
const activityFields = [textField('name', '产出活动', 'textarea', { rows: 2 }), textField('start', '开始月份', 'month'), textField('end', '结束月份', 'month'), textField('location', '活动地点', 'input'), textField('people', '活动执行人员', 'input'), textField('content', '活动具体内容', 'textarea', { rows: 2 })]
const tableSections = [
  { key: 'areas', title: '项目实施区域', icon: 'environment', tone: 'cyan', description: '可按全国、省市或具体行政区填写', fields: [textField('province', '省 / 直辖市', 'input'), textField('city', '地级市 / 直辖市区', 'input', { optional: true }), textField('district', '行政区', 'input', { optional: true })] },
  { key: 'team', title: '执行团队', icon: 'team', tone: 'violet', description: '填写团队成员、职位与工作内容', fields: [textField('name', '姓名', 'input'), textField('position', '职位', 'select', { options: ['正式员工', '兼职', '专家', '志愿者', '实习生'] }), textField('responsibilities', '工作内容')] },
  { key: 'stakeholders', title: '项目相关方', description: '分析与项目有利益关系的组织或群体，明确其利益、影响及管理方式。', fields: [textField('party', '利益相关方', 'input'), textField('interest', '利益内容', 'textarea', { rows: 3 }), textField('impact', '产生影响', 'select', { options: ['积极', '消极'] }), textField('management', '管理内容', 'textarea', { rows: 3 })] },
  { key: 'risks', title: '项目风险', description: '列明项目实施过程中可能出现的困难或风险，并制定应对措施。', fields: [textField('likelihood', '风险发生可能性', 'select', { options: ['低', '中', '高'] }), textField('description', '风险内容', 'textarea', { rows: 3 }), textField('response', '应对措施', 'textarea', { rows: 3 }), textField('affectedActivities', '风险影响的目标或活动', 'textarea', { rows: 3 })] },
  { key: 'monitoring', title: '监测评估计划', description: '帮助团队管理项目目标和指标、了解项目成果；请说明由谁实施、评估频率，以及如何反馈、汇总和分享。', fields: [textField('purpose', '监测评估目的', 'textarea', { rows: 3 }), textField('method', '如何监测评估', 'textarea', { rows: 3 })] }
]
export default {
  name: 'ProjectForm', components: { ProjectBudgetEditor, RichEditor, ReviewCommentLabel, ProjectDateRange, ProjectMonthRange, ProjectThirdParties, ProjectBinaryChoice, ProjectAmountInput },
  data () { return {
    draft: ((this.$route.query.detailType === 'one-time-donation' && ['10', '19', '23'].includes(this.$route.params.id)) || (this.$route.query.detailType === 'monthly-donation' && ['11', '20'].includes(this.$route.params.id))) ? createOneTimeDonationDraft(this.$route.query.fresh === '1', this.$route.query.detailType, Number(this.$route.params.id)) : this.$route.query.detailType === 'grass' && this.$route.params.id === '9' ? createGrassDraft(this.$route.query.fresh === '1') : this.$route.query.detailType === 'green-home' && this.$route.params.id === '8' ? createGreenHomeDraft(this.$route.query.fresh === '1') : this.$route.query.example === 'filled' && ['3', '5'].includes(this.$route.params.id) ? createDashboardDraft(Number(this.$route.params.id)) : createDraft(Number(this.$route.params.id), this.$route.params.id === '12' && this.$route.query.fresh === '1'), seeAgreementAmounts: null, savedSnapshot: '', errors: [], uploading: 0,
    donationPlatformOptions,
    tableSections, inheritedFields: [{ key: 'type', label: '项目类型' }, { key: 'strategy', label: '项目策略' }, { key: 'issue', label: '项目议题' }, { key: 'funding', label: '资金来源' }],
    richFields: [{ key: 'overview', label: '项目概述' }, { key: 'background', label: '项目背景' }, { key: 'goal', label: '项目总目标' }],
    amountFields: [{ key: 'total', label: '预算总金额' }, { key: 'requested', label: '申请 SEE 资金' }, { key: 'matching', label: '配套金额' }],
    // 原型展示物种、荒漠；详情页展示保护地、水，完整字典待后端提供。
    greenHomeBasicFields: [{ key: 'environmentalFields', label: '从事的环保领域' }, { key: 'otherLocalFunding', label: '其他地方资助', multiline: true }, { key: 'email', label: '电子邮箱' }, { key: 'mailingAddress', label: '邮寄地址', multiline: true }],
    greenHomeOrganizationFields: [{ key: 'entrepreneurshipOverview', label: '机构简介' }, { key: 'businessLogic', label: '业务逻辑' }, { key: 'coreProjects', label: '核心项目/产品简介' }],
    grassDecisionOptions, grassCoachingOptions,
    environmentalOptions: ['生态保护与修复', '污染防治', '气候变化', '公众宣传倡导', '生态环境法治', '绿色低碳企业推动', '国际合作', '行业建设与发展', '其他手法'],
    fundraisingEdit: { id: '', value: {}, error: '' },
    targetOptions: ['物种', '荒漠', '保护地', '水'],
    provinces: ['全国', '北京市', '天津市', '河北省', '山西省', '内蒙古自治区', '辽宁省', '吉林省', '黑龙江省', '上海市', '江苏省', '浙江省', '安徽省', '福建省', '江西省', '山东省', '河南省', '湖北省', '湖南省', '广东省', '广西壮族自治区', '海南省', '重庆市', '四川省', '贵州省', '云南省', '西藏自治区', '陕西省', '甘肃省', '青海省', '宁夏回族自治区', '新疆维吾尔自治区', '香港特别行政区', '澳门特别行政区', '台湾省'],
    regionOptions: createRegionOptions(),
    modalFieldErrors: {}, attachmentCategories: ['预算表', '其他附件'], attachmentVisible: false, attachmentDraft: { category: undefined, file: null, error: '' }, modal: { visible: false, kind: '', title: '', fields: [], value: {}, index: -1, parent: -1, error: '' },
    areaVisible: false, areaSelection: { province: undefined, city: undefined, district: undefined }, areaError: '', rowReviewKey: '', thirdVisible: false, thirdQuery: '', thirdSearch: '', thirdDraft: [], thirdOptions: ['武汉观鸟会', '青海省三江源生态环境保护协会', '社区生态保护合作组织', '长江流域湿地生态保护与候鸟迁徙通道修复社区联合行动协作中心（演示）'],
    riskTargetSelection: undefined, previewVisible: false, previewName: '', previewUrl: '', previewType: ''
  } },
  computed: {
    riskTargetOptions () {
      const options = []
      this.draft.outputs.forEach((output, outputIndex) => {
        if (output.id && String(output.name || '').trim()) options.push({ key: 'output:' + output.id, text: output.name, label: '产出' + (outputIndex + 1) + '：' + output.name })
        ;(output.activities || []).forEach((activity, activityIndex) => {
          if (activity.id && String(activity.name || '').trim()) options.push({ key: 'activity:' + output.id + ':' + activity.id, text: activity.name, label: '活动' + (outputIndex + 1) + '.' + (activityIndex + 1) + '：' + activity.name })
        })
      })
      return options
    },
    riskTargetTree () {
      const nodes = this.draft.outputs.map(output => {
        const parent = this.riskTargetOptions.find(option => option.key === 'output:' + output.id)
        if (!parent) return null
        const children = (output.activities || []).map(activity => this.riskTargetOptions.find(option => option.key === 'activity:' + output.id + ':' + activity.id)).filter(Boolean).map(option => ({ key: option.key, value: option.key, title: option.label }))
        return { key: parent.key, value: parent.key, title: parent.label, children }
      }).filter(Boolean)
      return nodes.concat({ key: 'other', value: 'other', title: '其他' })
    },
    revisionMode () { return ['normal', 'with-progress'].includes(this.$route.query.revisionMode) ? this.$route.query.revisionMode : '' },
    submitLabel () { return this.revisionMode === 'with-progress' ? '继续按修订提交进展' : this.revisionMode === 'normal' ? '提交修订' : '提交申请' },
    isDashboardExample () { return this.$route.query.example === 'filled' && ['3', '5'].includes(this.$route.params.id) && !this.isOrganizationProject && !this.isDonationProject },
    isAutomaticBudgetTotal () { return this.draft.type === '项目' && !this.isDonationProject },
    automaticBudgetTotal () {
      if (!this.isAutomaticBudgetTotal) return undefined
      const values = [this.draft.requested, this.isOrganizationProject ? this.draft.otherLocalFundingAmount : this.draft.matching]
      if (values.some(value => value === null || value === undefined || String(value).trim() === '' || !Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > 1000000000)) return null
      return roundMoney(Number(values[0]) + Number(values[1]))
    },
    monthlyAgreementEdit () { return this.isMonthlyDonation && this.$route.query.example === 'agreement' && isDonationDraftExample(this.$route.params.id, this.$route.query.detailType) },
    seeAgreementAmount () { const a = this.seeAgreementAmounts; return a ? roundMoney(a.fundraising - a.publicFee + a.platform + a.foundation) : null },
    waitingForSee () { return followsMonthlySeeAgreement(this.$route) && !this.seeAgreementAmounts },
    monthlyAgreementStatus () { return followsMonthlySeeAgreement(this.$route) ? (this.waitingForSee ? '待SEE填写协议金额' : this.draft.budget.editStatus === 'completed' ? '' : '待填写协议金额') : '' },
    isFreshDonation () { return this.isDonationProject && this.$route.query.fresh === '1' },
    isNewMonthlyDraftExample () { return this.isMonthlyDonation && this.isFreshDonation && !this.monthlyAgreementEdit && isDonationDraftExample(this.$route.params.id, this.$route.query.detailType) },
    isMonthlyDonation () { return this.$route.query.detailType === 'monthly-donation' && ['11', '20'].includes(this.$route.params.id) },
    isDonationProject () { return this.isMonthlyDonation || (this.$route.query.detailType === 'one-time-donation' && ['10', '19', '23'].includes(this.$route.params.id)) },
    donationOrganization () { return this.isMonthlyDonation ? monthlyDonationOrganization : donationOrganization },
    donationBasicFields () { const fields = [
      { key: 'name', label: '项目名称', full: true, required: true, readonly: this.isMonthlyDonation },
      { key: 'type', label: '项目类型', readonly: true }, { key: 'strategy', label: '项目策略', readonly: true },
      { key: 'issue', label: '项目议题/筹款方式', readonly: true }, { key: 'funding', label: '资金来源', readonly: true },
      { key: 'targets', label: '项目目标板块（多选）', required: true },
      { key: 'executionPeriod', label: '执行周期', start: 'start', end: 'end', required: true },
      { key: 'organization', label: '执行机构', required: true }, { key: 'thirdParties', label: '第三方' },
      { key: 'frameworkAgreementNumber', label: '框架协议编号', readonly: true },
      { key: 'onlineFundraisingPlatform', label: '互联网公开募捐平台' },
      { key: 'rural', label: '是否在国家乡村振兴重点帮扶县开展项目', required: true },
      { key: 'aid', label: '直接或委托其他组织资助给受益人款物', required: true },
      { key: 'beneficiaries', label: '受益对象', full: true, multiline: true, required: true },
      { key: 'publicBenefit', label: '项目公益性', full: true, multiline: true, required: true },
      { key: 'total', label: '筹款目标', money: true, required: true },
      { key: 'fundraisingPeriod', label: '筹款周期', start: 'fundraisingStart', end: 'fundraisingEnd', required: true },
      { key: 'requested', label: '协议拨款额', money: true, readonly: true },
      { key: 'matching', label: '已拨付协议金额', money: true, readonly: true },
      { key: 'minimumExecutionAmount', label: '最低执行额', money: true, required: true },
      { key: 'publicFundraiserManagementFeeRatio', label: '公募机构管理费比例', readonly: true },
      { key: 'donationUsePlan', label: '善款使用预案', full: true, multiline: true, required: true },
      { key: 'leader', label: '负责人', required: true }, { key: 'phone', label: '联系方式', required: true }
    ]
      if (!this.isMonthlyDonation) return fields
      return fields.filter(field => !['total', 'fundraisingPeriod', 'minimumExecutionAmount', 'publicFundraiserManagementFeeRatio', 'donationUsePlan'].includes(field.key)).map(field => field.key === 'requested' ? { ...field, required: true } : field)
    },
    greenHomeRecruitment () { return this.isGrass ? this.draft.recruitment : greenHomeDetail.basic.recruitment },
    isGrass () { return this.$route.query.detailType === 'grass' && this.$route.params.id === '9' },
    isOrganizationProject () { return this.isGrass || (this.$route.query.detailType === 'green-home' && this.$route.params.id === '8') },
    greenHomeDevelopmentSections () { return this.isGrass ? [{ key: 'plan', title: '发展目标与实施计划' }] : [{ key: 'background', title: '创业背景 / 机构成长需求分析' }, { key: 'plan', title: '发展目标与实施计划' }] },
    organizationFields () { return this.isGrass ? this.greenHomeOrganizationFields.concat([{ key: 'governanceStructure', label: '工作 / 管理 / 治理结构图' }]) : this.greenHomeOrganizationFields.filter(field => field.key === 'entrepreneurshipOverview').map(field => field.key === 'entrepreneurshipOverview' ? { ...field, label: '创业概述' } : field) },
    fundraisingTotal () { return this.isGrass ? this.draft.organizationBasicInfo.fundraising.rows.reduce((sum, row) => roundMoney(sum + Number(row.amount || 0)), 0) : 0 },
    hasOrganizationReviewComments () { return this.organizationFields.some(field => !!this.reviewComment('organizationBasicInfo.' + field.key)) || this.hasReviewCommentsFor('organizationMembers') || (this.isGrass && (this.organizationStaffCounts.some(item => !!this.reviewComment(item.key)) || this.hasReviewCommentsFor('organizationFundraising') || this.hasReviewCommentsFor('highestDecisionMakingBody'))) },
    organizationStaffCounts () { if (this.isGrass) return ['全职', '兼职', '实习生和核心志愿者'].map((type, index) => ({ key: ['fullTimeStaff', 'partTimeStaff', 'internAndVolunteers'][index], label: ['全职领薪（人数）', '兼职领薪（人数）', '实习生和核心志愿者（人数）'][index], count: this.draft.organizationMembers.filter(member => index < 2 ? String(member.workType).indexOf(type) === 0 && member.usesLingxi === '是' : /实习|志愿者/.test(member.workType)).length })); return ['全职', '兼职', '实习'].map((type, index) => ({ label: ['全职领薪（人数）', '兼职领薪（人数）', '实习生（人数）'][index], count: this.draft.organizationMembers.filter(member => index < 2 ? String(member.workType || '').indexOf(type) === 0 && member.usesLingxi === '是' : /实习/.test(member.workType)).length })) },
    savedDraft () { return this.savedSnapshot ? JSON.parse(this.savedSnapshot) : null },
    dirty () { return !sameDraftValue(this.draft, this.savedDraft) },
    fundingSourceText () { if (['12', '13', '14'].includes(this.$route.params.id)) return this.draft.funding; const fundraising = String(this.draft.fundraising || '').trim(); return fundraising ? `资助+筹款（${fundraising}）` : '资助' },
    hasBasicReviewComments () { if (this.isDonationProject) return this.donationBasicFields.some(field => !field.readonly && !!this.reviewComment(field.key)); return ['name', 'targets', 'organization', 'thirdParties', 'executionPeriod', 'rural', 'aid', 'beneficiaries', 'publicBenefit', 'total', 'requested', 'matching', 'leader', 'phone', 'organizationCode', 'environmentalFields', 'otherLocalFunding', 'email', 'mailingAddress'].filter(key => this.isGrass || !['email', 'mailingAddress'].includes(key)).some(key => !!this.reviewComment(key)) },
    hasAdditionalReviewComments () { return this.richFields.some(field => !!this.reviewComment(field.key)) },
    hasAreaReviewComments () { return this.hasReviewCommentsFor('areas') },
    hasTeamReviewComments () { return this.isOrganizationProject ? this.hasReviewCommentsFor('organizationMembers') : !!this.reviewComment('experience') || this.hasReviewCommentsFor('team') },
    hasManagementReviewComments () { return tableSections.filter(section => ['stakeholders', 'risks', 'monitoring'].includes(section.key)).some(section => this.hasReviewCommentsFor(section.key)) },
    hasOutputReviewComments () { return this.hasReviewCommentsFor('outputs') || this.hasReviewCommentsFor('activities') },

    budgetDifference () { return roundMoney(budgetTotal(this.draft.budget) - Number(this.draft.total || 0)) },
    thirdResults () { const query = this.thirdSearch; if (!query) return []; const matches = this.thirdOptions.filter(name => name.includes(query)); return matches.length ? matches : this.thirdOptions },
    areaCityOptions () { return regionFieldOptions('city', this.areaSelection) },
    areaDistrictOptions () { return regionFieldOptions('district', this.areaSelection) },
    teamMemberOptions () {
      const names = (this.draft.team || []).concat(this.draft.organizationMembers || []).map(member => member.name)
      ;(this.draft.outputs || []).forEach(output => (output.activities || []).forEach(activity => names.push(...String(activity.people || '').split(/[、,，]/))))
      return [...new Set(names.map(name => String(name || '').trim()).filter(Boolean))]
    },
    activityPeoplePlaceholder () {
      if (this.teamMemberOptions.length) return '请选择已有人员（可多选）'
      return this.isOrganizationProject ? '请先添加组织人员' : '请先添加执行团队成员'
    }
  },
  watch: {
    'modal.value': {
      deep: true,
      handler () {
        if (['output', 'activity'].includes(this.modal.kind) && Object.keys(this.modalFieldErrors).length) {
          this.modalFieldErrors = outputActivityFieldErrors(this.modal.fields, this.modal.value, this.draft.start, this.draft.end)
        }
      }
    },
    automaticBudgetTotal: { immediate: true, handler (value) { if (this.isAutomaticBudgetTotal) this.draft.total = value } }
  },
  created () {
    try { this.draft = this.isDonationProject ? loadOneTimeDonationDraft(this.isFreshDonation, this.$route.query.detailType, Number(this.$route.params.id), this.$route.query.example === 'agreement' && isDonationDraftExample(this.$route.params.id, this.$route.query.detailType)) : this.isGrass ? loadGrassDraft(this.$route.query.fresh === '1') : this.isOrganizationProject ? loadGreenHomeDraft(this.$route.query.fresh === '1') : loadDraft(Number(this.$route.params.id), this.isDashboardExample, this.$route.params.id === '12' && this.$route.query.fresh === '1') } catch (error) { this.$message.warning('无法读取本地草稿，已打开空白填写页。原保存内容尚未覆盖。') }
    try { this.draft.budget = normalizeBudget(this.draft.budget, this.draft) } catch (error) { this.$message.error('预算数据格式无效，请检查原始 JSON。原保存内容尚未覆盖。') }
    let budgetReturnContext = null
    if (this.$route.query.budgetReturn === '1') {
      try { budgetReturnContext = readBudgetContext(budgetKey(this.$route)); if (budgetReturnContext) this.draft = budgetReturnContext.draft } catch (error) { this.$message.warning('无法恢复预算编辑前的项目信息，请核对当前内容') }
    }
    if (this.isDonationProject) {
      this.richFields = [
        { key: 'overview', label: '项目概述' },
        { key: 'background', label: '背景与现状分析', placeholder: '简明扼要的描述项目涉及的区域及其重要性，分析项目区域存在的主要问题以及解决这些问题的必要性及紧迫性' },
        { key: 'executionStrategy', label: '执行策略', placeholder: '计划采取什么样的方法或对策解决在现状分析中出现的问题' },
        { key: 'fundraisingCommunicationPlan', label: '筹款及传播计划', placeholder: donationPlanGuidance, prefill: true },
        // 原型的总目标指引与筹款计划相同，按原型保留。
        { key: 'goal', label: '项目总目标', placeholder: donationPlanGuidance, prefill: true }
      ]
      this.prefillDonationGuidance()
      this.amountFields = this.isMonthlyDonation ? [{ key: 'requested', label: '协议拨款额' }] : [{ key: 'total', label: '筹款目标' }, { key: 'minimumExecutionAmount', label: '最低执行额' }]
      this.attachmentCategories = ['诚信承诺函', '上线文案', '预算表', '其他附件']
      this.targetOptions = [...new Set(this.targetOptions.concat(this.draft.targets))]
    }
    for (const key of this.richFields.map(field => field.key).concat('experience')) this.draft[key] = cleanRichText(this.draft[key])
    if (this.isOrganizationProject) {
      const overview = this.draft.organizationBasicInfo.entrepreneurshipOverview || ''
      if (/<\/?(?:p|div|br)\b/i.test(overview)) {
        const element = document.createElement('div')
        element.innerHTML = cleanRichText(overview).replace(/<br\s*\/?>/gi, '\n').replace(/<\/(?:p|div)>/gi, '\n')
        this.draft.organizationBasicInfo.entrepreneurshipOverview = element.textContent.trim()
      }
      this.draft.organizationDevelopment.plan.forEach(item => { item.content = cleanRichText(item.content || '').replace(/<\/p>\s*<p>/gi, '<br>') })
      this.inheritedFields = this.inheritedFields.filter(field => field.key !== 'funding')
      this.amountFields = this.amountFields.filter(field => field.key !== 'matching')
      this.tableSections = tableSections.filter(section => section.key !== 'monitoring').concat([{ key: 'organizationMembers', title: '组织人员', icon: 'team', tone: 'green', fields: [textField('name', '姓名', 'input'), textField('position', '职位', 'input'), textField('responsibilities', '团队分工'), textField('workType', '工作类型', 'select', { options: ['全职', '兼职', '实习'] }), textField('usesLingxi', '是否领薪', 'select', { options: ['是', '否'] })] }])
    }
    if (this.isGrass) this.amountFields.find(field => field.key === 'requested').label = '申请资金'
    if (this.isGrass) this.tableSections.find(section => section.key === 'organizationMembers').fields.find(field => field.key === 'workType').options = ['全职', '兼职', '实习生', '核心志愿者']
    if (this.isAutomaticBudgetTotal) this.draft.total = this.automaticBudgetTotal
    this.savedSnapshot = budgetReturnContext && budgetReturnContext.savedSnapshot ? budgetReturnContext.savedSnapshot : JSON.stringify(this.draft)
  },
  activated () { this.restoreBudget(); window.addEventListener('beforeunload', this.beforeUnload) },
  deactivated () { window.removeEventListener('beforeunload', this.beforeUnload) },
  beforeDestroy () { this.clearPreview(); window.removeEventListener('beforeunload', this.beforeUnload) },
  beforeRouteLeave (to, from, next) {
    if (this.uploading) { this.$message.info('附件正在保存，请稍候。'); next(false); return }
    if (['project-budget-form', 'project-personnel-form'].includes(to.name) && budgetKey(to) === budgetKey(from)) { next(); return }
    if (!this.dirty && !this.fundraisingEdit.id) { next(); return }
    this.$confirm({ title: '填写内容尚未保存', content: '是否保存为本地草稿后离开？', maskClosable: false, keyboard: false, okText: '保存并离开', cancelText: '放弃填写', onOk: () => { if (this.save()) next(); else next(false) }, onCancel: () => { if (this.savedDraft) this.draft = clone(this.savedDraft); next() } })
  },
  methods: {
    restoreBudget () {
      if (this.monthlyAgreementEdit || followsMonthlySeeAgreement(this.$route)) {
        try { this.seeAgreementAmounts = this.monthlyAgreementEdit ? readAgreementExampleAmounts(this.$route) : readSeeAgreementAmounts(this.$route) } catch (error) { this.seeAgreementAmounts = null }
      }
      try { const saved = readSavedBudget(budgetKey(this.$route)); if (saved) this.$set(this.draft, 'budget', saved); if (this.$route.query.budgetReturn === '1') clearBudgetContext(budgetKey(this.$route)) } catch (error) { this.$message.warning('无法读取已保存预算，原保存内容尚未覆盖') }
    },
    openBudget ({ action, detail, title }) {
      if (action === '编辑' && this.waitingForSee) return
      if (this.uploading) { this.$message.info('附件正在保存，请稍候'); return }
      if (action === '编辑') {
        const missing = []
        if (!this.draft.outputs.length || !this.draft.outputs.some(output => (output.activities || []).length)) missing.push('产出及活动')
        const team = this.isOrganizationProject ? this.draft.organizationMembers : this.draft.team
        if (!(team || []).length) missing.push(this.isOrganizationProject ? '组织人员' : '执行团队')
        if (missing.length) { this.$info({ title: '请先完善项目信息', content: '需要先添加' + missing.join('、') + '，再编辑预算表。', maskClosable: false, okText: '知道了' }); return }
      }
      const generatedSheet = { '预算及执行汇总表': 'summary', '费用类型分析表': 'cost', '预算调整历史': 'adjustments' }[title]
      if (!detail && title !== '人力成本分摊表' && !generatedSheet) { this.$message.info(title + action + '功能暂未开放'); return }
      try {
        prepareBudgetContext(this.$route, this.draft, this.isDonationProject, this.savedSnapshot, action === '编辑')
        this.$router.push({ name: detail || generatedSheet ? 'project-budget-form' : 'project-personnel-form', params: { id: this.$route.params.id }, query: { ...this.$route.query, sheet: generatedSheet, budgetType: this.isDonationProject ? 'donation' : 'project', mode: generatedSheet || action === '查看' ? 'view' : 'edit' } })
      } catch (error) { this.$message.error('无法保留当前项目信息，请检查浏览器存储后重试') }
    },
    saveAndRemind () { if (this.save()) this.$message.info('草稿已保存；提醒SEE填写为演示操作，尚未发送通知') },
    prefillDonationGuidance () {
      if (!this.isDonationProject || this.draft.savedAt || (isDonationDraftExample(this.$route.params.id, this.$route.query.detailType) && this.isFreshDonation)) return
      this.richFields.filter(field => field.prefill).forEach(field => {
        const element = document.createElement('div')
        element.innerHTML = cleanRichText(this.draft[field.key] || '')
        if (element.textContent.trim() || element.querySelector('img,table')) return
        const lines = field.placeholder.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
        const html = lines.map(line => line.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')).join('<br>')
        this.$set(this.draft, field.key, '<p>' + html + '</p>')
      })
    },
    setCoachingSelection (option, checked) { const index = this.draft.coachingSelection.indexOf(option); if (checked && index < 0) this.draft.coachingSelection.push(option); else if (!checked && index >= 0) this.draft.coachingSelection.splice(index, 1) },
    selectCustomCoaching () { if (this.draft.coachingOther.trim()) this.draft.coachingOtherSelected = true },
    setDecisionSelection (id, checked) { const index = this.draft.decisionBodySelection.indexOf(id); if (checked && index < 0) this.draft.decisionBodySelection.push(id); else if (!checked && index >= 0) this.draft.decisionBodySelection.splice(index, 1) },
    selectCustomDecision () { if (this.draft.decisionBodyOther.trim()) this.setDecisionSelection('decision-body-4', true) },
    validFundraisingRow (row) { return /^\d{4}$/.test(String(row.year)) && String(row.funders || '').trim() && row.amount !== null && row.amount !== '' && Number.isFinite(Number(row.amount)) && Number(row.amount) >= 0 && row.supportRatio !== null && row.supportRatio !== '' && Number.isFinite(Number(row.supportRatio)) && Number(row.supportRatio) >= 0 && Number(row.supportRatio) <= 100 },
    editFundraising (row) { if (this.fundraisingEdit.id) { this.$message.warning('请先保存或取消当前编辑'); return }; this.fundraisingEdit = { id: row.id, value: clone(row), error: '' } },
    saveFundraising () { const row = this.fundraisingEdit.value; if (!this.validFundraisingRow(row)) { this.fundraisingEdit.error = '请填写主要资助方、有效金额及0–100的支撑费比例'; return }; const index = this.draft.organizationBasicInfo.fundraising.rows.findIndex(item => item.id === row.id); this.$set(this.draft.organizationBasicInfo.fundraising.rows, index, { ...row, funders: row.funders.trim(), amount: roundMoney(Number(row.amount)), supportRatio: Number(row.supportRatio) }); this.fundraisingEdit = { id: '', value: {}, error: '' } },
    organizationWorkType (row) { const type = String(row.workType || '').split(' / ')[0]; const paid = row.usesLingxi === '是' ? '领薪' : row.usesLingxi === '否' ? '不领薪' : String(row.workType || '').split(' / ')[1]; return [type, paid].filter(Boolean).join(' / ') || '—' },
    reviewComment (key) { if (!this.isGrass && key.indexOf('organizationMembers.') === 0) key = key.replace('organizationMembers.', 'organizationBasicInfo.members.'); if (this.isGrass) key = key.replace(/^organizationBasicInfo\./, '').replace(/^organizationDevelopment\.(?:plan|growthNeeds)\./, ''); const comments = this.draft.reviewComments; const value = comments && Object.prototype.hasOwnProperty.call(comments, key) ? comments[key] : ''; return typeof value === 'string' ? value.trim() : '' },
    hasReviewCommentsFor (prefix) { if (!this.isGrass && prefix === 'organizationMembers') prefix = 'organizationBasicInfo.members'; const comments = this.draft.reviewComments || {}; return Object.keys(comments).some(key => (key === prefix || key.indexOf(prefix + '.') === 0) && !!this.reviewComment(key)) },
    reviewClass (key) { return { 'review-has-comment': !!this.reviewComment(key) } },
    rowReviewComment (sectionKey, row) { if (!row || !row.id) return ''; const key = (!this.isGrass && sectionKey === 'organizationMembers' ? 'organizationBasicInfo.members' : sectionKey) + '.' + row.id; const direct = this.reviewComment(key); const comments = this.draft.reviewComments || {}; const childKeys = Object.keys(comments).filter(commentKey => commentKey.indexOf(key + '.') === 0).sort(); if (this.isGrass || this.isDonationProject) { const section = this.tableSections.find(item => item.key === sectionKey); const fields = sectionKey === 'organizationFundraising' ? ['year', 'funders', 'amount', 'supportRatio'] : section ? section.fields.map(field => field.key) : []; const ordered = fields.map(field => key + '.' + field); childKeys.sort((left, right) => { const li = ordered.indexOf(left), ri = ordered.indexOf(right); return (li < 0 ? ordered.length : li) - (ri < 0 ? ordered.length : ri) || left.localeCompare(right) }) }; return [direct].concat(childKeys.map(commentKey => this.reviewComment(commentKey))).filter(Boolean).join('\n') },
    rowReviewClass (sectionKey, row) { return { 'review-row-has-comment': !!this.rowReviewComment(sectionKey, row) } },
    openRowReview (sectionKey, row) { if (!this.rowReviewComment(sectionKey, row)) return; this.rowReviewKey = sectionKey + '.' + row.id },
    changeRowReviewVisibility (sectionKey, row, visible) { this.rowReviewKey = visible ? sectionKey + '.' + row.id : '' },
    money, uppercaseMoney,
    uid () { return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9) },
    beforeUnload (event) { if (this.dirty || this.uploading || this.fundraisingEdit.id) { event.preventDefault(); event.returnValue = '' } },
    goBack () { this.$router.push({ name: this.isOrganizationProject || this.isDonationProject || ['12', '13', '14'].includes(this.$route.params.id) ? 'applied-projects' : 'dashboard' }) },
    filterOption (input, option) { return option.componentOptions.children[0].text.includes(input) },
    resetRegion () { this.modal.value.city = ''; this.modal.value.district = '' },
    riskTargetLabel (row) {
      const option = this.riskTargetOptions.find(item => item.key === row.affectedTargetKey)
      return option ? option.label : row.affectedActivities
    },
    changeRiskTarget (key) {
      const option = this.riskTargetOptions.find(item => item.key === key)
      this.$set(this.modal.value, 'affectedActivities', option ? option.text : '')
      this.$set(this.modal.value, 'affectedTargetKey', option ? option.key : '')
      this.modal.error = ''
    },
    openRow (key, index = -1) {
      const section = this.tableSections.find(item => item.key === key)
      const value = index < 0 ? Object.fromEntries(section.fields.map(field => [field.key, undefined])) : clone(this.draft[key][index])
      if (key === 'risks') {
        const option = this.riskTargetOptions.find(item => item.key === value.affectedTargetKey)
        this.riskTargetSelection = option ? option.key : value.affectedActivities ? 'other' : undefined
        if (option) value.affectedActivities = option.text
        else value.affectedTargetKey = ''
      }
      this.modal = { visible: true, kind: key, title: (index < 0 ? '增加' : '编辑') + (key === 'team' ? '执行团队成员' : section.title), fields: section.fields, value, index, parent: -1, error: '' }
    },
    openAreaPicker () { this.areaSelection = { province: undefined, city: undefined, district: undefined }; this.areaError = ''; this.areaVisible = true },
    changeAreaProvince () { this.areaSelection.city = undefined; this.areaSelection.district = undefined; this.areaError = '' },
    changeAreaCity () { this.areaSelection.district = undefined; this.areaError = '' },
    confirmArea () {
      const { province, city, district } = this.areaSelection
      if (!regionPathComplete([province, city, district])) { this.areaError = '请选择实施区域（可选择全部）'; return }
      if (this.draft.areas.some(row => row.province === province && row.city === city && row.district === district)) { this.areaError = '该实施区域已添加'; return }
      this.draft.areas.push({ id: this.uid(), province, city, district })
      this.areaVisible = false
    },
    openOutput (index = -1) {
      this.modalFieldErrors = {}
      const fields = [textField('outputName', '产出', 'textarea', { rows: 2 }), textField('standard', '产出衡量标准', 'textarea', { rows: 2 })]
      const value = index < 0 ? {} : { outputName: this.draft.outputs[index].name, standard: this.draft.outputs[index].standard }
      if (index < 0) fields.push(...activityFields)
      fields.forEach(field => { if (!(field.key in value)) value[field.key] = field.key === 'people' ? [] : '' })
      this.modal = { visible: true, kind: 'output', title: index < 0 ? '增加产出' : '编辑产出', fields, value, index, parent: -1, error: '' }
    },
    openActivity (parent, index = -1) {
      this.modalFieldErrors = {}
      const value = index < 0 ? Object.fromEntries(activityFields.map(field => [field.key, field.key === 'people' ? [] : ''])) : clone(this.draft.outputs[parent].activities[index])
      value.people = String(value.people || '').split(/[、,，]/).map(name => name.trim()).filter(name => name && this.teamMemberOptions.includes(name))
      this.modal = { visible: true, kind: 'activity', title: index < 0 ? '增加活动' : '编辑活动', fields: activityFields, value, index, parent, error: '' }
    },
    confirmModal () {
      const { value, fields, kind, index, parent } = this.modal
      if (['output', 'activity'].includes(kind) && Array.isArray(value.people)) value.people = [...new Set(value.people.map(name => String(name).trim()).filter(name => this.teamMemberOptions.includes(name)))]
      const missing = fields.filter(field => !field.optional && !String(value[field.key] || '').trim())
      if (['output', 'activity'].includes(kind)) {
        this.modal.error = ''
        this.modalFieldErrors = outputActivityFieldErrors(fields, value, this.draft.start, this.draft.end)
        if (Object.keys(this.modalFieldErrors).length) return
      } else {
        if (missing.length) { this.modal.error = '请填写：' + missing.map(field => field.label).join('、'); return }
        if (value.start && (value.start > value.end || value.start < this.draft.start.slice(0, 7) || value.end > this.draft.end.slice(0, 7))) { this.modal.error = '活动结束月份不得早于开始月份，且活动时间应在项目执行周期内。'; return }
      }
      if (kind === 'areas' && value.district && !value.city && !['北京市', '上海市', '天津市', '重庆市'].includes(value.province)) { this.modal.error = '填写行政区前请先填写地级市。'; return }
      if (kind === 'areas' && this.draft.areas.some((row, i) => i !== index && ['province', 'city', 'district'].every(key => (row[key] || '').trim() === (value[key] || '').trim()))) { this.modal.error = '该实施区域已添加。'; return }
      if (kind === 'output') {
        if (index < 0) this.draft.outputs.push({ id: this.uid(), name: value.outputName.trim(), standard: value.standard.trim(), activities: [{ ...clone(value), people: value.people.join('、'), id: this.uid() }] })
        else { this.draft.outputs[index].name = value.outputName.trim(); this.draft.outputs[index].standard = value.standard.trim() }
      } else {
        const list = kind === 'activity' ? this.draft.outputs[parent].activities : this.draft[kind]
        const row = clone(value); row.id = row.id || this.uid()
        if (kind === 'activity') row.people = row.people.join('、')
        Object.keys(row).forEach(key => { if (typeof row[key] === 'string') row[key] = row[key].trim() })
        if (index < 0) list.push(row); else this.$set(list, index, row)
        if ((kind === 'team' || kind === 'organizationMembers') && index < 0) {
          this.modal.value = Object.fromEntries(fields.map(field => [field.key, '']))
          this.modal.error = ''
          this.$message.success(kind === 'organizationMembers' ? '人员已添加，可继续添加' : '团队成员已添加，可继续添加')
          return
        }
      }
      this.modal.visible = false
    },
    removeRow (key, index) { this.$confirm({ title: key === 'outputs' ? '删除该产出及其全部活动？' : '删除这条记录？', content: '删除后请存为草稿以保留更改。', maskClosable: false, okText: '删除', okType: 'danger', cancelText: '取消', onOk: () => { this.draft[key].splice(index, 1) } }) },
    removeActivity (parent, index) { this.$confirm({ title: '删除该活动？', maskClosable: false, okText: '删除', okType: 'danger', cancelText: '取消', onOk: () => { this.draft.outputs[parent].activities.splice(index, 1) } }) },
    openThirdParties () { this.thirdDraft = [...this.draft.thirdParties]; this.thirdQuery = ''; this.thirdSearch = ''; this.thirdVisible = true },
    confirmThirdParties () { this.draft.thirdParties = [...this.thirdDraft]; this.thirdVisible = false },
    save () {
      if (this.uploading) { this.$message.info('请等待附件保存完成'); return false }
      if (this.fundraisingEdit.id) { this.$message.warning('请先保存或取消正在编辑的筹资记录'); return false }
      if (this.isAutomaticBudgetTotal) this.draft.total = this.automaticBudgetTotal
      try { this.draft.budget = saveProjectBudget(budgetKey(this.$route), this.draft); this.draft.savedAt = this.isDonationProject ? saveOneTimeDonationDraft(this.draft, this.isFreshDonation, this.$route.query.detailType, this.$route.query.example === 'agreement' && isDonationDraftExample(this.$route.params.id, this.$route.query.detailType)) : this.isGrass ? saveGrassDraft({ ...this.draft, organizationBasicInfo: { ...this.draft.organizationBasicInfo, staffCounts: this.organizationStaffCounts } }, this.$route.query.fresh === '1') : this.isOrganizationProject ? saveGreenHomeDraft({ ...this.draft, organizationBasicInfo: { ...this.draft.organizationBasicInfo, staffCounts: this.organizationStaffCounts } }, this.$route.query.fresh === '1') : saveDraft(this.draft, this.isDashboardExample, this.$route.params.id === '12' && this.$route.query.fresh === '1'); this.savedSnapshot = JSON.stringify(this.draft); this.$message.success('草稿已保存到当前浏览器'); return true } catch (error) { this.$message.error('保存失败：浏览器存储不可用或空间不足，请保留当前页面后重试。'); return false }
    },
    submit () {
      if (this.waitingForSee) return
      if (this.isAutomaticBudgetTotal) this.draft.total = this.automaticBudgetTotal
      const errors = []
      const required = { name: '项目名称', organization: '执行机构', start: '执行开始日期', end: '执行结束日期', rural: '是否在重点帮扶县开展项目', aid: '是否资助给受益人款物', beneficiaries: '受益对象', publicBenefit: '项目公益性', leader: '负责人', phone: '联系方式' }
      if (this.isDonationProject && !this.isMonthlyDonation) { required.fundraisingStart = '筹款开始日期'; required.fundraisingEnd = '筹款结束日期'; required.donationUsePlan = '善款使用预案' }
      if (this.isOrganizationProject) { delete required.beneficiaries; delete required.publicBenefit }
      if (this.isGrass) { required.email = '电子邮箱'; required.mailingAddress = '邮寄地址' }
      if (!this.isDonationProject) this.inheritedFields.forEach(field => { required[field.key] = field.label })
      if (this.isDonationProject) required.onlineFundraisingPlatform = '在线筹款平台'
      Object.entries(required).forEach(([key, label]) => { if (!String(this.draft[key] || '').trim()) errors.push('请填写' + label) })
      if (this.isOrganizationProject && !this.isGrass) {
        const projectName = String(this.draft.name || '').trim()
        if (projectName && !/^创绿家支持“[^“”\r\n]*[^\s“”][^“”\r\n]*”发展项目$/.test(projectName)) errors.unshift('项目名称格式不正确，请按示例格式填写：创绿家支持“某组织或机构”发展项目')
      }
      if (this.isOrganizationProject) {
        if (!this.draft.environmentalFieldSelection.length) errors.push('请选择从事的环保领域')
        if (!String(this.draft.otherLocalFundingDescription || '').trim()) errors.push('请填写其他地方资助说明')
        if (this.draft.otherLocalFundingAmount === null || this.draft.otherLocalFundingAmount === '' || !Number.isFinite(Number(this.draft.otherLocalFundingAmount)) || Number(this.draft.otherLocalFundingAmount) < 0) errors.push('请填写有效的其他地方资助金额，无资助请填写0')
        if (this.isGrass && !String(this.draft.postalCode || '').trim()) errors.push('请填写邮编')
        const richValues = this.organizationFields.map(field => ({ label: field.label, value: this.draft.organizationBasicInfo[field.key] }))
        this.greenHomeDevelopmentSections.forEach(section => this.draft.organizationDevelopment[section.key].forEach(item => richValues.push({ label: item.title, value: item.content })))
        richValues.forEach(field => { const element = document.createElement('div'); element.innerHTML = cleanRichText(field.value); if (!element.textContent.trim()) errors.push('请填写' + field.label) })
        if (!this.draft.organizationMembers.length) errors.push('请至少添加一名机构成员')
        if (this.isGrass && this.draft.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.draft.email)) errors.push('请填写有效的电子邮箱')
      }
      if (this.isGrass) {
        const growth = this.draft.organizationDevelopment.growthNeeds
        growth.filter(item => item.key !== 'organizationCoachingNeeds').forEach(item => { if (!item.content.trim()) errors.push('请填写' + item.title) })
        for (const field of [{ key: 'businessLogic', label: '业务逻辑', max: 500 }, { key: 'governanceStructure', label: '工作 / 管理 / 治理结构图', max: 300 }]) { const element = document.createElement('div'); element.innerHTML = cleanRichText(this.draft.organizationBasicInfo[field.key]); if (element.textContent.length > field.max) errors.push(field.label + '描述不得超过' + field.max + '字') }
        if (this.draft.organizationBasicInfo.entrepreneurshipOverview.length > 200) errors.push('机构简介不得超过200字')
        if (growth.find(item => item.key === 'bottleneckAnalysis').content.length > 500) errors.push('机构瓶颈分析不得超过500字')
        if (!this.draft.organizationCode.trim()) errors.push('请填写机构信息编码')
        if (!this.draft.decisionBodySelection.length || (this.draft.decisionBodySelection.includes('decision-body-4') && !this.draft.decisionBodyOther.trim())) errors.push('请选择最高决策层，选择其他时请补充说明')
        if (!this.draft.coachingSelection.length && !this.draft.coachingOtherSelected) errors.push('请选择机构层面的辅导需求')
        if (this.draft.coachingOtherSelected && !this.draft.coachingOther.trim()) errors.push('请填写其他辅导需求')
        if (this.draft.organizationBasicInfo.fundraising.rows.length !== 3 || this.draft.organizationBasicInfo.fundraising.rows.some(row => !this.validFundraisingRow(row))) errors.push('请完整填写前三年的筹资情况')
      }
      if (this.isDonationProject && !this.isMonthlyDonation && this.draft.fundraisingStart > this.draft.fundraisingEnd) errors.push('筹款结束日期不得早于开始日期')
      if (!this.draft.targets.length) errors.push('请选择项目目标板块')
      if (this.draft.phone && !/^[+\d\s()-]{6,25}$/.test(this.draft.phone)) errors.push('请填写有效的联系电话')
      if (this.draft.start && this.draft.end && this.draft.start > this.draft.end) errors.push('执行结束日期不得早于开始日期')
      for (const key of this.isOrganizationProject ? [] : this.richFields.map(field => field.key).concat('experience')) { const element = document.createElement('div'); element.innerHTML = cleanRichText(this.draft[key]); if (!element.textContent.trim()) errors.push('请填写' + (key === 'experience' ? '团队或成员项目管理执行经验' : this.richFields.find(field => field.key === key).label)) }
      if (this.amountFields.some(field => !(field.key === 'requested' && this.seeAgreementAmounts) && (this.draft[field.key] === null || this.draft[field.key] === '' || !Number.isFinite(Number(this.draft[field.key])) || Number(this.draft[field.key]) < 0 || Number(this.draft[field.key]) > 1000000000)) || Number(this.isMonthlyDonation ? (this.seeAgreementAmounts ? this.seeAgreementAmount : this.draft.requested) : this.draft.total) <= 0) errors.push(this.isMonthlyDonation ? '协议拨款额尚未填写或无效，请保存草稿并联系SEE填写' : this.isDonationProject ? '请完整填写筹款目标和最低执行额，筹款目标须大于 0，金额不得超过 10 亿元' : '请完整填写金额，预算总金额须大于 0，三个金额均不得超过 10 亿元')
      if (!this.isOrganizationProject && !this.isDonationProject && roundMoney(Number(this.draft.requested) + Number(this.draft.matching)) !== roundMoney(this.draft.total)) errors.push('申请 SEE 资金与配套金额之和应等于预算总金额')
      if (!this.isOrganizationProject && !this.isDonationProject && this.budgetDifference) errors.push('在线预算合计与预算总金额不一致')
      if (!this.isOrganizationProject && !this.draft.areas.length) errors.push('请至少添加一个项目实施区域')
      if (!this.isOrganizationProject && !this.draft.team.length) errors.push('请至少添加一名执行团队成员')
      if (!this.draft.outputs.length || this.draft.outputs.some(output => !output.activities.length)) errors.push('请至少添加一个产出，并为每个产出添加活动')
      if (this.draft.outputs.some(output => output.activities.some(activity => activity.start > activity.end || activity.start < (this.draft.start || '').slice(0, 7) || activity.end > (this.draft.end || '').slice(0, 7)))) errors.push('请将所有活动时间调整到项目执行周期内')
      if (this.isDonationProject) {
        for (const category of ['诚信承诺函', '上线文案']) {
          if (!this.draft.attachments.some(file => file.category === category)) errors.push('请上传' + category)
        }
      }
      if (!this.isDonationProject) {
        for (const section of this.tableSections.filter(item => this.isOrganizationProject ? item.key === 'risks' : ['stakeholders', 'risks', 'monitoring'].includes(item.key))) {
          if (!this.draft[section.key].length) errors.push('请至少添加一条' + section.title)
          else if (this.draft[section.key].some(row => section.fields.some(field => !String(row[field.key] || '').trim()))) errors.push('请完整填写' + section.title)
        }
      }
      this.errors = errors
      if (errors.length) { this.$nextTick(() => this.$el.querySelector('.validation-summary').scrollIntoView({ behavior: 'smooth', block: 'center' })); return }
      this.$confirm({ title: '确认' + this.submitLabel, content: this.revisionMode ? '本次为前端演示，将保存本地修订草稿并展示校验结果，不会发送修订或进展、改变真实项目状态。' : '提交申请后，项目状态将变更为申请待审。申请通过后，协议签署阶段项目状态将自动变更为审核流程中。', maskClosable: false, okText: '确认提交', cancelText: '继续编辑', onOk: this.revisionMode ? () => { if (this.save()) this.$success({ title: '修订校验通过', content: '演示提交已完成，资料已存为本地草稿，尚未发送到服务器。', maskClosable: false, okText: '返回填写页' }) } : undefined })
    },
    openAttachmentPicker () { this.resetAttachmentPicker(); this.attachmentVisible = true },
    resetAttachmentPicker () { this.attachmentDraft = { category: undefined, file: null, error: '' } },
    selectAttachment (file) {
      if (!/\.(pdf|docx?|xlsx?|png|jpe?g)$/i.test(file.name) || file.size > 20 * 1024 * 1024) { this.attachmentDraft.error = '请选择 20 MB 以内的 PDF、Word、Excel 或图片文件'; this.attachmentDraft.file = null; return false }
      this.attachmentDraft.file = file
      this.attachmentDraft.error = ''
      return false
    },
    confirmAttachment () {
      const { category, file } = this.attachmentDraft
      if (!category || !file) { this.attachmentDraft.error = !category ? '请选择附件类型' : '请选择需要上传的文件'; return }
      this.uploading++
      const id = this.uid()
      draftFile('put', id, file).then(() => { this.draft.attachments.push({ id, name: file.name, size: file.size, type: file.type, category, time: new Date().toLocaleString('zh-CN', { hour12: false }) }); this.attachmentVisible = false; this.$message.success('附件已加入，请存为草稿以保存附件列表') }).catch(() => { this.attachmentDraft.error = '附件保存失败，请检查浏览器存储后重试' }).finally(() => { this.uploading-- })
    },
    formatSize (size) { return size >= 1024 * 1024 ? (size / 1024 / 1024).toFixed(1) + ' MB' : Math.max(1, Math.round(size / 1024)) + ' KB' },
    async getAttachment (file) { if (file.example) { this.$message.info('该附件仅为示例文件信息，请上传实际文件后预览或下载'); return null }; try { const blob = await draftFile('get', file.id); if (!blob) throw new Error('missing'); return blob } catch (error) { this.$message.error('本地附件已不可用，请重新上传'); return null } },
    async previewAttachment (file) { const blob = await this.getAttachment(file); if (!blob) return; this.clearPreview(); this.previewName = file.name; this.previewType = /\.(png|jpe?g)$/i.test(file.name) ? 'image' : /\.pdf$/i.test(file.name) ? 'pdf' : 'office'; this.previewUrl = URL.createObjectURL(blob); this.previewVisible = true },
    async downloadAttachment (file) { const blob = await this.getAttachment(file); if (!blob) return; const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = file.name; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000) },
    clearPreview () { if (this.previewUrl) URL.revokeObjectURL(this.previewUrl); this.previewUrl = '' },
    removeAttachment (file) { const index = this.draft.attachments.findIndex(item => item.id === file.id); this.removeRow('attachments', index) }
  }
}
</script>

<style scoped>
.risk-target-input { display: grid; gap: 8px; min-width: 0; }
.risk-target-input >>> .ant-select { width: 100%; }
.risk-target-input >>> .risk-target-tree .ant-select-selection-selected-value { max-width: 100%; white-space: normal; overflow: visible; overflow-wrap: anywhere; text-overflow: clip; padding-right: 20px; }

.form-footer .revision-progress-submit.ant-btn-primary { color: #fff; background: #c280ff; border-color: #c280ff; }
.form-footer .revision-progress-submit.ant-btn-primary:hover, .form-footer .revision-progress-submit.ant-btn-primary:focus { color: #fff; background: #ad68eb; border-color: #ad68eb; }
.form-footer .revision-progress-submit.ant-btn-primary[disabled] { color: rgba(0,0,0,.25); background: #f5f5f5; border-color: #d9d9d9; }
.one-time-donation-fields .basic-field-value { overflow-wrap: anywhere; }
.field small.budget-total-note { color: #929baa; line-height: 1.6; }
.donation-allocation-prompt { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; }
.donation-allocation-prompt > span, .donation-field-hint { color: #718095; line-height: 1.6; }
.donation-reminder { display: inline-flex; align-items: center; justify-content: center; height: 32px; padding: 0 15px; line-height: 1; color: #fff; background: #1677ff; border-color: #1677ff; box-shadow: 0 2px 0 rgba(0,0,0,.043); }
.donation-reminder:hover, .donation-reminder:focus { color: #1677ff; background: #fff; border-color: #1677ff; box-shadow: 0 2px 0 rgba(0,0,0,.043); }
.project-form-page { display: grid; gap: 20px; min-width: 0; color: #18253c; padding-bottom: 18px; }.form-section { overflow: hidden; }.form-section .detail-section-header > .ant-btn { height: 32px; border-radius: 6px; }.form-fields { display: grid; grid-template-columns: 1fr 1fr; }.field { min-width: 0; display: flex; flex-direction: column; gap: 9px; }.field label { font-weight: 500; line-height: 1.6; }.full { grid-column: 1 / -1; }em { color: #ff4d4f; font-style: normal; margin-right: 3px; }.field > .ant-select,.field > .ant-input-number { width: 100%; }.third-parties { display: flex; align-items: flex-start; gap: 12px; min-height: 32px; }.third-parties span { flex: 1; overflow-wrap: anywhere; padding-top: 5px; }.third-parties .ant-btn { padding-right: 0; }.date-pair { display: flex; gap: 12px; align-items: center; }.date-pair .ant-input { min-width: 0; width: 50%; }.date-pair > span:not(.ant-calendar-picker) { color: #718095; }.amount-fields { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; padding: 20px; background: #f8fbff; border-radius: 10px; }.amount-input { position: relative; display: flex; align-items: center; border: 1px solid transparent; border-radius: 4px; }.amount-input:hover { border-color: #d9e1eb; }.amount-input:focus-within { border-color: #1677ff; box-shadow: 0 0 0 2px rgba(22,119,255,.12); }.amount-input .ant-input-number { width: 100%; }.field small { color: #718095; line-height: 1.6; }.field >>> .rich-editor { border: 1px solid #d9e1eb; border-radius: 6px; overflow: hidden; }.field >>> .rich-toolbar { display: flex; gap: 8px; align-items: center; padding: 8px 12px; background: #fafbfd; border-bottom: 1px solid #e6ebf2; }.field >>> .rich-toolbar button { border: none; border-radius: 4px; padding: 3px 9px; background: transparent; color: #536277; cursor: pointer; }.field >>> .rich-toolbar button:hover { color: #1677ff; background: #eaf3ff; }.field >>> .rich-toolbar button:first-child { font-weight: 800; }.field >>> .rich-toolbar button:nth-child(2) { font-style: italic; }.field >>> .rich-toolbar button:nth-child(3) { text-decoration: underline; }.field >>> .rich-editable:focus { box-shadow: inset 0 0 0 1px #1677ff; }.field >>> .rich-editable p:last-child { margin-bottom: 0; }
.danger-link { color: #ff4d4f; }.row-actions { display: flex; flex-shrink: 0; }.row-actions .ant-btn { padding: 0 8px; }.form-activity { padding: 18px 20px; margin-bottom: 12px; background: #f8fbff; border: 1px solid #e9eff7; border-radius: 10px; }.form-activity dl { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; margin: 14px 0; }.form-activity dt { color: #8491a3; margin-bottom: 5px; }.form-activity dd { margin: 0; overflow-wrap: anywhere; }.form-activity p { line-height: 1.8; margin: 0; white-space: pre-line; }.add-activity { width: 100%; color: #1677ff; }.section-description { color: #718095; line-height: 1.8; }.management-entry-table { table-layout: fixed; }.management-entry-table .management-col-index { width: 70px; }.management-entry-table .management-col-actions { width: 130px; }.management-entry-table th:first-child, .management-entry-table td:first-child, .management-entry-table th:last-child, .management-entry-table td:last-child { text-align: center; }.management-entry-table td { overflow-wrap: anywhere; }.management-entry-table .management-entry-row td { vertical-align: middle; background: #fff; }.management-entry-table th:last-child, .management-entry-table .management-actions { padding-right: 12px; padding-left: 12px; }.management-entry-table .management-actions { white-space: nowrap; }.management-entry-table .management-actions .ant-btn { height: auto; padding: 0 7px; }.attachment-section .detail-section-header { align-items: center; }.attachment-section .detail-section-header > div { display: flex; min-height: 40px; align-items: center; }.attachment-section .detail-section-header h2 { margin: 0; }.form-attachment-list > div { grid-template-columns: minmax(0, 1fr) auto auto auto; }.form-attachment-list strong { overflow-wrap: anywhere; }.form-attachment-list .ant-btn { padding: 0 6px; }.attachment-file-picker { min-width: 0; display: flex; align-items: center; gap: 12px; }.attachment-file-picker >>> .ant-upload .ant-btn { height: 40px; }.attachment-file-picker > span { min-width: 0; color: #536277; overflow-wrap: anywhere; }.attachment-picker > .form-error { margin-left: 108px; }.form-footer { position: sticky; bottom: 0; z-index: 5; border: 1px solid #e6ebf2; border-radius: 12px; background: rgba(255,255,255,.98); box-shadow: 0 -4px 22px rgba(23,56,92,.07); padding: 18px 24px; display: flex; align-items: center; justify-content: space-between; gap: 20px; }.form-footer > span { color: #718095; }.form-footer > div { display: flex; gap: 12px; }.form-footer .ant-btn { min-width: 100px; }.validation-summary { background: #fff6f5; color: #cf1322; border: 1px solid #ffd3d0; border-radius: 12px; padding: 20px 24px; display: flex; gap: 12px; }.validation-summary .anticon { margin-top: 4px; }.validation-summary ul { padding-left: 18px; margin: 8px 0 0; line-height: 1.8; }.modal-form { display: grid; gap: 20px; padding: 0; }.modal-field { display: grid; grid-template-columns: 130px minmax(0, 1fr); gap: 16px; align-items: start; }.modal-field label { text-align: right; }.modal-field > .ant-calendar-picker,.modal-field > .ant-select { width: 100%; }.form-error { color: #ff4d4f; margin: 10px 0 0; }.third-results { margin: 0; }.third-results > div { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; padding: 8px 0; border-bottom: 1px solid #edf1f5; }.third-results span { min-width: 0; flex: 1; padding-top: 5px; line-height: 22px; overflow-wrap: anywhere; }.attachment-preview-image { max-width: 100%; display: block; margin: auto; }.attachment-preview-pdf { width: 100%; height: 65vh; border: 0; }
.management-section { display: contents; }
@media(max-width: 1440px) {.modal-field { grid-template-columns: 120px minmax(0, 1fr); } }
/* 基本信息沿用详情页的双列列表，长内容独占一行。 */
.form-fields.description-grid { padding: 0 22px 22px; gap: 0; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.form-fields > .field, .form-fields .amount-fields > .field { min-height: 76px; padding: 17px 18px; display: grid; align-content: center; gap: 8px; border-bottom: 1px solid #edf1f5; }
.form-fields .field > label, .basic-field-label { color: #7b899b; font-weight: 400; }
.basic-field-value { color: #27384e; font-weight: 500; line-height: 1.6; }
.project-name-item .basic-field-value { line-height: 1.55; }
.form-fields .amount-fields { display: contents; }
.form-fields .amount-fields > .field:first-child { grid-column: 1 / -1; }
.form-fields .amount-fields small { grid-column: 1 / -1; }
.form-fields .amount-input { position: static; max-width: none; gap: 8px; border: 0; box-shadow: none; }
.form-fields .amount-input:hover, .form-fields .amount-input:focus-within { border: 0; box-shadow: none; }
.form-fields .amount-input .ant-input-number { flex: none; width: 190px; }
.form-fields .amount-input .ant-input-number:hover { border-color: #d9e1eb; }
.form-fields .amount-input .ant-input-number-focused { border-color: #1677ff; box-shadow: 0 0 0 2px rgba(22,119,255,.12); }
.amount-unit-outside { flex: none; color: #536277; }
.form-fields .third-parties { align-items: center; }
.form-fields .third-parties span { padding-top: 0; }
.form-fields .third-parties-trigger:hover { border-color: #d9e1eb; }
.form-fields .third-parties-trigger:focus-visible { outline: none; border-color: #1677ff; box-shadow: 0 0 0 2px rgba(22,119,255,.12); }
.third-parties-trigger > .anticon { flex-shrink: 0; color: #bfbfbf; font-size: 12px; }
.form-fields >>> .binary-choice { line-height: 32px; }
.form-fields >>> .binary-choice .ant-radio-wrapper { display: inline-flex; align-items: center; line-height: 24px; }
.binary-choice >>> .ant-radio { display: block; flex: none; vertical-align: middle; }
.binary-choice >>> .ant-radio + span { display: block; line-height: 24px; }
.binary-choice >>> .ant-radio-wrapper + .ant-radio-wrapper { margin-left: 32px; }
.form-fields .execution-period .date-pair { width: 100%; }
.execution-period >>> .execution-date-picker { flex: 1; min-width: 0; width: 0; }
.execution-period >>> .execution-date-picker .ant-input { width: 100%; }
.form-fields .rural-field { grid-column: 1; }
.form-fields .field > .ant-input, .form-fields .date-pair >>> .ant-input, .form-fields .amount-input .ant-input-number { border-color: transparent; background: transparent; box-shadow: none; }
.form-fields .field > .ant-input:hover, .form-fields .date-pair >>> .ant-input:hover { border-color: #d9e1eb; }
.form-fields .field > .ant-input:focus, .form-fields .date-pair >>> .ant-input:focus { border-color: #1677ff; box-shadow: 0 0 0 2px rgba(22,119,255,.12); }
.form-fields >>> .ant-select-selection { border-color: transparent; background: transparent; }
.form-fields >>> .ant-select-selection:hover { border-color: #d9e1eb; }
.form-fields >>> .ant-select-focused .ant-select-selection { border-color: #1677ff; }
.form-fields .field > .ant-input { padding-left: 12px; padding-right: 12px; }
.empty-hint { font-weight: 400; }
/* 本页与填写弹窗统一输入字号、内边距和单行垂直对齐。 */
.project-form-page >>> input.ant-input,
.modal-form >>> input.ant-input,
.ant-input-search >>> input.ant-input { height: 40px; padding: 0 12px; line-height: normal; }
.project-form-page >>> textarea.ant-input { padding: 10px 12px; line-height: 24px; }
.project-form-page >>> .ant-select-selection__rendered,
.modal-form >>> .ant-select-selection__rendered { margin-left: 12px; margin-right: 12px; line-height: 38px; }
.project-form-page >>> .ant-select-selection--multiple { min-height: 40px; padding-bottom: 0; }
.project-form-page >>> .ant-select-selection--multiple .ant-select-selection__choice { height: 28px; margin-top: 5px; line-height: 26px; }
.project-form-page >>> .ant-select-selection--multiple .ant-select-search--inline { height: 38px; margin-top: 0; }
.field >>> .rich-editable { min-height: 138px; outline: none; overflow-wrap: anywhere; padding: 12px; line-height: 24px; }
.field >>> .rich-image-input { display: none; }
.field >>> .rich-editable table { width: 100%; margin: 10px 0; border-collapse: collapse; table-layout: fixed; }
.field >>> .rich-editable td, .field >>> .rich-editable th { min-width: 80px; height: 36px; padding: 6px 8px; border: 1px solid #d9e1eb; vertical-align: top; }
.field >>> .rich-editable img { display: block; width: auto; max-width: 400px; height: auto; max-height: 400px; margin: 10px 0; border-radius: 6px; object-fit: contain; }
.modal-form >>> .ant-select-auto-complete .ant-select-selection__rendered { margin: 0; }
.ant-input-search >>> .ant-input-search-button { height: 40px; }
.form-fields >>> textarea.resizable-textarea { height: 40px; min-height: 40px; padding: 7px 12px; line-height: 24px; resize: vertical; overflow: auto; }

/* 基本信息填写态与查看态对齐：无水平缩进，已填文字使用同一颜色和字重。 */
.form-fields >>> input.ant-input {
  padding-left: 12px;
  padding-right: 12px;
  color: #27384e;
  font-weight: 500;
}
.form-fields >>> textarea.ant-input {
  padding-left: 12px;
  padding-right: 12px;
  color: #27384e;
  font-weight: 500;
}
.form-fields >>> .ant-input-number-input {
  padding-left: 12px;
  padding-right: 12px;
  color: #27384e;
  font-weight: 500;
}
.form-fields >>> .ant-select-selection__rendered {
  margin-left: 12px;
  margin-right: 12px;
}
.form-fields >>> .ant-select-selection-selected-value,
.form-fields >>> .ant-select-selection__choice__content {
  color: #27384e;
  font-weight: 500;
}
.form-fields .third-parties-trigger { width: 100%; min-height: 40px; padding: 7px 12px; border: 1px solid transparent; border-radius: 4px; background: transparent; color: #27384e; font-family: inherit; line-height: 24px; text-align: left; cursor: pointer; font-weight: 500;
}
.form-fields >>> .target-select .ant-select-selection__choice {
  height: 38px;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  line-height: 38px;
}
.form-fields >>> .target-select .ant-select-selection__choice__content {
  max-width: none;
  overflow: visible;
}
.form-fields >>> .target-select .ant-select-selection__choice__content::after { content: '、'; }
.form-fields >>> .target-select .ant-select-selection__choice:nth-last-child(2) .ant-select-selection__choice__content::after { content: ''; }
.form-fields >>> .target-select .ant-select-selection__choice__remove { display: none; }
.modal-form >>> .people-select .ant-select-selection__choice__content { overflow: hidden; text-overflow: ellipsis; color: #27384e; font-size: var(--edit-input-size); font-weight: 500; }
.budget-section .detail-section-header { align-items: center; }
.budget-section .detail-section-header > div { display: flex; align-items: center; min-height: 40px; }
.budget-section .detail-section-header h2 { margin: 0; }
.area-section .detail-section-header { align-items: center; }
.area-section .detail-section-header > div { display: block; min-height: 0; }
.area-section .detail-section-header h2 { margin: 0 0 4px; }
.area-entry-table { table-layout: fixed; }
.area-entry-table .index-col { width: 70px; }
.area-entry-table .action-col { width: 110px; }
.area-entry-table th:first-child, .area-entry-table td:first-child, .area-entry-table th:last-child, .area-entry-table td:last-child { text-align: center; }
.area-entry-table .area-entry-row td { vertical-align: middle; background: #fff; }
.area-entry-table .action-col, .area-entry-table .area-actions { padding-right: 12px; padding-left: 12px; }
.area-entry-table .area-actions { white-space: nowrap; }
.area-entry-table .area-actions .ant-btn { height: auto; padding: 0 7px; }
.detail-table tr.review-row-has-comment { cursor: pointer; }
.detail-table tr.review-row-has-comment > td { background: #fff1f0; }
.detail-table tr.review-row-has-comment:hover > td { background: #ffe7e5; }
.detail-table tr.review-row-has-comment:focus-visible { outline: 2px solid #ff7875; outline-offset: -2px; }
.row-review-anchor { display: block; width: 100%; }
.row-review-content { width: 300px; max-width: 60vw; }
.row-review-content > div { display: flex; align-items: flex-start; gap: 10px; }
.row-review-content .anticon { flex: none; display: inline-flex; align-items: center; justify-content: center; height: 24px; margin-top: 0; color: #faad14; font-size: 16px; }
.row-review-content p { flex: 1; min-width: 0; margin: 0 0 14px; font-size: 16px; line-height: 24px; overflow-wrap: anywhere; white-space: pre-wrap; }
.row-review-content .ant-btn { display: block; margin-left: auto; }
.area-picker { display: grid; width: 470px; max-width: 100%; gap: 16px; margin: 0 auto; padding: 0; }

.area-picker-row .ant-select { width: 100%; }

.team-section .detail-section-header > div { display: block; min-height: 0; }
.team-section .detail-section-header h2 { margin: 0 0 4px; }
.team-entry-table .team-col-index { width: 70px; }
.team-entry-table .team-col-actions { width: 110px; }
.team-entry-table th:first-child, .team-entry-table td:first-child, .team-entry-table th:last-child, .team-entry-table td:last-child { text-align: center; }
.team-entry-table td { white-space: pre-line; }
.team-entry-table .team-entry-row td { vertical-align: middle; background: #fff; }
.team-entry-table th:last-child, .team-entry-table .team-actions { padding-right: 12px; padding-left: 12px; }
.team-entry-table .team-actions { white-space: nowrap; }
.team-entry-table .team-actions .ant-btn { height: auto; padding: 0 7px; }

.team-picker .ant-input { width: 100%; }

.output-empty-add { cursor: pointer; border-radius: 8px; }
.output-empty-add >>> .ant-empty-description { color: #5b8ff9; }
.output-empty-add:focus-visible { outline: 2px solid #1677ff; outline-offset: 4px; }

.output-modal-form .modal-field.activity-divider { padding-top: 16px; border-top: 1px dashed #d9e1eb; }
.output-modal-form >>> .ant-select-selection--multiple,
.output-modal-form >>> .ant-select-selection--multiple .ant-select-selection__rendered { min-height: 40px; }
.output-modal-form >>> .ant-select-selection--multiple .ant-select-search--inline { height: 38px; }

.modal-form .modal-field.has-field-error { row-gap: 6px; }
.modal-field > .modal-field-error { grid-column: 2; margin: 0; }
.activity-period-inputs { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: 10px; }
.activity-period-inputs .ant-input { min-width: 0; }
.activity-period-inputs >>> .ant-calendar-picker { min-width: 0; width: 100%; }
.activity-period-inputs > span:not(.ant-calendar-picker) { color: #718095; }
.outputs-body { display: block; }
.form-output .output-standard > div { min-height: calc(1.55em + 8px); display: flex; flex-direction: column; justify-content: center; }
.form-output + .form-output { padding-top: 0; border-top: 0; }
.form-output .row-actions .ant-btn + .ant-btn { margin-left: 0; }
.form-output > .output-title .row-actions .danger-link > span { color: #ff4d4f !important; }
.form-output .activity-card > p { white-space: pre-line; }
.form-output .form-activity { background: #fff; }
.form-output .form-activity .row-actions .ant-btn:first-child { padding: 4px 9px; border-radius: 6px; color: #168b5a; background: #e8f8f0; }
.form-output .form-activity .row-actions { gap: 8px; }
.form-output .form-activity .row-actions .danger-link { border-radius: 6px; color: #ff4d4f !important; background: #e8f8f0; font-weight: 400 !important; }
.form-output .form-activity .row-actions .danger-link:hover, .form-output .form-activity .row-actions .danger-link:focus { color: #ff4d4f !important; background: #fff; }
.form-output .add-activity { width: calc(100% - 32px); margin: 0 16px 16px; border-color: #b7ebd0; border-style: dashed; color: #168b5a !important; background: #e8f8f0; }
.form-output .add-activity:hover, .form-output .add-activity:focus { border-color: #18a66a; color: #168b5a !important; background: #fff; }
.add-output { border-color: #91d5ff; border-style: dashed; color: #096dd9 !important; background: #e6f7ff; }
.add-output:hover, .add-output:focus { border-color: #40a9ff; color: #096dd9 !important; background: #fff; }
.add-more-attachment { border-color: #91d5ff; border-style: dashed; color: #096dd9 !important; background: #e6f7ff; }
.add-more-attachment:hover, .add-more-attachment:focus { border-color: #40a9ff; color: #096dd9 !important; background: #fff; }
.form-output .row-actions { display: flex; flex: none; margin-left: auto; gap: 8px; }
.form-output .row-actions .ant-btn { height: auto; padding: 4px 9px; border-radius: 6px; font-weight: 400 !important; }
.form-output > .output-title .row-actions .ant-btn { background: #e6f7ff; }
.form-output > .output-title .row-actions .ant-btn:first-child { color: #096dd9; }
.form-output > .output-title .row-actions .danger-link { color: #ff4d4f !important; }
.form-output >>> .row-actions .ant-btn > span { padding: 0; border-radius: 0; color: inherit !important; background: transparent; font-weight: 400 !important; }
.field >>> .rich-editor.rich-review-has-comment .rich-editable { background: #fff1f0; }
/* 普通录入弹窗共用标签列，长标签在 140px 内换行。 */
.area-picker,
.modal-form { display: grid; width: 470px; max-width: 100%; margin: 0 auto; padding: 0; grid-template-columns: max-content minmax(0, 1fr); gap: 16px 18px; }
.area-picker .area-picker-row,
.modal-form .modal-field { display: grid; grid-column: 1 / -1; grid-template-columns: subgrid; column-gap: 18px; row-gap: 0; align-items: start; padding-right: 0; padding-left: 0; }
.area-picker .area-picker-row > label,
.modal-form .modal-field > label { display: block; box-sizing: border-box; min-width: 0; max-width: 140px; min-height: 40px; margin: 0; padding-top: 9px; color: #27384e; text-align: right; line-height: 22px; white-space: normal; overflow-wrap: anywhere; }
.area-picker .area-picker-row > :not(label),
.modal-form .modal-field > :not(label) { min-width: 0; }
.area-picker > .form-error { grid-column: 2; margin: -4px 0 0; }
/* 录入弹窗独立声明样式，避免挂载到 body 后丢失页面祖先样式。 */
.team-picker, .attachment-picker { padding: 0; }

.modal-form >>> .ant-select-auto-complete .ant-input { padding: 0 12px; height: 40px; }
.modal-form >>> .ant-select-selection--multiple { min-height: 40px; }
.modal-form >>> .ant-select-selection--multiple .ant-select-selection__rendered { min-height: 38px; line-height: 38px; }
.modal-form >>> .ant-select-selection--multiple .ant-select-search--inline { height: 38px; }
.output-review-trigger { cursor: pointer; }
.output-review-trigger:hover { background-color: #ffe7e5 !important; }
.output-review-trigger:focus-visible { outline: 2px solid #ff7875; outline-offset: -2px; }
.form-fields.green-home-basic-fields .amount-fields > .field:first-child { grid-column: auto; }
.form-fields >>> textarea.organization-overview-input { height: auto; min-height: 62px; }
.organization-member-picker >>> input.ant-input { box-sizing: border-box; height: 40px; padding: 0 12px; line-height: normal; }
.organization-members-table .team-actions { white-space: nowrap; }
.organization-members-table .team-actions .ant-btn { height: auto; padding: 0 7px; }
.organization-members-table .organization-work-type-col { width: 150px; }
.organization-members-table th:last-child, .organization-members-table .team-actions { text-align: center; }
.organization-members-table th:first-child, .organization-members-table td:first-child { text-align: center; }
.field >>> .rich-editable:empty::before { content: attr(data-placeholder); white-space: pre-wrap; color: #5b8ff9; pointer-events: none; }
.management-entry-table .management-risk-level-col { width: 70px; }

/* 项目编辑模块外围留白统一由内容容器负责。 */
.project-module-content { padding: 24px; }
.project-module-content .detail-table-wrap { margin: 0; }
.rich-fields { display: grid; padding: 0; gap: 32px; }
.rich-fields .field, .team-experience { gap: 8px; }
.team-experience { padding: 0; margin-top: 32px; }
.organization-table-heading { margin: 32px 0 8px; }
.project-module-content > .management-section:first-child > .organization-table-heading { margin-top: 0; }
.project-module-content > .rich-fields:not(:first-child) { margin-top: 32px; }
.project-module-content > .form-fields { padding: 0; }
.project-module-content .organization-overview-field,
.grass-growth-fields > .field:first-child { min-height: 0; padding-top: 0; align-content: start; }
.project-module-content .organization-overview-field > label,
.grass-growth-fields > .field > label { font-weight: 500; line-height: 1.6; }
.project-module-content >>> .budget-sheet-list { padding: 0; }
.project-module-content .attachment-list,
.project-module-content .attachment-empty-add,
.project-module-content .output-empty-add,
.project-module-content .audit-timeline { margin: 0; padding: 0; }
.project-module-content .output-block { margin: 0 0 24px; }
.project-module-content .add-output { width: 100%; margin: 0; }
.project-module-content >>> .budget-sheet-row:first-child { padding-top: 0; min-height: 60px; align-items: start; }
.project-module-content .add-more-attachment { width: 100%; margin: 16px 0 0; }
/* 活动执行人员保持单行，已选姓名用顿号连接。 */
.modal-form >>> .people-select .ant-select-selection--multiple { height: 40px; min-height: 40px; padding: 0; }
.modal-form >>> .people-select .ant-select-selection--multiple .ant-select-selection__rendered { box-sizing: border-box; height: 38px; min-height: 38px; line-height: 24px; margin: 0 30px 0 11px; padding: 7px 0; }
.modal-form >>> .people-select .ant-select-selection__rendered > ul { display: flex; flex-wrap: nowrap; align-items: center; height: 24px; min-height: 24px; margin: 0; }
.modal-form >>> .people-select .ant-select-selection--multiple .ant-select-selection__placeholder { top: 7px; height: 24px; margin: 0; line-height: 24px; left: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.modal-form >>> .people-select .ant-select-selection__choice { flex-shrink: 1; min-width: 0; max-width: calc(100% - 4px); height: 24px; margin: 0; padding: 0; border: 0; background: transparent; line-height: 24px; }
.modal-form >>> .people-select .ant-select-arrow { top: 50%; margin-top: 0; transform: translateY(-50%); }
.modal-form >>> .people-select .ant-select-search--inline { flex: 1; min-width: 4px; height: 24px; margin: 0; }
.modal-form >>> .people-select .ant-select-search__field { max-width: 100%; height: 24px; padding-top: 0; padding-bottom: 0; line-height: 24px; }
.modal-form >>> .people-select .ant-select-selection__rendered::after, .modal-form >>> .people-select .ant-select-selection__rendered > ul::before, .modal-form >>> .people-select .ant-select-selection__rendered > ul::after { display: none; content: none; }
.grass-decision-table th:last-child, .grass-decision-table td:last-child { text-align: center; }
.grass-decision-table >>> input.grass-decision-input.ant-input { height: 40px; padding: 0; border-color: transparent; border-radius: 0; background: transparent; box-shadow: none; }
.grass-decision-table >>> input.grass-decision-input.ant-input:focus { padding: 0 11px; border-color: #40a9ff; box-shadow: 0 0 0 2px rgba(24,144,255,.2); }
.grass-decision-table >>> input.grass-decision-input::placeholder { color: #5b8ff9; opacity: 1; }
.grass-fundraising-table th:first-child, .grass-fundraising-table td:first-child,
.grass-fundraising-table th:nth-child(3), .grass-fundraising-table td:nth-child(3),
.grass-fundraising-table th:nth-child(4), .grass-fundraising-table td:nth-child(4),
.grass-fundraising-table th:last-child, .grass-fundraising-table td:last-child { text-align: center; }
.grass-fundraising-table .team-actions { white-space: nowrap; }
.grass-fundraising-table .team-actions .ant-btn { padding: 0 7px; }
.grass-fundraising-table >>> .ant-input-number { width: 100%; }
.third-picker { display: grid; width: 470px; max-width: 100%; margin: 0 auto; padding: 0; gap: 16px; }
.third-picker > .ant-input-search { width: 100%; margin-top: 32px; }
.third-picker .third-results > div:last-child { border-bottom: 0; padding-bottom: 0; }
.third-picker >>> input.ant-input { height: 40px; padding: 0 11px; }
.third-picker >>> input.ant-input::placeholder { color: #5b8ff9; opacity: 1; }
.third-picker >>> .ant-input-search-button, .third-picker .ant-btn { height: 40px; box-shadow: 0 2px 0 rgba(0,0,0,.043); }
.third-selection-wrap { margin: 0; border-radius: 4px; }
.third-selection-table { min-width: 0; table-layout: fixed; }
.third-selection-table td:first-child { white-space: normal; overflow-wrap: anywhere; }
.third-selection-table td:first-child:not(.third-selection-empty),
.third-picker .third-results > div > span { font-size: 16px; }
.third-selection-table th { height: 40px; padding: 9px 12px; line-height: 20px; }
.third-selection-table td { height: 48px; padding: 9px 12px; line-height: 20px; vertical-align: middle; }
.third-selection-table th:last-child, .third-selection-table td:last-child { text-align: center; }
.third-delete-text { padding: 0; border: 0; background: transparent; color: #ff4d4f; font: inherit; line-height: 20px; cursor: pointer; }
.third-delete-text:hover { color: #ff7875; }
.third-delete-text:focus-visible { outline: 2px solid #ff7875; outline-offset: 2px; }
.third-picker >>> .ant-input-search .ant-input-group { border-radius: 4px; }
.third-picker >>> .ant-input-search input.ant-input { border-radius: 4px 0 0 4px; }
.third-picker >>> .ant-input-search .ant-input-search-button { border-radius: 0 4px 4px 0; }
.third-selection-table .third-selection-empty { color: #718095; text-align: center; }
.third-add-text { flex-shrink: 0; height: 32px; padding: 0; border: 0; background: transparent; color: #1677ff; font: inherit; cursor: pointer; }
.third-add-text:hover { color: #40a9ff; }
.third-add-text:focus-visible { outline: 2px solid #1677ff; outline-offset: 2px; }
.third-add-text:disabled { color: #bfbfbf; cursor: default; }
</style>

<style>
.project-review-comment { --review-comment-font-size: 16px; --review-comment-line-height: 24px; --review-comment-icon-size: 16px; --review-comment-icon-offset: 0px; }
.project-review-comment .review-comment-bubble .anticon { flex: none; display: inline-flex; align-items: center; justify-content: center; height: 24px; }
.project-execution-calendar .ant-calendar { box-shadow: 0 8px 24px rgba(24,37,60,.2), 0 2px 6px rgba(24,37,60,.12); }
.risk-target-tree-dropdown .ant-select-tree li { white-space: normal; }
.risk-target-tree-dropdown .ant-select-tree-node-content-wrapper { height: auto; min-height: 24px; white-space: normal; vertical-align: top; }
.risk-target-tree-dropdown .ant-select-tree-title { white-space: normal; overflow-wrap: anywhere; line-height: 24px; }
</style>
<style scoped>
/* Keep these rules after the shared compact modal control heights. */
.risk-target-input >>> .risk-target-tree .ant-select-selection--single { height: auto; min-height: 40px; }
.risk-target-input >>> .risk-target-tree .ant-select-selection--single .ant-select-selection__rendered { min-height: 38px; line-height: 24px; padding: 7px 0; }
.risk-target-input >>> .risk-target-tree .ant-select-selection-selected-value { float: none; width: 100%; white-space: normal; overflow: visible; overflow-wrap: anywhere; text-overflow: clip; }
</style>
