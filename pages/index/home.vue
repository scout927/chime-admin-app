<template>
	<cl-page background-color="#f5f7fb" :status-bar="false">
		<view class="chime-business home-page">
			<view class="home-hero">
				<image class="home-hero-background" :src="headerBackground" mode="widthFix" aria-hidden="true" />
				<qm-main-header :background-image="headerBackground">
					<view class="home-brand">
						<image
							class="home-seal"
							src="/static/business/chime-mark.png"
							mode="aspectFit"
						/>
						<text class="home-brand-name">千绵美学</text>
					</view>
				</qm-main-header>
				<view class="home-hero-content">
					<view class="home-welcome">
						<text>{{ greeting }}，{{ name }}</text>
						<text>{{ dateLabel }}</text>
					</view>
					<view class="home-revenue" :aria-busy="loading">
						<text class="home-tag">今日经营</text>
						<view class="home-revenue__card">
							<view class="home-revenue__top">
								<button class="home-receipts-link" @tap="records">
									消费明细<image
										src="/static/business/v53/chevron-light.svg"
										mode="aspectFit"
									/>
								</button>
							</view>
							<view class="home-daily">
								<view>
									<text class="home-stat-label">今日实收</text>
									<text class="home-daily-value">{{ todayReceipt }}</text>
								</view>
								<view>
									<text class="home-stat-label">今日消费</text>
									<view class="home-count">
										<text class="home-daily-value">{{
											loaded ? summary.todayConsumeRecordCount : "—"
										}}</text>
										<text class="home-unit">笔</text>
									</view>
								</view>
							</view>
						</view>
						<view class="home-panel">
							<view class="home-metrics">
								<button
									class="home-month-receipts"
									aria-label="查看本月实收明细"
									@tap="monthReceipts"
								>
									<view class="home-stat-label home-month-link">
										<text>本月实收</text>
										<image src="/static/business/v53/chevron.svg" mode="aspectFit" />
									</view>
									<text class="home-metric-value">{{ monthReceipt }}</text>
								</button>
								<view v-for="metric in metrics" :key="metric.label">
									<text class="home-stat-label">{{ metric.label }}</text>
									<view class="home-count">
										<text class="home-metric-value">{{ metric.value }}</text>
										<text class="home-unit">{{ metric.unit }}</text>
									</view>
								</view>
							</view>
							<text class="home-receipts-hint">实收含开卡收款及会员、散客的项目实收</text>
						</view>
					</view>
					<view v-if="error" class="qm-error" role="alert"
						>{{ error
						}}<button class="qm-inline" :disabled="loading" @tap="load">重新同步</button></view
					>
					<qm-quick-actions appointment-shortcut @saved="load" />
				</view>
			</view>
			<view class="home-sheet">
				<view class="home-section-title">
					<text>会员关怀</text>
					<button @tap="care('all')"
						>全部<image class="qm-chevron" src="/static/business/v53/chevron.svg"
					/></button>
				</view>
				<view class="home-care">
					<button class="home-care-row" @tap="care('low')">
						<image
							class="home-care-icon"
							src="/static/home/care-low-balance.svg"
							mode="aspectFit"
							aria-hidden="true"
						/>
						<view class="qm-row__copy">
							<text v-if="!loaded">次卡余次</text>
							<text v-else-if="summary.lowBalanceCardCount"
							><text class="home-care-count">{{ summary.lowBalanceCardCount }}</text> 张次卡仅剩 1–2 次</text
							>
							<text v-else>暂无低余次次卡</text>
							<text>{{ loaded ? "查看低余次持卡会员" : "正在同步关怀提醒" }}</text>
						</view>
						<image class="qm-chevron" src="/static/business/v53/chevron.svg" />
					</button>
					<view class="home-care-row">
						<image
							class="home-care-icon"
							src="/static/home/care-follow-up.svg"
							mode="aspectFit"
							aria-hidden="true"
						/>
						<view class="qm-row__copy">
							<text v-if="!loaded">会员回访</text>
							<text v-else-if="summary.inactiveMemberCount"
								><text class="home-care-count">{{ summary.inactiveMemberCount }}</text> 位会员待关怀</text
							>
							<text v-else>暂无待关怀会员</text>
							<text
								>{{
									loaded
										? "7 天内到期的次卡 · " + summary.expiringCardCount + " 张"
										: "正在同步关怀提醒"
								}}</text
							>
						</view>
						<button class="home-expiring-link" @tap="care('expiring')">
							到期名单<image class="qm-chevron" src="/static/business/v53/chevron.svg" />
						</button>
					</view>
				</view>
				<view class="home-section-title">
					<text>最近消费</text>
					<button @tap="records"
						>全部记录<image class="qm-chevron" src="/static/business/v53/chevron.svg"
					/></button>
				</view>
				<view v-if="recentLoading && !recent.length" class="qm-skeleton" />
				<view v-if="recentError" class="qm-error" role="alert"
					>{{ recentError }}<button class="qm-inline" @tap="loadRecent">重试</button></view
				>
				<view v-if="recent.length" class="home-recent">
					<button
						v-for="row in recent"
						:key="row.id"
						class="home-recent-row"
						@tap="detail(row)"
					>
						<view class="qm-row__copy"
							><text
								>{{ row.memberName || row.memberNickName || "未命名客户"
								}}<text class="home-type">{{ settlementLabel(row) }}</text></text
							><text
								>{{ dayjs(row.consumeTime).format("MM.DD HH:mm") }} ·
								{{ row.serviceItemName || "服务项目未记录" }}</text
							></view
						><text class="home-recent-amount">{{ settlementValue(row) }}</text>
					</button>
				</view>
				<view v-if="recentLoaded && !recent.length && !recentError" class="qm-empty"
					><text>还没有消费记录</text><text>登记服务后，可在这里查看最近消费</text
					><button class="qm-inline" @tap="router.push('/pages/index/consume-form')">
						登记散客消费
					</button></view
				>
				<view v-if="loaded" class="home-section-title">
					<text>{{ trend.title }}</text>
					<text v-if="chart.range" class="home-trend-range">{{ chart.range }}</text>
				</view>
				<view v-if="loaded" class="home-trend">
					<view class="home-trend__head">
						<text>{{ trend.daily ? "7天总计消费笔数" : "年度累计消费笔数" }}</text>
						<button class="home-refresh" :disabled="loading" @tap="load">
							<image src="/static/home/trend-refresh.svg" mode="aspectFit" aria-hidden="true" />
							{{ loading ? "同步中…" : "刷新数据" }}
						</button>
					</view>
					<view class="home-trend__total">
						<view class="home-trend__num">{{ chart.total }}</view>
						<text class="home-trend__unit">笔</text>
					</view>
					<text class="home-trend__compare">{{
						consumeComparison(
							summary.todayConsumeRecordCount,
							summary.yesterdayConsumeRecordCount,
						)
					}}</text>
					<view v-if="chart.coords.length" class="home-chart" role="group" aria-label="消费趋势数据点">
						<view
							v-for="(tick, index) in chart.ticks"
							:key="tick"
							class="home-chart__gridline"
							:class="{ 'is-baseline': tick === 0 }"
							:style="{ top: (index * 100) / (chart.ticks.length - 1) + '%' }"
							aria-hidden="true"
						>
							<text>{{ tick }}</text>
						</view>
						<view
							v-if="chart.area && chart.fillHeight > 0"
							class="home-chart__area"
							:style="{ clipPath: chart.area, backgroundSize: '100% ' + chart.fillHeight + '%' }"
							aria-hidden="true"
						/>
						<view
							v-if="chart.ink"
							class="home-chart__ink"
							:style="{ clipPath: chart.ink }"
							aria-hidden="true"
						/>
						<view
							v-if="selectedTrendPoint"
							class="home-chart__guide"
							:style="{ left: selectedTrendPoint.x + 'rpx' }"
							aria-hidden="true"
						/>
						<button
							v-for="point in chart.coords"
							:key="point.label"
							class="home-chart__point"
							:aria-label="point.label + ' 消费 ' + point.count + ' 笔'"
							:aria-pressed="selectedTrendPoint?.label === point.label"
							:style="{ left: point.x + 'rpx', top: point.y + 'rpx' }"
							@tap="trendSelection = point.label"
							@keydown.enter.prevent="trendSelection = point.label"
							@keydown.space.prevent="trendSelection = point.label"
						>
							<view class="home-chart__dot" />
						</button>
						<view
							v-if="selectedTrendPoint"
							class="home-chart__annotation"
							:class="{ 'is-left': selectedTrendPoint.x > CHART_WIDTH * 0.72 }"
							:style="{
								left: selectedTrendPoint.x + 'rpx',
								top: selectedTrendPoint.y + 'rpx',
							}"
							aria-hidden="true"
						>
							<text>消费</text><view class="home-chart__count">{{ selectedTrendPoint.count }}</view><text>笔</text>
						</view>
					</view>
					<view v-if="chart.labels.length" class="home-chart__axis" aria-hidden="true">
						<text
							v-for="point in chart.labels"
							:key="point.label"
							:style="{ left: point.x + 'rpx' }"
							>{{ point.label }}</text
						>
					</view>
					<text v-else class="home-trend-empty">暂无消费趋势数据</text>
				</view>
			</view>
		</view>
		<tabbar design />
	</cl-page>
