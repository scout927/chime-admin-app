<template>
	<qm-page title="门店管理">
		<template #right>
			<button class="qm-inline" aria-label="更多操作" @tap="openMore">更多</button>
		</template>
		<view class="qm-panel store-stats">
			<view>
				<text class="store-stats__num">{{ stats.total }}</text>
				<text class="store-stats__label">门店总数</text>
			</view>
			<view>
				<text class="store-stats__num is-open">{{ stats.open }}</text>
				<text class="store-stats__label">营业中</text>
			</view>
			<view>
				<text class="store-stats__num is-expired">{{ stats.expired }}</text>
				<text class="store-stats__label">已到期</text>
			</view>
		</view>
		<view v-for="store in stores" :key="store.id" class="qm-panel store-card">
			<view class="qm-identity">
				<view class="qm-avatar" :class="{ 'is-warm': store.tone === 'orange' }">{{ store.logoText }}</view>
				<view class="store-card__info">
					<text class="qm-identity__name">{{ store.name }}</text>
					<text class="qm-identity__meta">{{ store.address }}</text>
				</view>
				<text class="qm-tag" :class="store.status === 'open' ? 'is-success' : 'is-warning'">
					{{ store.statusLabel }}
				</text>
			</view>
			<text class="store-card__expiry">{{ store.expiryText }}</text>
			<view class="qm-pair store-card__actions">
				<qm-button variant="secondary" @click="switchStore(store)">切换门店</qm-button>
				<qm-button variant="secondary" @click="editStore(store)">编辑资料</qm-button>
				<qm-button @click="renewStore(store)">{{ store.status === "expired" ? "立即续期" : "续期服务" }}</qm-button>
			</view>
		</view>
		<qm-button variant="secondary" @click="addStore">＋ 新增门店</qm-button>
	</qm-page>
</template>

<script lang="ts" setup>
import { reactive, ref } from "vue";
import { useCool } from "/@/cool";
import { useUi } from "/$/cool-ui";
import QmPage from "./components/qm-page.vue";
import QmButton from "./components/qm-button.vue";

const { router } = useCool();
const ui = useUi();

type Tone = "violet" | "orange";
type Status = "open" | "expired";

type StoreItem = {
	id: number;
	name: string;
	address: string;
	expiryText: string;
	logoText: string;
	tone: Tone;
	status: Status;
	statusLabel: string;
};

// Mock 数据（按设计稿 09 门店管理）。
// TODO: 接入门店 service 后替换。
const stats = reactive({ total: 2, open: 1, expired: 1 });

const stores = ref<StoreItem[]>([
	{
		id: 1,
		name: "星漾美肌 · 南山店",
		address: "南山区科技园南区 A 座 1F",
		expiryText: "服务到期 2027.03.10 · 剩余 182 天",
		logoText: "星",
		tone: "violet",
		status: "open",
		statusLabel: "营业中",
	},
	{
		id: 2,
		name: "星漾美肌 · 宝安店",
		address: "宝安区新安街道海秀路 8 号",
		expiryText: "服务到期 2026.05.31 · 已过期 102 天",
		logoText: "宝",
		tone: "orange",
		status: "expired",
		statusLabel: "已到期",
	},
]);

function openMore() {
	ui.showTips("更多操作即将上线");
}

function switchStore(store: StoreItem) {
	ui.showTips(`已切换到 ${store.name}`);
}

function editStore(store: StoreItem) {
	router.push({
		path: "/pages/index/store-brand",
		query: { id: String(store.id) },
	});
}

function renewStore(store: StoreItem) {
	ui.showTips(`${store.name} 续期流程即将上线`);
}

function addStore() {
	ui.showTips("新增门店流程即将上线");
}
</script>

<style lang="scss" scoped>
.store-stats {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	padding: 24rpx 0;
	text-align: center;
	background: var(--qm-lilac);
	> view + view {
		border-left: 1px solid #dfd3ef;
	}
}
.store-stats__num {
	display: block;
	font-size: 42rpx;
	font-weight: 650;
	line-height: 1.25;
	color: var(--qm-brand);
	font-variant-numeric: tabular-nums;
	&.is-open {
		color: var(--qm-success);
	}
	&.is-expired {
		color: var(--qm-warning);
	}
}
.store-stats__label,
.store-card__expiry {
	color: var(--qm-muted);
	font-size: 24rpx;
}
.store-card {
	.qm-avatar {
		width: 72rpx;
		height: 72rpx;
	}
	.qm-avatar.is-warm {
		background: var(--qm-warning-bg);
		color: var(--qm-warning);
	}
	.qm-identity__name,
	.qm-identity__meta {
		overflow-wrap: anywhere;
	}
}
.store-card__info {
	flex: 1;
	min-width: 0;
}
.store-card__expiry {
	display: block;
	margin: 18rpx 0;
}
.store-card__actions {
	gap: 12rpx;
	padding-top: 16rpx;
	border-top: 1px solid var(--qm-line);
}
</style>
