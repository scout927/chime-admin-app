<template>
	<cl-page background-color="#f3f5f8" :status-bar="false">
		<view class="chime-business my-page">
			<image class="my-background" :src="headerBackground" mode="widthFix" aria-hidden="true" />
			<qm-main-header centered :background-image="headerBackground">
				<text class="my-heading">我的</text>
			</qm-main-header>
			<view class="my-content">
				<button class="my-profile" :aria-label="user.token ? '编辑个人资料' : '前往登录'" @tap="profile">
					<image class="my-watermark" src="/static/my/profile-shop.svg" mode="aspectFit" aria-hidden="true" />
					<view class="qm-avatar my-avatar">
						<image v-if="user.info?.avatarUrl" :src="user.info.avatarUrl" mode="aspectFill" />
						<text v-else>{{ name.slice(0, 1) }}</text>
					</view>
					<view class="my-profile-copy">
						<view class="my-name-line">
							<text class="my-name">{{ name }}</text>
							<text v-if="user.token" class="my-role">{{ role }}</text>
							<view class="my-session">
								<text>{{ user.token ? "已登录" : "前往登录" }}</text>
								<image src="/static/business/my-imgIcon1.svg" mode="aspectFit" aria-hidden="true" />
							</view>
						</view>
						<text class="my-account">{{
							user.token ? "账号：" + (user.info?.username || "未记录") : "登录后管理门店日常事务"
						}}</text>
					</view>
				</button>
				<view v-for="group in groups" :key="group.title" class="my-section">
					<text class="my-section-title">{{ group.title }}</text>
					<view class="my-menu">
						<button
							v-for="item in group.items"
							:key="item.title"
							class="my-row"
							@tap="open(item)"
						>
							<view class="my-icon">
								<image :src="'/static/my/' + item.icon + '.svg'" mode="aspectFit" aria-hidden="true" />
							</view>
							<text class="my-row-label">{{ item.title }}</text>
							<image class="my-chevron" src="/static/my/row-chevron.svg" mode="aspectFit" aria-hidden="true" />
						</button>
					</view>
				</view>
				<button class="my-logout" @tap="user.token ? (logoutVisible = true) : router.login()">
					{{ user.token ? "退出登录" : "前往登录" }}
				</button>
			</view>
		</view>
		<tabbar design />
		<qm-confirm
			v-model="logoutVisible"
			title="退出登录？"
			message="退出后需要重新登录，才能继续管理门店。"
			confirm-text="退出登录"
			:busy="loggingOut"
			@confirm="logout"
		/>
	</cl-page>
</template>
<script setup lang="ts">
import QmMainHeader from "./components/qm-main-header.vue";
import { computed, ref } from "vue";
import { useCool, useStore } from "/@/cool";
import Tabbar from "./components/tabbar.vue";
import QmConfirm from "./components/qm-confirm.vue";
const { router } = useCool();
const { user } = useStore();
const headerBackground = "/static/my/header-gradient.svg";
const logoutVisible = ref(false),
	loggingOut = ref(false);
const name = computed(
		() => user.info?.nickName || user.info?.name || user.info?.username || "门店账号",
	),
	role = computed(() =>
		(user.info as any)?.role === "staff"
			? "店员"
			: (user.info as any)?.role === "platform_admin"
				? "平台管理员"
				: (user.info as any)?.role === "manager"
					? "店长"
					: "门店账号",
	);