</template>
<script setup lang="ts">
import QmMainHeader from "./components/qm-main-header.vue";
import { ref, computed } from "vue";
import { onShow, onPullDownRefresh } from "@dcloudio/uni-app";
import dayjs from "dayjs";
import { useCool, useStore } from "/@/cool";
import DashboardService, { type MemberDashboardSummary } from "../../service/member/dashboard";
import RecordService from "../../service/member/consume-record";
import { formatReceiptAmount } from "./utils/receipt-amount";
import { settlementLabel, settlementValue } from "./utils/consume-settlement";
import {
	businessDate,
	consumeComparison,
	consumeTrend,
	trendContours,
	validateDashboardSummary,
} from "./utils/home-dashboard";
import Tabbar from "./components/tabbar.vue";
import QmQuickActions from "./components/qm-quick-actions.vue";
import { pendingMemberFilter } from "./utils/member-quick-action";
const headerBackground = "/static/home/header-gradient.png";
const { router } = useCool();
const { user } = useStore();
const dashboard = new DashboardService(),
	recordService = new RecordService();
const loading = ref(false),
	loaded = ref(false),
	error = ref(""),
	summary = ref<MemberDashboardSummary>({
		totalMemberCount: 0,
		todayNewMemberCount: 0,
		todayConsumeRecordCount: 0,
		yesterdayConsumeRecordCount: 0,
		weekConsumeRecordCount: 0,
		monthConsumeRecordCount: 0,
		lowBalanceCardCount: 0,
		expiringCardCount: 0,
		inactiveMemberCount: 0,
		todayTypeCounts: [],
		monthlyConsumeRecordCounts: [],
	}),
	recent = ref<any[]>([]),
	recentLoading = ref(false),
	recentLoaded = ref(false),
	recentError = ref("");
