<template>
	<qm-page title="服务方案">
		<template #right>
			<button class="qm-inline" aria-label="更多操作" @tap="openMore">更多</button>
		</template>
		<view class="scheme-header">
			<text class="qm-muted">共 {{ schemes.length }} 个方案 · 在售 {{ onSaleCount }}</text>
			<button class="qm-inline scheme-header__add" @tap="addScheme">＋ 新增方案</button>
		</view>
		<view v-for="scheme in schemes" :key="scheme.id" class="qm-panel scheme-card">
			<view class="scheme-card__top">
				<text class="scheme-card__name">{{ scheme.name }}</text>
				<text class="qm-tag" :class="{ 'is-success': scheme.status === 'onsale' }">
					{{ scheme.statusLabel }}
				</text>
			</view>
			<view class="scheme-card__summary">
				<text class="qm-muted">{{ scheme.meta }}</text>
				<text class="qm-numeric scheme-card__price" :class="{ 'is-muted': scheme.status === 'offline' }">
					¥{{ scheme.price }}
				</text>
			</view>
			<view class="qm-pair scheme-card__actions">
				<qm-button variant="secondary" @click="editScheme(scheme)">编辑方案</qm-button>
				<qm-button :variant="scheme.status === 'offline' ? 'primary' : 'secondary'" @click="toggleSale(scheme)">
					{{ scheme.status === "offline" ? "重新上架" : "下架" }}
				</qm-button>
			</view>
		</view>
	</qm-page>
</template>

<script lang="ts" setup>
import { computed, ref } from "vue";
import { useUi } from "/$/cool-ui";
import QmPage from "./components/qm-page.vue";
import QmButton from "./components/qm-button.vue";

const ui = useUi();

type Status = "onsale" | "offline";

type SchemeItem = {
	id: number;
	name: string;
	price: number;
	meta: string;
	status: Status;
	statusLabel: string;
};

// Mock 数据（按设计稿 10 服务方案）。
// TODO: 接入服务方案 service 后替换。
const schemes = ref<SchemeItem[]>([
	{
		id: 1,
		name: "4 次卡 · 水光焕肤",
		price: 680,
		meta: "4 次 · 90 天有效 · 适用南山店",
		status: "onsale",
		statusLabel: "在售",
	},
	{
		id: 2,
		name: "6 次卡 · 肩颈舒缓",
		price: 980,
		meta: "6 次 · 180 天有效 · 适用全部门店",
		status: "onsale",
		statusLabel: "在售",
	},
	{
		id: 3,
		name: "单次体验卡",
		price: 128,
		meta: "1 次 · 30 天有效 · 新客专享",
		status: "onsale",
		statusLabel: "在售",
	},
	{
		id: 4,
		name: "12 次卡 · 综合护理",
		price: 1680,
		meta: "12 次 · 365 天有效 · 已停售",
		status: "offline",
		statusLabel: "已下架",
	},
]);

const onSaleCount = computed(() => schemes.value.filter((s) => s.status === "onsale").length);

function openMore() {
	ui.showTips("更多操作即将上线");
}

function addScheme() {
	ui.showTips("新增方案流程即将上线");
}

function editScheme(scheme: SchemeItem) {
	ui.showTips(`编辑「${scheme.name}」即将上线`);
}

function toggleSale(scheme: SchemeItem) {
	if (scheme.status === "onsale") {
		scheme.status = "offline";
		scheme.statusLabel = "已下架";
		scheme.meta = scheme.meta.replace(/ · .+$/, " · 已停售");
		ui.showTips(`「${scheme.name}」已下架`);
	} else {
		scheme.status = "onsale";
		scheme.statusLabel = "在售";
		scheme.meta = scheme.meta.replace(/ · .+$/, " · 恢复在售");
		ui.showTips(`「${scheme.name}」已重新上架`);
	}
}
</script>

<style lang="scss" scoped>
.scheme-header,
.scheme-card__top,
.scheme-card__summary {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16rpx;
}
.scheme-header {
	margin-bottom: 12rpx;
}
.scheme-header .scheme-header__add {
	flex-shrink: 0;
	min-height: 88rpx;
	padding: 0 24rpx;
	border-radius: var(--qm-control-radius);
	background: var(--qm-brand);
	color: var(--qm-on-brand);
	font-weight: 600;
}
.scheme-card__name {
	font-size: 30rpx;
	font-weight: 650;
	overflow-wrap: anywhere;
}
.scheme-card__summary {
	margin-top: 12rpx;
}
.scheme-card__price {
	font-size: 34rpx;
	font-weight: 650;
	color: var(--qm-brand);
	white-space: nowrap;
	&.is-muted {
		color: var(--qm-muted);
	}
}
.scheme-card__actions {
	margin-top: 22rpx;
	padding-top: 16rpx;
	border-top: 1px solid var(--qm-line);
}
</style>
