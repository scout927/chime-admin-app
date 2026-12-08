<template>
	<cl-page background-color="#f3f5f8" :status-bar="false">
		<view class="chime-business wb-page">
			<image class="wb-background" :src="headerBackground" mode="widthFix" aria-hidden="true" />
			<qm-main-header centered :background-image="headerBackground">
				<text class="wb-title">工作台</text>
			</qm-main-header>
			<view class="wb-section">
				<text class="wb-heading">常用功能</text>
				<view class="wb-shortcuts">
					<button
						v-for="item in shortcuts"
						:key="item.path"
						class="wb-shortcut"
						:class="'wb-shortcut--' + item.icon"
						@tap="router.push({ path: item.path, query: item.query })"
					>
						<image
							class="wb-shortcut-art"
							:src="'/static/workbench/' + item.icon + '-illustration.svg'"
							mode="aspectFit"
							aria-hidden="true"
						/>
						<image
							class="wb-shortcut-badge"
							:src="'/static/workbench/' + item.icon + '-badge.svg'"
							mode="aspectFit"
							aria-hidden="true"
						/>
						<text class="wb-shortcut-title">{{ item.label }}</text>
						<text class="wb-shortcut-description">{{ item.description }}</text>
					</button>
				</view>
			</view>
			<view
				v-for="group in managementGroups"
				:key="group.title"
				class="wb-section wb-section--management"
			>
				<text class="wb-heading">{{ group.title }}</text>
				<view class="wb-list">
					<button
						v-for="item in group.items"
						:key="item.path"
						class="wb-row"
						@tap="router.push(item.path)"
					>
						<image class="wb-icon" :src="item.icon" mode="aspectFit" aria-hidden="true" />
						<text class="wb-label">{{ item.label }}</text>
						<image
							class="wb-chevron"
							src="/static/my/row-chevron.svg"
							mode="aspectFit"
							aria-hidden="true"
						/>
					</button>
				</view>
			</view>
		</view>
		<tabbar design />
	</cl-page>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useCool, useStore } from "/@/cool";
import QmMainHeader from "./components/qm-main-header.vue";
import Tabbar from "./components/tabbar.vue";

const { router } = useCool();
const { user } = useStore();
const headerBackground = "/static/workbench/header-gradient.svg";
const shortcuts = [
	{
		label: "预约日程",
		description: "安排到店时间",
		icon: "appointment",
		path: "/pages/index/appointment",
	},
	{
		label: "会员开卡",
		description: "办理会员新卡",
		icon: "open-card",
		path: "/pages/index/member-select",
		query: { purpose: "openCard" },
	},
	{
		label: "会员档案",
		description: "资料、持卡与次数",
		icon: "members",
		path: "/pages/index/member",
	},
	{
		label: "消费记录",
		description: "查询消费明细",
		icon: "receipt",
		path: "/pages/index/consume-statistics",
	},
];
const storeManagement = {
	title: "门店管理",
	items: [
		{ label: "会员卡维护", icon: "/static/workbench/management-card.svg", path: "/pages/index/card-catalog" },
		{ label: "服务项目", icon: "/static/workbench/management-service.svg", path: "/pages/index/consume-item" },
		{ label: "员工管理", icon: "/static/workbench/management-staff.svg", path: "/pages/index/staff" },
	],
};
const platformManagement = {
	title: "平台运营",
	items: [
		{ label: "门店管理", icon: "/static/business/v53/users.svg", path: "/pages/index/store-manage" },
		{ label: "服务方案", icon: "/static/business/v53/doc.svg", path: "/pages/index/service-scheme" },
		{ label: "门店品牌", icon: "/static/business/v53/info.svg", path: "/pages/index/store-brand" },
	],
};
const managementGroups = computed(() =>
	user.info?.role === "platform_admin" ? [storeManagement, platformManagement] : [storeManagement],
);
</script>