const groups = [
	{
		title: "账号管理",
		items: [
			{ title: "个人资料", icon: "person", path: "/pages/user/set" },
			{ title: "账号信息", icon: "account", path: "/pages/user/set", account: true },
		],
	},
	{
		title: "关于与协议",
		items: [
			{ title: "关于千绵美学", icon: "info", path: "/pages/user/about" },
			{ title: "用户协议", icon: "agreement", key: "userAgreement" },
			{ title: "隐私政策", icon: "privacy", key: "privacyPolicy" },
		],
	},
];
function profile() {
	if (user.token) router.push("/pages/user/set");
	else router.login();
}
function open(item: any) {
	if (item.key)
		router.push({ path: "/pages/user/doc", query: { key: item.key, title: item.title } });
	else router.push({ path: item.path, query: item.account ? { view: "account" } : undefined });
}
async function logout() {
	if (loggingOut.value) return;
	loggingOut.value = true;
	try {
		await user.logout();
		logoutVisible.value = false;
	} finally {
		loggingOut.value = false;
	}
}
</script>
<style scoped lang="scss">
.my-page {
	--qm-paper: #f3f5f8;
	--qm-main-header-gutter: 32rpx;
	--qm-main-header-background: var(--qm-paper);
	--qm-ink: #2b2338;
	position: relative;
	min-height: calc(100vh - var(--qm-tabbar-row-height) - env(safe-area-inset-bottom, 0px));
	background: var(--qm-paper);
}
.my-background {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	pointer-events: none;
}
.my-heading {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
	width: 100%;
	min-height: 88rpx;
	font-size: 32rpx;
	font-weight: 600;
}
.my-content {
	position: relative;
	padding: 22rpx 32rpx 32rpx;
}
.my-profile {
	position: relative;
	display: flex;
	align-items: center;
	gap: 20rpx;
	width: 100%;
	min-height: 220rpx;
	padding: 28rpx 32rpx;
	box-sizing: border-box;
	text-align: left;
	border-radius: 32rpx;
	background: #49386d;
	color: #fff;
	overflow: hidden;
}
.my-watermark {
	position: absolute;
	width: 216rpx;
	height: 200rpx;
	right: 10rpx;
	bottom: 0;
	pointer-events: none;
}
.my-avatar {
	position: relative;
	width: 116rpx;
	height: 116rpx;
	box-sizing: border-box;
	border: 2rpx solid #ffffff80;
	background: #efe6fc;
	color: #49386d;
	font-size: 44rpx;
}
.my-profile-copy {
	position: relative;
	flex: 1;
	min-width: 0;
}
.my-name-line {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 6rpx 16rpx;
}
.my-name {
	font-size: 44rpx;
	font-weight: 700;
	line-height: 1.2;
	overflow-wrap: anywhere;
}
.my-role,
.my-session {
	padding: 4rpx 12rpx;
	border-radius: 28rpx;
	background: #ffffff29;
	color: #f3eaff;
	font-size: 24rpx;
	line-height: 34rpx;
	white-space: nowrap;
}
.my-session {
	display: flex;
	align-items: center;
	gap: 2rpx;
	image {
		width: 18rpx;
		height: 18rpx;
		filter: brightness(0) invert(1);
	}
}
.my-account {
	display: block;
	color: #e4d8f1;
	font-size: 26rpx;
	line-height: 1.4;
	margin-top: 18rpx;
	overflow-wrap: anywhere;
}
.my-section {
	margin-top: 36rpx;
}
.my-section-title {
	display: block;
	margin-bottom: 26rpx;
	font-size: 30rpx;
	font-weight: 600;
	line-height: 42rpx;
}
.my-menu {
	border-radius: 32rpx;
	background: #fff;
}
.my-row {
	position: relative;
	display: flex;
	align-items: center;
	width: 100%;
	min-height: 104rpx;
	gap: 24rpx;
	padding: 12rpx 24rpx;
	box-sizing: border-box;
	text-align: left;
}
.my-row + .my-row::before {
	content: "";
	position: absolute;
	top: 0;
	left: 104rpx;
	right: 24rpx;
	border-top: 1px solid #eeeaf2;
}
.my-row-label {
	flex: 1;
	min-width: 0;
	font-size: 28rpx;
	font-weight: 600;
}
.my-icon {
	display: flex;
	flex-shrink: 0;
	align-items: center;
	justify-content: center;
	width: 56rpx;
	height: 56rpx;
	border-radius: 16rpx;
	background: #efe6fc;
	image {
		width: 32rpx;
		height: 32rpx;
	}
}
.my-chevron {
	width: 32rpx;
	height: 32rpx;
	flex-shrink: 0;
}
.my-content .my-logout {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 100%;
	min-height: 88rpx;
	margin-top: 88rpx;
	border-radius: 24rpx;
	background: #fff;
	color: #686474;
	font-size: 28rpx;
	font-weight: 600;
}
</style>
