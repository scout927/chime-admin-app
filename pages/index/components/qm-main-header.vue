<template>
	<view
		class="qm-main-header"
		:class="{
			'qm-main-header--mini': navigation.enabled,
			'qm-main-header--image': backgroundImage,
		}"
		:style="navigationStyle"
	>
		<image
			v-if="navigation.enabled && backgroundImage"
			class="qm-main-header__background"
			:src="backgroundImage"
			mode="widthFix"
			aria-hidden="true"
		/>
		<slot />
		<view
			v-if="navigation.enabled && !backgroundImage"
			class="qm-main-header__status"
			:style="{ height: navigation.statusBarHeight + 'px' }"
		/>
	</view>
</template>
<script lang="ts">
export default { options: { virtualHost: true } };
</script>
<script setup lang="ts">
import { computed } from "vue";
import { useMiniNavigation } from "../utils/use-mini-navigation";
const props = defineProps<{ centered?: boolean; backgroundImage?: string }>();
const navigation = useMiniNavigation();
const navigationStyle = computed(() => {
	if (!navigation.enabled) return {};
	const edge = navigation.sideInset + "px";
	if (props.backgroundImage) {
		return {
			top: "0px",
			minHeight: navigation.navigationBottom + "px",
			paddingTop: navigation.statusBarHeight + "px",
			paddingRight: edge,
			paddingLeft: props.centered ? edge : undefined,
		};
	}
	const paddedEdge = "calc(" + edge + " - var(--qm-main-header-gutter, 38rpx))";
	return {
		top: navigation.statusBarHeight + "px",
		minHeight: navigation.barHeight + "px",
		paddingRight: paddedEdge,
		paddingLeft: props.centered ? paddedEdge : undefined,
	};
});
</script>
<style scoped lang="scss">
.qm-main-header--mini {
	position: sticky;
	z-index: 40;
	display: flex;
	align-items: center;
	box-sizing: border-box;
	background: var(--qm-main-header-background, var(--qm-paper, #f8f5f0));
}
.qm-main-header__status {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	background: var(--qm-main-header-status, var(--qm-paper, #f8f5f0));
}
.qm-main-header--image {
	padding-left: var(--qm-main-header-gutter, 38rpx);
}
.qm-main-header--mini.qm-main-header--image {
	overflow: hidden;
	background: var(--qm-main-header-background, #fff);
}
.qm-main-header__background {
	position: absolute;
	top: 0;
	left: 0;
	z-index: -1;
	display: block;
	width: 100%;
	pointer-events: none;
}
</style>
