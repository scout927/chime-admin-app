<template>
	<qm-page title="本月实收明细">
		<view v-if="summary" class="receipts-summary">
			<view class="receipts-total">
				<view class="receipts-total-main">
					<text class="receipts-label">实收合计</text>
					<text class="receipts-total-amount">{{ formatReceiptAmount(summary.totalAmount, true) }}</text>
				</view>
				<text class="receipts-period">{{ period }}</text>
			</view>
			<view class="receipts-sources">
				<view class="receipts-source">
					<image class="receipts-source-icon" src="/static/business/v53/card.svg" mode="aspectFit" aria-hidden="true" />
					<view class="receipts-source-copy">
						<text class="receipts-label">开卡收款</text>
						<text class="receipts-source-amount">{{ formatReceiptAmount(summary.cardAmount, true) }}</text>
					</view>
				</view>
				<view class="receipts-source">
					<image class="receipts-source-icon" src="/static/business/v53/receipt.svg" mode="aspectFit" aria-hidden="true" />
					<view class="receipts-source-copy">
						<text class="receipts-label">项目实收</text>
						<text class="receipts-source-amount">{{ formatReceiptAmount(summary.directAmount, true) }}</text>
					</view>
				</view>
			</view>
		</view>
		<view v-if="loading && !summary" role="status" aria-label="正在加载实收明细">
			<view v-for="n in 3" :key="n" class="qm-skeleton" />
		</view>
		<view v-if="summary">
			<text class="receipts-heading">入账记录</text>
			<view v-if="rows.length" class="receipts-list">
				<view v-for="row in rows" :key="row.source + ':' + row.id" class="receipts-row">
					<view class="receipts-avatar" aria-hidden="true">{{ memberInitial(row.memberName) }}</view>
					<view class="receipts-item">
						<text class="receipts-item-name">{{ row.memberName?.trim() || "未命名客户" }}</text>
						<text class="receipts-item-desc">{{ row.itemName }}</text>
						<text class="receipts-item-desc">{{ formatTime(row.receiptTime) }}</text>
					</view>
					<view class="receipts-value">
						<text class="receipts-item-amount">{{ formatReceiptAmount(row.amount, true) }}</text>
						<text class="receipts-type" :class="{ 'receipts-type--direct': row.source === 'direct' }">{{ row.source === "card" ? "开卡收款" : "项目实收" }}</text>
					</view>
				</view>
			</view>
			<view v-else-if="!error" class="qm-empty">
				<text>本月暂无入账记录</text>
				<text>开卡收款和按次付款的实收金额会显示在这里。</text>
			</view>
		</view>
		<view v-if="error" class="qm-error" role="alert">
			{{ error }}<button class="qm-inline" :disabled="loading" @tap="load(retryPage)">重试</button>
		</view>
		<button
			v-if="summary?.hasMore && !error"
			class="qm-inline receipts-more"
			:disabled="loading"
			@tap="load(page + 1)"
		>
			{{ loading ? "正在加载…" : "加载更多" }}
		</button>
	</qm-page>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { onLoad, onPullDownRefresh } from "@dcloudio/uni-app";
import QmPage from "./components/qm-page.vue";
import DashboardService, {
	type MemberDashboardReceipts,
	type MemberReceipt,
} from "../../service/member/dashboard";
import { formatReceiptAmount } from "./utils/receipt-amount";

const dashboard = new DashboardService();
const summary = ref<MemberDashboardReceipts>();
const rows = ref<MemberReceipt[]>([]);
const page = ref(1);
const retryPage = ref(1);
const loading = ref(false);
const error = ref("");
const period = computed(() => {
	const date = summary.value?.statisticsDate || "";
	return date.slice(0, 7).replace("-", ".") + ".01 至 " + date.replace(/-/g, ".");
});

function formatTime(value: string) {
	return value.slice(5, 16).replace("-", ".");
}

function memberInitial(name: MemberReceipt["memberName"]) {
	return Array.from(name?.trim() || "客")[0];
}

async function load(nextPage = 1) {
	if (loading.value) return;
	loading.value = true;
	error.value = "";
	retryPage.value = nextPage;
	try {
		let data = await dashboard.monthReceipts(nextPage);
		if (nextPage > 1 && data.statisticsDate.slice(0, 7) !== summary.value?.statisticsDate.slice(0, 7)) {
			nextPage = 1;
			retryPage.value = 1;
			data = await dashboard.monthReceipts(nextPage);
		}
		rows.value = nextPage === 1 ? data.list : [...rows.value, ...data.list];
		summary.value = data;
		page.value = nextPage;
	} catch {
		error.value = nextPage === 1 ? "实收明细加载失败" : "后续实收明细加载失败";
	} finally {
		loading.value = false;
	}
}

