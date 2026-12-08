<template>
	<view class="qm-quick-actions" :class="{ 'qm-quick-actions--home': appointmentShortcut }" aria-label="日常业务">
		<button
			v-for="item in items"
			:key="item.action"
			class="qm-quick-actions__card"
			:class="'is-' + item.tone"
			@tap="run(item.action)"
		>
			<view class="qm-quick-actions__copy">
				<view class="qm-quick-actions__heading">
					<text class="qm-quick-actions__title">{{ item.label }}</text>
					<view v-if="appointmentShortcut && item.action === 'consume'" class="qm-quick-actions__arrow">
						<image src="/static/home/shortcut-arrow.svg" mode="aspectFit" aria-hidden="true" />
					</view>
				</view>
				<text v-if="!appointmentShortcut || item.action === 'consume'" class="qm-quick-actions__hint">{{ item.hint }}</text>
				<view v-else class="qm-quick-actions__arrow">
					<image src="/static/home/shortcut-arrow.svg" mode="aspectFit" aria-hidden="true" />
				</view>
			</view>
			<image class="qm-quick-actions__icon" :src="item.icon" :mode="appointmentShortcut ? 'scaleToFill' : 'aspectFit'" aria-hidden="true" />
		</button>
	</view>
	<qm-member-business-sheet ref="businessSheet" @saved="emit('saved')" />
</template>
<script setup lang="ts">
import { computed, ref } from "vue";
import QmMemberBusinessSheet from "./qm-member-business-sheet.vue";
const businessSheet = ref<InstanceType<typeof QmMemberBusinessSheet>>();
import { useCool } from "/@/cool";
const props = defineProps<{ appointmentShortcut?: boolean }>();
const { router } = useCool();
const emit = defineEmits<{ (e: "saved"): void }>();
const iconPath = (name: string) =>
	props.appointmentShortcut
		? `/static/business/v54/quick-${name}.png`
		: `/static/business/v53/quick-${name}.svg`;
const items = computed(() => [
	{ action: "consume", label: "会员消费", hint: props.appointmentShortcut ? "按次付款 / 扣次卡" : "按次 / 扣次卡", tone: "blue", icon: iconPath("deduct") },
	props.appointmentShortcut
		? { action: "appointment", label: "预约日程", hint: "门店排期", tone: "yellow", icon: iconPath("appointment") }
		: { action: "openCard", label: "会员开卡", hint: "新建次卡", tone: "yellow", icon: iconPath("open") },
	{ action: "guest", label: "散客消费", hint: "快速登记", tone: "green", icon: iconPath("receipt") },
	{ action: "addMember", label: "新增会员", hint: "建档开卡", tone: "orange", icon: iconPath("member") },
]);
function run(action: string) {
	if (action === "appointment") return router.push("/pages/index/appointment");
	if (action === "guest") return router.push("/pages/index/consume-form");
	if (action === "addMember") return businessSheet.value?.openCreate();
	router.push({ path: "/pages/index/member-select", query: { purpose: action } });
}
</script>
<style scoped lang="scss">
.qm-quick-actions {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 18rpx;
	width: 100%;
	margin: 40rpx 0 0;
}
.qm-quick-actions__card {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8rpx;
	width: 100%;
	min-height: 140rpx;
	padding: 18rpx 20rpx !important;
	border-radius: 20rpx !important;
	box-sizing: border-box;
	text-align: left;
	background: #ece9f6 !important;
}
.qm-quick-actions__copy {
	display: flex;
	flex-direction: column;
	gap: 8rpx;
	min-width: 0;
}
.qm-quick-actions__title {
	font-size: 30rpx;
	font-weight: 600;
	line-height: 1.3;
	color: #2e2638;
}
.qm-quick-actions__hint {
	font-size: 24rpx;
	line-height: 1.3;
	color: #6f6a7c;
}
.qm-quick-actions__icon {
	width: 92rpx;
	height: 86rpx;
	flex-shrink: 0;
}
.qm-quick-actions__card.is-blue {
	background: #c6ebfc !important;
}
.qm-quick-actions__card.is-yellow {
	background: #fff4b5 !important;
}
.qm-quick-actions__card.is-green {
	background: #d2f8d5 !important;
}
.qm-quick-actions__card.is-orange {
	background: #ffe5b8 !important;
}
.qm-quick-actions--home {
	margin-top: 24rpx;
	.qm-quick-actions__card {
		position: relative;
		min-height: 140rpx;
		padding: 12rpx 24rpx 12rpx 28rpx !important;
		&.is-blue .qm-quick-actions__icon {
			right: 24rpx;
			top: 16rpx;
			width: 108rpx;
			height: 100rpx;
		}
		&.is-yellow .qm-quick-actions__icon {
			right: 10rpx;
			top: 18rpx;
			width: 114rpx;
			height: 104rpx;
		}
		&.is-green .qm-quick-actions__icon {
			right: 14rpx;
			top: 10rpx;
			width: 128rpx;
			height: 116rpx;
		}
		&.is-orange .qm-quick-actions__icon {
			right: 22rpx;
			top: 8rpx;
			width: 102rpx;
			height: 122rpx;
		}
	}
	.qm-quick-actions__copy {
		position: relative;
		z-index: 1;
	}
	.qm-quick-actions__heading {
		display: flex;
		align-items: center;
		gap: 4rpx;
	}
	.qm-quick-actions__icon {
		position: absolute;
		pointer-events: none;
	}
	.qm-quick-actions__hint {
		color: #53667a;
	}
}
.qm-quick-actions__arrow {
	display: flex;
	flex-shrink: 0;
	align-items: center;
	justify-content: center;
	width: 42rpx;
	height: 28rpx;
	border-radius: 28rpx;
	background: #fff;
	image {
		width: 19.4rpx;
		height: 12.4rpx;
		transform: scaleX(-1);
	}
}
.qm-quick-actions__heading .qm-quick-actions__arrow {
	width: 36rpx;
	height: 24rpx;
	image {
		width: 16.7rpx;
		height: 10.6rpx;
	}
}
@media (max-width: 350px) {
	.qm-quick-actions__title {
		font-size: 28rpx;
	}
	.qm-quick-actions__icon {
		width: 80rpx;
		height: 74rpx;
	}
	.qm-quick-actions--home .qm-quick-actions__hint {
		font-size: 22rpx;
	}
}
</style>
