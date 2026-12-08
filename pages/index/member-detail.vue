<template>
	<qm-page title="会员档案" appearance="archive">
		<view v-if="loading && !member"
			><view class="qm-skeleton" /><view class="qm-skeleton" /></view
		><view v-if="error" class="qm-error" role="alert"
			>{{ error }}<button class="qm-inline" @tap="load">重新加载</button></view
		>
		<template v-if="member">
			<view class="archive-identity">
				<image
					class="archive-emblem"
					src="/static/member-detail/profile-emblem.svg"
					mode="aspectFit"
					aria-hidden="true"
				/>
				<view class="archive-profile-heading">
					<view class="archive-avatar">{{ name.slice(0, 1) }}</view>
					<view class="archive-name-line">
						<text class="archive-name">{{ name }}</text>
						<text class="archive-member-tag">{{ cards.length ? "持卡人" : "未开卡" }}</text>
						<text v-if="recentService && member.phone" class="archive-phone">{{ member.phone }}</text>
					</view>
				</view>
				<view class="archive-highlight">
					<view class="archive-highlight-icon" aria-hidden="true">
						<image src="/static/member-detail/profile-service.svg" mode="aspectFit" />
					</view>
					<view class="archive-highlight-copy">
						<text>{{ recentService ? "最近服务" : "手机号" }}</text>
						<text>{{ recentService || member.phone || "未填写" }}</text>
					</view>
				</view>
				<view class="archive-identity-meta">
					<view>
						<text>来源 {{ sources[member.source] || "未标记" }}</text>
						<text>最近消费 {{ member.lastConsumeTime ? date(member.lastConsumeTime, true) : "暂无" }}</text>
					</view>
					<button class="archive-edit" aria-label="编辑会员资料" @tap="editMember">
						<text>编辑资料</text>
					</button>
				</view>
			</view>
			<view class="archive-tabs" role="group" aria-label="会员档案分类">
				<button
					v-for="t in tabs"
					:key="t.value"
					:class="{ 'is-active': tab === t.value }"
					:aria-pressed="tab === t.value"
					@tap="switchTab(t.value)"
				>
					{{ t.label }}<text v-if="t.value === 'cards'">{{ cards.length }}</text>
				</button>
			</view>
			<template v-if="tab === 'cards'">
				<text v-if="cards.length" class="archive-section-title">次卡明细</text>
				<qm-card
					v-for="card in cards"
					:key="card.id"
					:card="card"
					appearance="archive"
					show-actions
					@manage="manage(card)"
					@deduct="deductCard(card)"
				/>
				<view v-if="!cards.length && !loading && !error" class="qm-empty"
					><text>还没有次卡</text><text>开通次卡后，可为美睫服务扣次。</text
					><qm-button @click="action('openCard')">开通次卡</qm-button></view
				></template
			>
			<template v-else
				><view v-if="tab === 'records'" class="qm-chips"
					><button
						v-for="option in settlementFilters"
						:key="option.value"
						class="qm-chip"
						:class="{ 'is-active': filter === option.value }"
						@tap="setFilter(option.value)"
					>
						{{ option.label }}
					</button></view
				><view v-if="tab === 'flows'" class="qm-field"
					><text class="qm-label">次卡</text
					><cl-select
						v-model="flowCardId"
						:options="flowCardOptions"
						@change="reloadRows"
				/></view>
				<view v-if="tab === 'sms'" class="qm-chips"
					><button
						v-for="status in smsFilters"
						:key="status.value"
						class="qm-chip"
						:class="{ 'is-active': smsStatus === status.value }"
						@tap="setSmsStatus(status.value)"
					>
						{{ status.label }}
					</button></view
				><view v-if="tab === 'flows'" class="qm-chips"
					><button
						v-for="t in flowTypes"
						:key="t"
						class="qm-chip"
						:class="{ 'is-active': filter === t }"
						@tap="setFilter(t)"
					>
						{{ t || "全部变更" }}
					</button></view
				><view v-if="tab === 'sms'" class="qm-notice"
					>{{ smsSummary?.ready ? "消费通知服务可用" : "消费通知暂不可用"
					}}<text v-if="smsSummary?.latest">
						· 最近通知
						{{
							smsSummary.latest.statusText ||
							smsStatuses[smsSummary.latest.status] ||
							"未知"
						}}</text
					></view
				>
				<view v-if="listLoading && !rows.length" class="qm-skeleton" /><view
					v-if="listError"
					class="qm-error"
					role="alert"
					>{{ listError }}<button class="qm-inline" @tap="fetchRows()">重试</button></view
				>
				<view v-if="rows.length" class="qm-panel archive-list"
					><template v-for="row in rows" :key="row.id"
						><button v-if="tab === 'records'" class="qm-row" @tap="recordDetail(row)">
							<view class="qm-row__copy"
								><text>{{ row.serviceItemName || "服务项目未记录" }}<text class="archive-count">{{ settlementValue(row) }}</text></text
								><text>{{ settlementLabel(row) }} · {{ date(row.consumeTime) }}</text
								><text v-if="row.remark">{{ row.remark }}</text></view
							><image
								class="qm-chevron"
								src="/static/business/v53/chevron.svg"
							/></button
						><view v-else-if="tab === 'flows'" class="qm-row"
							><view class="qm-row__copy"
								><text>{{ row.changeType }} · {{ row.cardName || "次卡" }}</text
								><text
									>{{ date(row.createTime) }} · {{ row.beforeTimes ?? "—" }} →
									{{ row.afterTimes ?? "—" }} 次</text
								><text v-if="row.remark">{{ row.remark }}</text></view
							><text class="archive-count"
								>{{ row.changeTimes > 0 ? "+" : ""
								}}{{ row.changeTimes ?? "—" }} 次</text
							></view
						><view v-else class="qm-row"
							><view class="qm-row__copy"
								><text>{{ row.phone || member.phone || "消费通知" }}</text
								><text>{{ date(row.lastSendTime || row.createTime) }}</text
								><text v-if="row.reason">{{ row.reason }}</text></view
							><text
								class="qm-tag"
								:class="{
									'is-success': row.sendStatus === 1,
									'is-danger': row.sendStatus === 2,
								}"
								>{{ smsStatuses[row.sendStatus] || "未知" }}</text
							></view
						></template
					></view
				>
				<view v-else-if="!listLoading && !listError" class="qm-empty"
					><text>{{
						tab === "records"
							? "还没有消费记录"
							: tab === "flows"
								? "还没有次卡流水"
								: "还没有短信记录"
					}}</text
					><text>{{
						filter || flowCardId || smsStatus !== -1
							? "更换筛选条件后再试"
							: "完成业务后，记录会显示在这里"
					}}</text></view
				><button
					v-if="rows.length < total"
					class="qm-inline"
					:disabled="listLoading"
					@tap="more"
				>
					{{ listLoading ? "正在加载…" : "加载更多" }}
				</button> </template
			>
			<view v-if="member.remark" class="archive-remark">
				<text>备注</text><text>{{ member.remark }}</text>
			</view>
			<button
				class="archive-more"
				:aria-expanded="profileVisible"
				@tap="profileVisible = !profileVisible"
			>
				{{ profileVisible ? "收起会员资料" : "查看会员资料" }}
			</button>
			<view v-if="profileVisible" class="qm-panel archive-contact"
				>
				<view class="qm-kv"><text>手机号</text><text>{{ member.phone || "未填写" }}</text></view>
				<view class="qm-kv"
					><text>微信昵称</text><text>{{ member.nickName || "未填写" }}</text></view
				><view class="qm-kv"
					><text>微信号</text><text>{{ member.wechatNo || "未填写" }}</text></view
				><view class="qm-kv"
					><text>性别</text
					><text>{{ ["未知", "男", "女"][member.gender || 0] }}</text></view
					><view class="qm-kv"
						><text>加入时间</text><text>{{ date(member.createTime, true) }}</text></view
				></view
			>
		</template>
		<template #footer
			><view v-if="member" class="qm-pair archive-footer"
				><qm-button variant="secondary" @click="action('openCard')"
					>为会员开卡</qm-button
				><qm-button @click="action('consume')">登记消费</qm-button></view
			><qm-button v-else variant="secondary" @click="router.switchTab('member')"
				>返回会员列表</qm-button
			></template
		>
		<qm-member-business-sheet ref="businessSheet" @saved="load" />
	</qm-page>