onLoad(() => load());
onPullDownRefresh(async () => {
	await load();
	uni.stopPullDownRefresh();
});
</script>

<style scoped lang="scss">
.receipts-summary {
	display: grid;
	gap: 20rpx;
}
.receipts-total {
	position: relative;
	isolation: isolate;
	overflow: hidden;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	justify-content: center;
	gap: 6rpx;
	min-height: 152rpx;
	padding: 24rpx 32rpx 32rpx;
	border-radius: var(--qm-radius);
	background: linear-gradient(108deg, #6c4281, #3e3971 72%);
	color: var(--qm-on-brand);
}
.receipts-total::after {
	position: absolute;
	z-index: -1;
	right: 0;
	bottom: 0;
	left: 0;
	height: 66rpx;
	content: "";
	pointer-events: none;
	background:
		radial-gradient(ellipse 85% 112% at 8% 165%, rgba(238, 231, 246, 0.12), rgba(238, 231, 246, 0.035) 96%, transparent 100%),
		radial-gradient(ellipse 75% 110% at 86% 175%, rgba(238, 231, 246, 0.17), rgba(238, 231, 246, 0.05) 95%, transparent 100%);
}
.receipts-total-main {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 4rpx 16rpx;
}
.receipts-label,
.receipts-period,
.receipts-total-amount,
.receipts-source-amount,
.receipts-item-name,
.receipts-item-desc,
.receipts-item-amount {
	display: block;
}
.receipts-total-main .receipts-label {
	font-size: 26rpx;
	font-weight: 500;
	line-height: 1.25;
}
.receipts-period,
.receipts-item-desc {
	font-size: 23rpx;
	color: var(--qm-muted);
}
.receipts-period {
	color: var(--qm-lilac);
	line-height: 1.35;
}
.receipts-total-amount,
.receipts-source-amount,
.receipts-item-amount {
	color: var(--qm-deep);
	font-weight: 600;
	font-variant-numeric: tabular-nums;
	overflow-wrap: anywhere;
	word-break: break-word;
}
.receipts-total-amount {
	max-width: 100%;
	margin-left: auto;
	font-size: 39rpx;
	line-height: 1.15;
	color: var(--qm-on-brand);
}
.receipts-sources {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	padding: 22rpx 0;
	border-radius: var(--qm-radius);
	background: var(--qm-surface);
}
.receipts-source {
	display: flex;
	align-items: flex-start;
	gap: 14rpx;
	padding: 0 22rpx;
}
.receipts-source + .receipts-source {
	border-left: 1px solid var(--qm-line);
}
.receipts-source-icon {
	flex: 0 0 36rpx;
	width: 36rpx;
	height: 36rpx;
	margin-top: 3rpx;
}
.receipts-source-copy {
	min-width: 0;
}
.receipts-source .receipts-label {
	font-size: 23rpx;
	font-weight: 500;
}
.receipts-source-amount {
	margin-top: 2rpx;
	font-size: 30rpx;
	line-height: 1.3;
}
.receipts-heading {
	display: flex;
	align-items: center;
	margin: 32rpx 0 18rpx;
	font-size: 31rpx;
	font-weight: 600;
}
.receipts-list {
	display: grid;
	gap: 10rpx;
}
.receipts-row {
	display: grid;
	grid-template-columns: auto minmax(0, 1fr) minmax(auto, 47%);
	align-items: center;
	gap: 16rpx;
	padding: 18rpx 20rpx;
	border-radius: 24rpx;
	background: var(--qm-surface);
}
.receipts-avatar {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 68rpx;
	height: 68rpx;
	border-radius: 50%;
	background: var(--qm-lilac);
	color: var(--qm-brand);
	font-size: 30rpx;
	font-weight: 600;
}
.receipts-item {
	min-width: 0;
	overflow-wrap: anywhere;
	word-break: break-word;
	line-height: 1.4;
}
.receipts-value {
	min-width: 0;
	text-align: right;
}
.receipts-item-name,
.receipts-item-amount {
	font-size: 28rpx;
}
.receipts-item-name {
	font-weight: 600;
}
.receipts-type {
	display: inline-block;
	margin-top: 4rpx;
	padding: 1rpx 13rpx;
	border-radius: 10rpx;
	background: var(--qm-lilac);
	color: var(--qm-brand);
	font-size: 20rpx;
	line-height: 1.55;
}
.receipts-type--direct {
	background: var(--qm-cream);
	color: var(--qm-warning);
}
.receipts-more {
	width: 100%;
	min-height: 80rpx;
}
</style>