<style scoped lang="scss">
.wb-page {
	--qm-paper: #f3f5f8;
	--qm-main-header-gutter: 0rpx;
	position: relative;
	min-height: calc(100vh - var(--qm-tabbar-row-height) - env(safe-area-inset-bottom, 0px));
	padding-bottom: 32rpx;
	background: var(--qm-paper);
	color: #2b2338;
}
.wb-background {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	pointer-events: none;
}
.wb-title {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
	width: 100%;
	min-height: 88rpx;
	font-size: 32rpx;
	line-height: 1.35;
	font-weight: 700;
}
.wb-section {
	position: relative;
	margin: 24rpx 32rpx 0;
	font-family: "PingFang SC", "BeautyOS Noto Sans SC", sans-serif;
}
.wb-section + .wb-section {
	margin-top: 40rpx;
}
.wb-heading {
	display: block;
	margin-bottom: 18rpx;
	font-size: 32rpx;
	font-weight: 600;
	line-height: 44rpx;
}
.wb-section--management .wb-heading {
	margin-bottom: 24rpx;
}
.wb-shortcuts {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 18rpx;
}
.wb-shortcuts .wb-shortcut {
	position: relative;
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	min-width: 0;
	width: 100%;
	min-height: 220rpx;
	padding: 28rpx 24rpx;
	box-sizing: border-box;
	overflow: hidden;
	border-radius: 24rpx;
	background: var(--wb-tile);
	text-align: left;
}
.wb-shortcut--appointment {
	--wb-tile: #fff2af;
	--wb-art-width: 121.2rpx;
	--wb-art-height: 134.8rpx;
	--wb-art-top: 18rpx;
	--wb-art-right: 10.8rpx;
	--wb-text-offset: 4rpx;
}
.wb-shortcut--open-card {
	--wb-tile: #c1e5ff;
	--wb-art-width: 124.4rpx;
	--wb-art-height: 93.2rpx;
	--wb-art-top: 26rpx;
	--wb-art-right: 17.6rpx;
}
.wb-shortcut--members {
	--wb-tile: #ffe3b5;
	--wb-art-width: 134.4rpx;
	--wb-art-height: 115.4rpx;
	--wb-art-top: 23.3rpx;
	--wb-art-right: 9.6rpx;
}
.wb-shortcut--receipt {
	--wb-tile: #cef3d0;
	--wb-art-width: 117.9rpx;
	--wb-art-height: 119.2rpx;
	--wb-art-top: 23.2rpx;
	--wb-art-right: 22.2rpx;
}
.wb-shortcut-art {
	position: absolute;
	top: var(--wb-art-top);
	right: var(--wb-art-right);
	width: var(--wb-art-width);
	height: var(--wb-art-height);
	pointer-events: none;
}
.wb-shortcut-badge {
	position: relative;
	width: 60rpx;
	height: 60rpx;
	border-radius: 28rpx;
	background: #fff;
}
.wb-shortcut-title {
	position: relative;
	margin-top: 22rpx;
	margin-left: var(--wb-text-offset, 0rpx);
	font-size: 32rpx;
	font-weight: 600;
	line-height: 44rpx;
}
.wb-shortcut-description {
	position: relative;
	margin-top: 4rpx;
	margin-left: var(--wb-text-offset, 0rpx);
	color: #686474;
	font-size: 24rpx;
	line-height: 34rpx;
}
.wb-list {
	display: flex;
	flex-direction: column;
	gap: 20rpx;
}
.wb-list .wb-row {
	display: flex;
	align-items: center;
	width: 100%;
	min-height: 96rpx;
	padding: 0 24rpx;
	gap: 12rpx;
	box-sizing: border-box;
	border-radius: 28rpx;
	background: #fff;
	text-align: left;
}
.wb-icon {
	flex-shrink: 0;
	width: 36rpx;
	height: 36rpx;
	transform: translateY(-2rpx);
}
.wb-label {
	flex: 1;
	min-width: 0;
	font-size: 28rpx;
	line-height: 40rpx;
	font-weight: 600;
}
.wb-chevron {
	flex-shrink: 0;
	width: 32rpx;
	height: 32rpx;
}
</style>
