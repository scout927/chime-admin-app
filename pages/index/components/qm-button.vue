<template>
	<button
		:id="id"
		class="qm-button"
		role="button"
		:tabindex="disabled || loading ? -1 : 0"
		:aria-disabled="disabled || loading"
		:class="'qm-button--' + variant"
		:disabled="disabled || loading"
		:aria-busy="loading"
		@tap="activate"
	>
		<text>{{ loading ? loadingText : "" }}</text
		><slot v-if="!loading" />
	</button>
</template>
<script setup lang="ts">
import { onMounted, onBeforeUnmount } from "vue";
const props = withDefaults(
	defineProps<{
		variant?: "primary" | "secondary" | "danger";
		disabled?: boolean;
		loading?: boolean;
		loadingText?: string;
	}>(),
	{ variant: "primary", loadingText: "正在提交…" },
);
const id = "qm-button-" + Math.random().toString(36).slice(2);
let element: HTMLElement | null = null;
function onKeydown(event: KeyboardEvent) {
	if (event.key === "Enter" || event.key === " ") {
		event.preventDefault();
		activate();
	}
}
onMounted(() => {
	// #ifdef H5
	element = document.getElementById(id);
	element?.addEventListener("keydown", onKeydown);
	// #endif
});
onBeforeUnmount(() => {
	// #ifdef H5
	element?.removeEventListener("keydown", onKeydown);
	// #endif
});
const emit = defineEmits<{ (e: "click"): void }>();
function activate() {
	if (!props.disabled && !props.loading) emit("click");
}
</script>
<style lang="scss" scoped>
.qm-button {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 100%;
	min-height: var(--qm-control-height, 88rpx);
	padding: 14rpx 22rpx !important;
	border: 1px solid transparent !important;
	border-radius: var(--qm-control-radius, 24rpx) !important;
	background: var(--qm-brand, #7145b9) !important;
	color: var(--qm-on-brand, #fdf9ff) !important;
	font-size: var(--qm-button-font-size, 28rpx) !important;
	font-weight: var(--qm-button-font-weight, 600);
	line-height: 1.5 !important;
	box-sizing: border-box;
}
.qm-button--secondary {
	background: var(--qm-lilac, #efe6fc) !important;
	color: var(--qm-brand, #7145b9) !important;
}
.qm-button--danger {
	background: var(--qm-danger, #9e4653) !important;
}
.qm-button[disabled] {
	background: #eae7ef !important;
	color: #686474 !important;
	opacity: 1;
}
.qm-button::after {
	border: 0;
}
</style>