const name = computed(
		() => user.info?.nickName || user.info?.name || user.info?.username || "店长",
	),
	greeting = computed(() => {
		const hour = Number(dayjs().format("H"));
		return hour < 12 ? "上午好" : hour < 18 ? "下午好" : "晚上好";
	}),
	dateLabel = computed(
		() =>
			dayjs(summary.value.statisticsDate || businessDate()).format("MM.DD") +
			"  " +
			["周日", "周一", "周二", "周三", "周四", "周五", "周六"][
				dayjs(summary.value.statisticsDate || businessDate()).day()
			],
	);
const todayReceipt = computed(() =>
	loaded.value && summary.value.todayReceiptAmount != null
		? formatReceiptAmount(summary.value.todayReceiptAmount)
		: "—",
);
const monthReceipt = computed(() =>
	loaded.value && summary.value.monthReceiptAmount != null
		? formatReceiptAmount(summary.value.monthReceiptAmount)
		: "—",
);
const metrics = computed(() => [
	{ label: "本月消费", value: loaded.value ? summary.value.monthConsumeRecordCount : "—", unit: "笔" },
	{ label: "本月开卡", value: loaded.value ? (summary.value.monthOpenedCardCount ?? "—") : "—", unit: "张" },
	{ label: "已开卡会员", value: loaded.value ? summary.value.totalMemberCount : "—", unit: "人" },
]);
const trend = computed(() => consumeTrend(summary.value, "week"));
// rpx dimensions match the plot and ink layers in the stylesheet.
const CHART_WIDTH = 612,
	CHART_HEIGHT = 228,
	CHART_LINE_WIDTH = 4,
	CHART_INTERVALS = 5;
