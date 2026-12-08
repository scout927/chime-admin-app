<template>
	<cl-footer :flex="false" background-color="#fff" :z-index="399" :padding="0">
		<view class="chime-business qm-tabbar" role="navigation" aria-label="主要导航">
			<button
				v-for="item in list"
				:key="item.pagePath"
				class="qm-tabbar__item"
				:aria-label="item.text"
				:aria-current="item.active ? 'page' : undefined"
				:class="{ 'is-active': item.active }"
				@tap="router.switchTab(item.page)"
			>
				<view class="qm-tabbar__content">
					<image :src="item.icon" class="qm-tabbar__icon" mode="aspectFit" aria-hidden="true" />
					<text>{{ item.text }}</text>
				</view>
			</button>
		</view>
	</cl-footer>
</template>
<script setup lang="ts">
import { ref, computed } from "vue";
// #ifdef MP-WEIXIN
import { onMounted } from "vue";
// #endif
import { onShow } from "@dcloudio/uni-app";
import { useCool } from "/@/cool";
const { router } = useCool();
defineProps<{ design?: boolean }>();
const path = ref(router.path);
onShow(() => (path.value = router.path));
// #ifdef MP-WEIXIN
onMounted(() => uni.hideTabBar({ animation: false }));
// #endif
const list = computed(() =>
	router.tabs.map((item) => {
		const page = item.pagePath.split("/").pop() || "home";
		const active = (path.value || "").replace(/^\//, "") === item.pagePath;
		return {
			...item,
			page,
			active,
			text: (item.text || "").replace(/%/g, ""),
			icon: `/static/icon/tabbar/chime-${page}${active ? "-active" : ""}.svg`,
		};
	}),
);
</script>
<style scoped lang="scss">
.qm-tabbar {
	display: grid;
	grid-template-columns: repeat(4, 1fr);
	background: #fff;
	box-shadow: 0 -1px 2px rgba(0, 0, 0, 0.1);
	font-family: "PingFang SC", "BeautyOS Noto Sans SC", sans-serif;
}
.qm-tabbar__item {
	display: flex;
	justify-content: center;
	min-width: 0;
	min-height: var(--qm-tabbar-row-height);
	padding-top: 4rpx;
	box-sizing: border-box;
	color: #898c92;
	font-size: 20rpx;
	font-weight: 400;
	line-height: 24rpx;
}
.qm-tabbar__item:focus-visible {
	outline-offset: -2px;
}
.qm-tabbar__content {
	display: flex;
	flex-direction: column;
	align-items: center;
	width: 124rpx;
	max-width: 100%;
	padding: 4rpx 0;
	border-radius: 80rpx;
}
.qm-tabbar__icon {
	display: block;
	width: 52rpx;
	height: 52rpx;
}
.qm-tabbar__item.is-active {
	color: #6c2abe;
	font-weight: 600;
}
.qm-tabbar__item.is-active .qm-tabbar__content {
	background: #f6f6f6;
}
</style>
