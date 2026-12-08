<template>
	<qm-page title="门店品牌">
		<template #right>
			<button class="qm-inline" aria-label="更多操作" @tap="openMore">更多</button>
		</template>
		<view class="qm-panel qm-identity brand-logo">
			<view class="qm-avatar brand-logo__mark">{{ form.logoText }}</view>
			<view class="brand-logo__copy">
				<text class="qm-identity__name">门店 Logo</text>
				<text class="qm-identity__meta">1:1 正方形 · ≤ 2MB</text>
			</view>
			<button class="qm-inline brand-logo__edit" @tap="changeLogo">更换</button>
		</view>
		<view class="qm-form-section">
			<text class="qm-section-title">基础信息</text>
			<view class="qm-field">
				<text class="qm-label">门店名称</text>
				<cl-input v-model="form.name" placeholder="请输入门店名称" />
			</view>
			<view class="qm-field">
				<text class="qm-label">门店简称</text>
				<cl-input v-model="form.shortName" placeholder="请输入门店简称" />
			</view>
			<view class="qm-field">
				<text class="qm-label">联系电话</text>
				<cl-input v-model="form.phone" placeholder="请输入联系电话" />
			</view>
		</view>
		<view class="qm-panel brand-fields">
			<button class="qm-row" @tap="pickCategory">
				<text>门店品类</text><text class="brand-fields__value">{{ form.category }}</text>
				<image class="qm-chevron" src="/static/my/row-chevron.svg" mode="aspectFit" aria-hidden="true" />
			</button>
			<button class="qm-row" @tap="pickAddress">
				<text>门店地址</text><text class="brand-fields__value">{{ form.address }}</text>
				<image class="qm-chevron" src="/static/my/row-chevron.svg" mode="aspectFit" aria-hidden="true" />
			</button>
			<button class="qm-row" @tap="pickHours">
				<text>营业时间</text><text class="brand-fields__value">{{ form.hours }}</text>
				<image class="qm-chevron" src="/static/my/row-chevron.svg" mode="aspectFit" aria-hidden="true" />
			</button>
		</view>
		<view class="qm-form-section">
			<text class="qm-section-title">门店简介</text>
			<cl-textarea v-model="form.intro" :maxlength="100" placeholder="介绍一下你的门店" />
			<text class="qm-hint brand-intro__count">{{ form.intro.length }}/100</text>
		</view>
		<text class="qm-hint">修改后对会员端展示的同名门店生效</text>
		<template #footer>
			<qm-button @click="save">保存修改</qm-button>
		</template>
	</qm-page>
</template>

<script lang="ts" setup>
import { reactive } from "vue";
import { useUi } from "/$/cool-ui";
import QmPage from "./components/qm-page.vue";
import QmButton from "./components/qm-button.vue";

const ui = useUi();

// Mock 数据（按设计稿 11 门店品牌）。
// TODO: 接入门店品牌 service 后替换。
const form = reactive({
	logoText: "星",
	name: "星漾美肌 · 南山店",
	shortName: "星漾南山",
	category: "美容美体 / 皮肤管理",
	phone: "0755-8866 6688",
	address: "南山区科技园南区 A 座 1F",
	hours: "10:00 - 22:00",
	intro: "专注轻医美与肌肤管理，主打水光焕肤与肩颈舒缓，到店可享会员专属价。",
});

function openMore() {
	ui.showTips("更多操作即将上线");
}

function changeLogo() {
	ui.showTips("Logo 上传即将上线");
}

function pickCategory() {
	ui.showTips("品类选择即将上线");
}

function pickAddress() {
	ui.showTips("地址选择即将上线");
}

function pickHours() {
	ui.showTips("营业时间设置即将上线");
}

function save() {
	if (!form.name.trim()) {
		ui.showTips("请输入门店名称");
		return;
	}
	// TODO: 调用保存接口
	ui.showTips("已保存");
}
</script>

<style lang="scss" scoped>
.brand-logo__mark {
	width: 92rpx;
	height: 92rpx;
	border-radius: 24rpx;
	background: var(--qm-deep);
	color: var(--qm-on-brand);
}
.brand-logo__copy {
	flex: 1;
	min-width: 0;
}
.brand-logo .brand-logo__edit {
	flex-shrink: 0;
	min-height: 88rpx;
	padding: 0 24rpx;
	border-radius: var(--qm-control-radius);
	background: var(--qm-lilac);
}
.brand-fields {
	padding-top: 0;
	padding-bottom: 0;
	.qm-row > text:first-child {
		flex-shrink: 0;
	}
}
.brand-fields__value {
	flex: 1;
	min-width: 0;
	text-align: right;
	overflow-wrap: anywhere;
	color: var(--qm-muted);
	font-size: 26rpx;
}
.brand-intro__count {
	text-align: right;
}
</style>