</template>
<script setup lang="ts">
import { ref, computed, onUnmounted } from "vue";
import { onLoad, onShow } from "@dcloudio/uni-app";
import dayjs from "dayjs";
import { useCool } from "/@/cool";
import MemberService from "../../service/member/info";
import CardService from "../../service/member/card-account";
import FlowService from "../../service/member/card-flow";
import RecordService from "../../service/member/consume-record";
import SmsService from "../../service/member/consume-notice-sms";
import { settlementFilters, settlementLabel, settlementValue } from "./utils/consume-settlement";
import QmMemberBusinessSheet from "./components/qm-member-business-sheet.vue";
const businessSheet = ref<InstanceType<typeof QmMemberBusinessSheet>>();
import QmPage from "./components/qm-page.vue";
import QmButton from "./components/qm-button.vue";
import QmCard from "./components/qm-card.vue";
const { router } = useCool(),
	members = new MemberService(),
	cardService = new CardService(),
	flowService = new FlowService(),
	recordService = new RecordService(),
	smsService = new SmsService();
const id = ref(0),
	member = ref<any>(null),
	summary = ref<any>(null),
	profileVisible = ref(false),
	cards = ref<any[]>([]),
	smsSummary = ref<any>(),
	tab = ref("cards"),
	loading = ref(false),
	error = ref(""),
	rows = ref<any[]>([]),
	listLoading = ref(false),
	listError = ref(""),
	total = ref(0),
	page = ref(1),
	filter = ref("");