const trendSelection = ref("");
const chart = computed(() => {
	const points = trend.value.points;
	const counts = points.map((point) => point.count);
	const highest = Math.max(0, ...counts);
	const tickSize = Math.max(2, Math.ceil((highest + 1) / CHART_INTERVALS));
	const max = tickSize * CHART_INTERVALS;
	const step = points.length > 1 ? CHART_WIDTH / (points.length - 1) : 0;
	const coords = points.map((point, index) => ({
		x: points.length > 1 ? index * step : CHART_WIDTH / 2,
		y: CHART_HEIGHT * (1 - point.count / max),
		label: point.label,
		count: point.count,
	}));
	return {
		coords,
		...trendContours(coords, CHART_WIDTH, CHART_HEIGHT, CHART_LINE_WIDTH),
		fillHeight: (highest / max) * 100,
		ticks: Array.from({ length: CHART_INTERVALS + 1 }, (_, index) => max - index * tickSize),
		labels: coords.filter((_, index) => coords.length <= 7 || index % 2 === 0 || index === coords.length - 1),
		range: trend.value.daily && points.length ? points[0].label + "–" + points[points.length - 1].label : "",
		peak: coords[counts.indexOf(highest)],
		total: counts.reduce((sum, count) => sum + count, 0),
	};
});
const selectedTrendPoint = computed(() =>
	chart.value.coords.find((point) => point.label === trendSelection.value) || chart.value.peak,
);
function care(filter: string) {
	pendingMemberFilter.value = filter;
	router.switchTab("member");
}
async function load() {
	if (loading.value) return;
	loading.value = true;
	error.value = "";
	try {
		const data = await dashboard.summary();
		validateDashboardSummary(data);
		summary.value = data;
		loaded.value = true;
	} catch (e: any) {
		error.value = e?.message || "经营数据加载失败，请稍后刷新";
	} finally {
		loading.value = false;
	}
}
async function loadRecent() {
	if (recentLoading.value) return;
	recentLoading.value = true;
	recentError.value = "";
	try {
		const data: any = await recordService.page({
			page: 1,
			size: 3,
			order: "consumeTime",
			sort: "desc",
		});
		recent.value = data.list || [];
		recentLoaded.value = true;
	} catch (e: any) {
		recentError.value = e?.message || "最近消费加载失败";
	} finally {
		recentLoading.value = false;
	}
}

function records() {
	router.push("/pages/index/consume-statistics");
}
function monthReceipts() {
	router.push("/pages/index/month-receipts");
}
function detail(row: any) {
	router.push({
		path: "/pages/index/consume-detail",
		query: { id: row.id },
		params: { record: row },
	});
}
onShow(() => {
	load();
	loadRecent();
});
onPullDownRefresh(async () => {
	await Promise.allSettled([load(), loadRecent()]);
	uni.stopPullDownRefresh();
});
</script>
<style scoped lang="scss">
@import "/@/static/css/home-trend-font.scss";