let dirty = false,
	initialized = false,
	generation = 0;
const flowCardId = ref(0),
	smsStatus = ref(-1);
const flowCardOptions = computed(() => [
	{ label: "全部次卡", value: 0 },
	...cards.value.map((card) => ({ label: card.cardName || "会员次卡", value: card.id })),
]);
const recentService = ref("");
const name = computed(() => member.value?.name || member.value?.nickName || "未命名会员");
const sources = { 1: "抖音", 2: "美团", 3: "朋友介绍" },
	tabs = [
		{ label: "次卡", value: "cards" },
		{ label: "消费记录", value: "records" },
		{ label: "次卡流水", value: "flows" },
		{ label: "短信日志", value: "sms" },
	],
	flowTypes = ["", "开卡", "扣次", "补次", "手工调整", "停用", "启用", "作废"],
	smsStatuses = ["发送中", "已发送", "发送失败", "已跳过"];
const smsFilters = [
	{ label: "全部状态", value: -1 },
	...smsStatuses.map((label, value) => ({ label, value })),
];
function date(value?: string, short = false) {
	return value && dayjs(value).isValid()
		? dayjs(value).format(short ? "MM.DD" : "MM.DD HH:mm")
		: "未记录";
}
async function load() {
	if (loading.value) return;
	loading.value = true;
	error.value = "";
	try {
		if (!id.value) throw new Error("缺少会员编号，请返回列表选择");
		const m: any = await members.info({ id: id.value });
		if (!m?.id) throw new Error("未找到该会员");
		member.value = m;
		const results = await Promise.allSettled([
			cardService.list({ memberId: id.value }),
			cardService.summary({ memberId: id.value }),
			smsService.summary({ memberId: id.value }),
			recordService.page({
				memberId: id.value,
				page: 1,
				size: 1,
				order: "consumeTime",
				sort: "desc",
			}),
		]);
		const recentRecord = results[3].status === "fulfilled"
			? (results[3].value as any)?.list?.[0]
			: undefined;
		recentService.value = recentRecord?.serviceItemName || "";
		member.value.lastConsumeTime = recentRecord?.consumeTime;
		if (results[0].status === "fulfilled") cards.value = (results[0].value || []) as any[];
		else throw results[0].reason;
		if (results[1].status === "fulfilled") summary.value = results[1].value;
		else summary.value = null;
		if (results[2].status === "fulfilled") smsSummary.value = results[2].value;
		dirty = false;
		if (tab.value !== "cards") await fetchRows();
	} catch (e: any) {
		error.value = e?.message || "会员档案加载失败";
	} finally {
		loading.value = false;
		initialized = true;
	}
}
async function fetchRows(append = false) {
	const seq = ++generation;
	const selected = tab.value;
	if (selected === "cards") return;
	listLoading.value = true;
	listError.value = "";
	try {
		const service =
			selected === "records"
				? recordService
				: selected === "flows"
					? flowService
					: smsService;
		const data: any = await service.page({
			memberId: id.value,
			page: page.value,
			size: 15,
			...(selected === "records"
				? { order: "consumeTime", sort: "desc", settlementMode: filter.value || undefined }
				: selected === "flows"
					? {
							cardAccountId: flowCardId.value || undefined,
							changeType: filter.value || undefined,
						}
					: { sendStatus: smsStatus.value === -1 ? undefined : smsStatus.value }),
		});
		if (seq !== generation) return;
		rows.value = append ? [...rows.value, ...(data.list || [])] : data.list || [];
		total.value = data.pagination?.total ?? data.total ?? rows.value.length;
	} catch (e: any) {
		if (seq !== generation) return;
		listError.value = e?.message || "记录加载失败";
		if (append) page.value--;
	} finally {
		if (seq === generation) listLoading.value = false;
	}
}
function switchTab(value: string) {
	if (tab.value === value) return;
	tab.value = value;
	filter.value = "";
	flowCardId.value = 0;
	smsStatus.value = -1;
	rows.value = [];
	total.value = 0;
	page.value = 1;
	fetchRows();
}
function reloadRows() {
	page.value = 1;
	rows.value = [];
	return fetchRows();
}
function setSmsStatus(value: number) {
	smsStatus.value = value;
	reloadRows();
}
function setFilter(value: string) {
	filter.value = value;
	page.value = 1;
	rows.value = [];
	fetchRows();
}
function more() {
	if (listLoading.value) return;
	page.value++;
	fetchRows(true);
}
function action(value: string) {
	if (value === "openCard") return businessSheet.value?.openCard(member.value);
	router.push({
		path: "/pages/index/member-action",
		query: {
			memberId: id.value,
			type: value === "other" ? "other" : undefined,
		},
	});
}
function deductCard(card: any) {
	router.push({
		path: "/pages/index/member-action",
		query: { memberId: id.value, cardId: card.id },
	});
}
function editMember() {
	router.push({ path: "/pages/index/member-form", query: { id: id.value } });
}
function manage(card: any) {
	router.push({
		path: "/pages/index/card-manage",
		query: { memberId: id.value, cardId: card.id },
	});
}
function recordDetail(row: any) {
	router.push({
		path: "/pages/index/consume-detail",
		query: { id: row.id },
		params: {
			record: {
				...row,
				memberId: id.value,
				memberName: name.value,
				memberPhone: member.value.phone,
			},
		},
	});
}
function markDirty(changedId?: number) {
	if (!changedId || changedId === id.value) dirty = true;
}
uni.$on("chime:member-changed", markDirty);
uni.$on("chime:members-changed", markDirty);
uni.$on("chime:card-templates-changed", markDirty);
onUnmounted(() => {
	uni.$off("chime:member-changed", markDirty);
	uni.$off("chime:members-changed", markDirty);
	uni.$off("chime:card-templates-changed", markDirty);
});
onShow(() => {
	if (initialized && dirty) load();
});
onLoad(async (q) => {
	id.value = Number(q?.id) || 0;
	await load();
	if (member.value && q?.action) action(q.action);
});
</script>
<style scoped lang="scss">
.archive-identity {
	position: relative;
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	overflow: hidden;
	min-height: 330rpx;
	box-sizing: border-box;
	border-radius: 28rpx;
	padding: 28rpx 32rpx 20rpx;
	background: linear-gradient(132deg, #3e2b5b, #352449 23%, #1c112b 51%, #180f22 78%, #4d3564);
	color: #ffe7d0;
	&::before {
		content: "";
		position: absolute;
		top: 44rpx;
		left: -12rpx;
		width: 210rpx;
		height: 366rpx;
		border-radius: 20rpx;
		background: linear-gradient(124deg, transparent, #c7a8ef4f, transparent);
		transform: rotate(35deg);
		pointer-events: none;
	}
}
.archive-emblem {
	position: absolute;
	top: 25rpx;
	right: 20rpx;
	width: 244rpx;
	height: 165rpx;
	pointer-events: none;
}
.archive-profile-heading {
	position: relative;
	display: flex;
	align-items: center;
	gap: 14rpx;
	width: calc(100% - 218rpx);
	min-width: 0;
}
.archive-avatar {
	display: flex;
	flex-shrink: 0;
	align-items: center;
	justify-content: center;
	width: 72rpx;
	height: 72rpx;
	box-sizing: border-box;
	border: 1px solid #d9b39c;
	border-radius: 50%;
	background: #e7dcf4;
	color: #4d3564;
	font-size: 31rpx;
	font-weight: 650;
}
.archive-name-line {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 4rpx 10rpx;
	min-width: 0;
}
.archive-name {
	min-width: 0;
	font-size: 32rpx;
	font-weight: 650;
	line-height: 1.3;
	overflow-wrap: anywhere;
}
.archive-member-tag {
	padding: 1rpx 8rpx;
	border-radius: 6rpx;
	background: linear-gradient(140deg, #e1bfa4, #bb947d);
	color: #38271f;
	font-size: 20rpx;
	font-weight: 650;
	white-space: nowrap;
}
.archive-phone {
	width: 100%;
	color: #efd7c3;
	font-size: 22rpx;
}
.archive-highlight {
	position: relative;
	display: flex;
	align-items: center;
	gap: 10rpx;
	max-width: calc(100% - 218rpx);
	box-sizing: border-box;
	margin: 22rpx 0 16rpx;
	padding: 12rpx 18rpx;
	border-radius: 14rpx;
	background: linear-gradient(120deg, #ffeacd, #efd1b2 56%, #b58c72);
	color: #38271f;
}
.archive-highlight-icon {
	display: flex;
	flex-shrink: 0;
	align-items: center;
	justify-content: center;
	width: 56rpx;
	height: 56rpx;
	border-radius: 50%;
	background: #fff4e4;
	image {
		width: 44rpx;
		height: 44rpx;
	}
}
.archive-highlight-copy {
	min-width: 0;
	line-height: 1.3;
	text {
		display: block;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	text:first-child {
		color: #674e3a;
		font-size: 19rpx;
	}
	text:last-child {
		font-size: 23rpx;
		font-weight: 650;
	}
}
.archive-identity-meta {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12rpx;
	width: 100%;
	margin-top: auto;
	color: #efd7c3;
	font-size: 22rpx;
	> view {
		display: flex;
		flex-wrap: wrap;
		gap: 0 16rpx;
	}
	.archive-edit {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		min-height: 52rpx;
		padding: 0 22rpx;
		border: 1px solid #a77c6b;
		border-radius: 999rpx;
		background: #c39d8026;
		color: #ffe7d0;
		font-size: 24rpx;
		line-height: 1.25;
		white-space: nowrap;
	}
}
.archive-tabs {
	display: flex;
	justify-content: space-between;
	column-gap: 8rpx;
	margin: 24rpx 0 12rpx;
	button {
		position: relative;
		min-height: 80rpx;
		padding: 0 2rpx;
		font-size: 30rpx;
		color: var(--qm-ink);
		white-space: nowrap;
	}
	.is-active {
		color: #6c2abe;
		font-weight: 650;
		&::before {
			content: "";
			position: absolute;
			left: 50%;
			bottom: 8rpx;
			width: 24rpx;
			height: 6rpx;
			border-radius: 4rpx;
			background: #6c2abe;
			transform: translateX(-50%);
		}
	}
}
.archive-section-title {
	display: block;
	margin-bottom: 18rpx;
	color: var(--qm-muted);
	font-size: 28rpx;
	font-weight: 550;
}
.archive-list {
	padding: 0 26rpx;
}
.archive-count {
	font-size: 24rpx;
	color: var(--qm-brand);
	margin-left: 16rpx;
	white-space: nowrap;
}
.archive-footer :deep(.qm-button) {
	min-height: 82rpx;
	border-radius: 24rpx !important;
}
.archive-more {
	width: 100%;
	color: var(--qm-muted);
	font-size: 23rpx;
	min-height: 80rpx;
	margin-top: 22rpx;
}
.archive-contact {
	padding: 8rpx 28rpx;
	margin-top: 10rpx;
}
.archive-remark {
	display: flex;
	gap: 14rpx;
	border-radius: 20rpx;
	padding: 16rpx 20rpx;
	background: var(--qm-surface);
	color: var(--qm-muted);
	font-size: 24rpx;
	> text:first-child {
		flex-shrink: 0;
		font-weight: 550;
	}
	> text:last-child {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
}
</style>