.home-page {
	min-height: 100vh;
	background: #f5f7fb;
	color: #2e2638;
	/* #ifdef MP-WEIXIN */
	padding-top: 0;
	/* #endif */
}
.home-hero {
	--qm-main-header-gutter: 32rpx;
	position: relative;
	background: #fff;
}
.home-hero-background {
	position: absolute;
	top: 0;
	left: 0;
	display: block;
	width: 100%;
	pointer-events: none;
}
.home-hero-content {
	position: relative;
	display: flex;
	flex-direction: column;
	padding: 0 32rpx 12rpx;
}
.home-brand {
	position: relative;
	display: flex;
	align-items: center;
	gap: 16rpx;
	/* #ifndef MP-WEIXIN */
	min-height: 88rpx;
	/* #endif */
}
.home-seal {
	width: 64rpx;
	height: 64rpx;
	flex-shrink: 0;
}
.home-brand-name {
	font-size: 28rpx;
	font-weight: 600;
	color: #2e2638;
}
.home-welcome {
	position: relative;
	display: flex;
	align-items: flex-end;
	justify-content: space-between;
	gap: 16rpx;
	margin: 30rpx 0 28rpx;
	> text:first-child {
		font-size: 48rpx;
		font-weight: 600;
		line-height: 1.3;
		color: #2e2638;
	}
	> text:last-child {
		flex-shrink: 0;
		font-size: 26rpx;
		color: #898c92;
	}
}
/* 浅紫底板 + 渐变营收卡 */
.home-revenue {
	position: relative;
	padding-top: 22rpx;
}
.home-revenue__card {
	position: relative;
	z-index: 1;
	box-sizing: border-box;
	min-height: 236rpx;
	border-radius: 32rpx;
	padding: 12rpx 28rpx 24rpx 32rpx;
	color: #fff;
	background: linear-gradient(108deg, #6c4281, #3e3971 72%);
}
.home-revenue__top {
	display: flex;
	align-items: center;
	justify-content: flex-end;
	min-height: 56rpx;
}
.home-tag {
	position: absolute;
	z-index: 2;
	top: 0;
	left: 0;
	display: inline-flex;
	align-items: center;
	height: 64rpx;
	padding: 0 32rpx;
	border-radius: 20rpx;
	background: #7665ad;
	font-size: 32rpx;
	font-weight: 500;
	color: #fff;
}
.home-receipts-link {
	display: flex;
	align-items: center;
	gap: 4rpx;
	min-height: 48rpx;
	font-size: 28rpx;
	font-weight: 400;
	color: #ffffffe0;
	image {
		width: 32rpx;
		height: 32rpx;
	}
}
.home-daily {
	display: grid;
	position: relative;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	margin-top: 14rpx;
	font-variant-numeric: tabular-nums;
	&::before {
		content: "";
		position: absolute;
		top: 18rpx;
		left: 50%;
		height: 68rpx;
		border-left: 1px solid #ffffff38;
	}
	> view:first-child {
		padding-right: 16rpx;
	}
	> view + view {
		padding-left: 86rpx;
	}
}
.home-stat-label {
	display: block;
	font-size: 28rpx;
	line-height: 1.4;
	font-weight: 400;
}
.home-daily-value,
.home-metric-value {
	display: block;
	min-width: 0;
	line-height: 1.2;
	font-weight: 600;
	overflow-wrap: anywhere;
	font-family: "Alimama ShuHeiTi", "PingFang SC", -apple-system, sans-serif;
	font-variant-numeric: tabular-nums;
}
.home-daily-value {
	margin-top: 8rpx;
	font-size: 48rpx;
	letter-spacing: -0.5rpx;
}
.home-count {
	display: flex;
	align-items: baseline;
	gap: 6rpx;
}
.home-revenue__card .home-stat-label {
	color: rgba(255, 255, 255, 0.9);
}
.home-revenue__card .home-unit {
	color: rgba(255, 255, 255, 0.8);
}
.home-unit {
	font-size: 24rpx;
}
.home-panel {
	margin-top: -32rpx;
	padding: 50rpx 24rpx 20rpx;
	border-radius: 0 0 32rpx 32rpx;
	background: #e9e2f2;
	color: #10304a;
}
.home-metrics {
	display: grid;
	grid-template-columns: minmax(0, 1.35fr) repeat(3, minmax(0, 1fr));
	gap: 10rpx;
	font-variant-numeric: tabular-nums;
}
.home-panel .home-stat-label {
	font-size: 22rpx;
	color: rgba(16, 48, 74, 0.7);
}
.home-panel .home-unit {
	font-size: 22rpx;
	color: rgba(16, 48, 74, 0.6);
}
.home-metric-value {
	margin-top: 8rpx;
	font-size: 36rpx;
	color: #10304a;
}
.home-month-receipts {
	width: 100%;
	min-width: 0;
	text-align: left;
}
.home-month-link {
	display: flex;
	align-items: center;
	gap: 2rpx;
	image {
		width: 20rpx;
		height: 20rpx;
		flex-shrink: 0;
	}
}
.home-receipts-hint {
	display: block;
	margin-top: 18rpx;
	font-size: 22rpx;
	line-height: 1.5;
	color: #526479;
}
@media (max-width: 350px) {
	.home-metrics {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		row-gap: 16rpx;
	}
}
/* 浅灰内容区 */
.home-sheet {
	padding: 0 32rpx 40rpx;
	background: linear-gradient(#fff, #f5f7fb 94rpx);
	/* #ifndef MP-WEIXIN */
	padding-bottom: 180rpx;
	/* #endif */
}
.home-section-title {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16rpx;
	min-height: 94rpx;
	font-size: 30rpx;
	font-weight: 600;
	color: #2e2638;
	button {
		display: flex;
		align-items: center;
		gap: 4rpx;
		min-height: 60rpx;
		font-size: 26rpx;
		font-weight: 400;
		color: #605d6c;
	}
}
.home-care,
.home-recent {
	padding: 0 20rpx;
	background: #fff;
	border-radius: 32rpx;
}
.home-care-row,
.home-recent-row {
	display: flex;
	align-items: center;
	width: 100%;
	gap: 16rpx;
	box-sizing: border-box;
	min-height: 124rpx;
	padding: 16rpx 0 !important;
	text-align: left;
	border-bottom: 1px solid #f0eff4;
	&:last-child {
		border-bottom: 0;
	}
}
.home-care-row .home-expiring-link {
	display: flex;
	align-items: center;
	flex-shrink: 0;
	min-height: 72rpx;
	font-size: 24rpx;
	color: #898c92;
}
.home-care-icon {
	display: block;
	width: 80rpx;
	height: 80rpx;
	flex-shrink: 0;
}
.home-care-row .qm-row__copy > text:first-child {
	font-size: 28rpx;
	font-weight: 500;
	color: #2e2638;
}
.home-care-count {
	color: #8049c5;
	font-size: 36rpx;
	font-weight: 650;
}
.home-recent-row {
	min-height: 128rpx;
}
.home-recent-row .qm-row__copy > text:first-child {
	font-size: 32rpx;
	font-weight: 600;
	color: #8049c5;
}
.home-recent-amount {
	margin-left: auto;
	font-size: 36rpx;
	font-weight: 600;
	color: #8049c5;
	white-space: nowrap;
}
.home-type {
	margin-left: 12rpx;
	font-size: 24rpx;
	font-weight: 400;
	color: #655e70;
}
/* 趋势卡 */
.home-trend {
	margin: 0 -4rpx;
	padding: 20rpx 20rpx 18rpx;
	background: #fff;
	border-radius: 20rpx;
}
.home-trend-range,
.home-trend-empty {
	font-size: 26rpx;
	font-weight: 400;
	color: #898c92;
}
.home-trend__head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16rpx;
	> text {
		font-size: 28rpx;
		font-weight: 600;
		color: #010101;
	}
}
.home-refresh {
	display: flex;
	align-items: center;
	justify-content: center;
	min-height: 56rpx;
	gap: 8rpx;
	padding: 0 24rpx !important;
	border-radius: 999rpx;
	background: #eaf8fd;
	font-size: 28rpx;
	line-height: 1.35;
	color: #1389c4;
	image {
		width: 32rpx;
		height: 32rpx;
		flex-shrink: 0;
	}
}
.home-trend__total {
	display: flex;
	align-items: baseline;
	gap: 6rpx;
	margin-top: 8rpx;
}
.home-trend__num {
	font-size: 64rpx;
	line-height: 84rpx;
	font-weight: 400;
	color: #010101;
	font-family: "Chime Trend Digits", "Dela Gothic One", "Arial Black", sans-serif;
	font-variant-numeric: tabular-nums;
}
.home-trend__unit {
	font-size: 36rpx;
	color: #898c92;
}
.home-trend__compare {
	display: block;
	font-size: 28rpx;
	line-height: 40rpx;
	color: #898c92;
}
.home-chart {
	position: relative;
	width: 612rpx;
	height: 228rpx;
	margin: 44rpx 0 0 24rpx;
	&::before {
		content: "";
		position: absolute;
		top: 0;
		bottom: 0;
		left: 0;
		border-left: 1px dashed #e5e7eb;
	}
}
.home-chart__gridline {
	position: absolute;
	right: 0;
	left: 0;
	height: 0;
	&.is-baseline {
		border-top: 1px dashed #e5e7eb;
	}
	text {
		position: absolute;
		right: calc(100% + 8rpx);
		top: 0;
		transform: translateY(-50%);
		font-size: 24rpx;
		color: #898c92;
	}
}
.home-chart__area {
	position: absolute;
	top: 0;
	right: 0;
	bottom: 0;
	left: 0;
	background-image: linear-gradient(#49bdf55c, #49bdf512);
	background-position: bottom;
	background-repeat: no-repeat;
}
.home-chart__ink {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: calc(100% + 2rpx);
	background: #010101;
}
.home-chart__guide {
	position: absolute;
	top: -8rpx;
	bottom: 0;
	border-left: 1px dashed #49bdf5;
	pointer-events: none;
}
.home-chart .home-chart__point {
	position: absolute;
	display: flex;
	align-items: center;
	justify-content: center;
	width: 42rpx;
	height: 42rpx;
	transform: translate(-50%, -50%);
}
.home-chart__dot {
	width: 15rpx;
	height: 15rpx;
	box-sizing: border-box;
	border: 4rpx solid #010101;
	border-radius: 50%;
	background: #49bdf5;
}
.home-chart__annotation {
	position: absolute;
	display: flex;
	align-items: baseline;
	width: max-content;
	transform: translate(8rpx, calc(-100% - 3rpx));
	color: #777c86;
	font-size: 24rpx;
	line-height: 1.25;
	white-space: nowrap;
	pointer-events: none;
	&.is-left {
		transform: translate(calc(-100% - 8rpx), calc(-100% - 3rpx));
	}
}
.home-chart__count {
	color: #010101;
	font: 400 28rpx "Chime Trend Digits", "Dela Gothic One", "Arial Black", sans-serif;
}
.home-chart__axis {
	position: relative;
	width: 612rpx;
	height: 40rpx;
	margin: 8rpx 0 0 24rpx;
	text {
		position: absolute;
		top: 0;
		transform: translateX(-50%);
		font-size: 24rpx;
		line-height: 1.5;
		color: #898c92;
		white-space: nowrap;
	}
}
</style>
