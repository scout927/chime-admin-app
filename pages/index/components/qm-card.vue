<template>
	<view
		class="qm-card"
		:class="{ 'is-muted': state !== '可使用', 'qm-card--archive': appearance === 'archive' }"
		:style="paletteStyle"
	>
		<image v-if="!appearance" class="qm-card__watermark" src="/static/business/chime-mark.png" mode="aspectFit" />
		<view class="qm-card__heading">
			<image v-if="!appearance" src="/static/business/chime-mark.png" mode="aspectFit" />
			<text class="qm-card__name">{{ card.cardName || "会员次卡" }}</text>
			<text v-if="appearance === 'archive'" class="qm-card__term">{{ expiry }}</text>
			<text
				class="qm-tag"
				:class="{ 'is-success': state === '可使用', 'is-warning': state === '已过期' }"
				>{{ state }}</text
			></view
		>
		<view class="qm-card__balance"
			><view
				><text class="qm-card__number">{{ card.remainTimes ?? 0 }}</text
				><text>次可用 / 共 {{ card.totalTimes ?? "—" }} 次</text></view
			><view v-if="appearance === 'archive' && progress.length" class="qm-card__progress" aria-hidden="true">
				<view v-for="(fill, index) in progress" :key="index" class="qm-card__segment">
					<view :style="{ width: fill + '%' }" />
				</view>
			</view>
			<view v-else-if="!appearance" class="qm-card__expiry"
				><text>{{ expiry }}</text
				><text v-if="card.expireTime">到期</text></view
			></view
		>
		<view v-if="showActions || $slots.default" class="qm-card__bottom"
			><template v-if="showActions"
				><button class="qm-card__details" @tap="emit('manage')">
					次卡详情<image
						src="/static/business/v53/chevron.svg"
						mode="aspectFit"
					/></button
				><button
					class="qm-card__deduct"
					:disabled="state !== '可使用'"
					@tap="emit('deduct')"
				>
					扣次
				</button></template
			><slot v-else
		/></view>
	</view>
</template>
<script setup lang="ts">
import { cardColorStyle } from "../utils/card-template";
import { computed } from "vue";
import { cardStatus, type CardAccount } from "../utils/card-policy";
const props = defineProps<{ card: CardAccount; showActions?: boolean; appearance?: "archive" }>();
const emit = defineEmits<{ (event: "manage"): void; (event: "deduct"): void }>();
const paletteStyle = computed(() => cardColorStyle(props.card.color || "gold"));
const state = computed(() => cardStatus(props.card));
const expiry = computed(() =>
	props.card.expireTime ? props.card.expireTime.slice(0, 10).replace(/-/g, ".") : "长期有效",
);
const progress = computed(() => {
	const total = Number(props.card.totalTimes);
	if (!Number.isSafeInteger(total) || total <= 0) return [];
	const segments = Math.min(total, 4);
	const filled = ((Number(props.card.remainTimes) || 0) / total) * segments;
	return Array.from({ length: segments }, (_, index) =>
		Math.max(0, Math.min(1, filled - index)) * 100,
	);
});
</script>
<style scoped lang="scss">
.qm-card {
	position: relative;
	padding: 30rpx;
	border: 1px solid var(--card-surface);
	border-radius: 38rpx;
	background: linear-gradient(145deg, var(--card-surface) 3%, #fffefd 80%);
	color: var(--qm-ink);
	margin: 24rpx 0;
	overflow: hidden;
}
.qm-card__watermark {
	position: absolute;
	width: 220rpx;
	height: 220rpx;
	right: 24rpx;
	top: -20rpx;
	opacity: 0.09;
	pointer-events: none;
}
.qm-card__heading {
	position: relative;
	display: flex;
	align-items: center;
	gap: 14rpx;
	font-size: 30rpx;
	font-weight: 500;
	> image {
		width: 42rpx;
		height: 42rpx;
		flex-shrink: 0;
	}
	> .qm-card__name {
		flex: 1;
		min-width: 0;
	}
	.qm-tag {
		font-weight: 400;
		font-size: 21rpx;
	}
}
.qm-card__balance {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16rpx;
	margin: 26rpx 0 8rpx;
	> view:first-child {
		display: flex;
		align-items: baseline;
		gap: 10rpx;
		flex-wrap: wrap;
	}
	text {
		font-size: 23rpx;
		color: var(--qm-muted);
	}
	.qm-card__number {
		font-size: 68rpx;
		color: var(--card-accent);
		font-weight: 700;
		line-height: 1.2;
		font-variant-numeric: tabular-nums;
	}
}
.qm-card__expiry {
	flex-shrink: 0;
	text-align: right;
	text {
		display: block;
	}
	text:first-child {
		font-size: 24rpx;
	}
}
.qm-card__bottom {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 18rpx;
	border-top: 1px solid var(--qm-line);
	padding-top: 22rpx;
	margin-top: 26rpx;
}
.qm-card__details {
	display: flex;
	align-items: center;
	gap: 6rpx;
	color: var(--qm-muted) !important;
	font-size: 25rpx !important;
	min-height: 84rpx;
	image {
		width: 26rpx;
		height: 26rpx;
	}
}
.qm-card__deduct {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 168rpx;
	min-height: 84rpx;
	border-radius: 23rpx !important;
	background: var(--qm-brand) !important;
	color: var(--qm-on-brand) !important;
	font-size: 27rpx !important;
}
.qm-card__deduct[disabled] {
	background: #e7e2eb !important;
	color: #8c8295 !important;
}
.is-muted {
	.qm-card__watermark {
		opacity: 0.04;
	}
}
.qm-card--archive {
	padding: 20rpx 28rpx 0;
	border: 0;
	border-radius: 28rpx;
	margin: 0 0 20rpx;
	background: var(--qm-surface);
	.qm-card__heading {
		gap: 8rpx;
		font-weight: 650;
	}
	.qm-card__name {
		overflow-wrap: anywhere;
	}
	.qm-card__term {
		flex: 0 0 auto;
		font-size: 24rpx;
		color: #886442;
		font-weight: 400;
	}
	.qm-tag {
		font-size: 22rpx;
	}
	.qm-tag.is-success {
		background: var(--qm-lilac);
		color: var(--qm-brand);
	}
	.qm-card__balance {
		margin: 14rpx 0 20rpx;
		> view:first-child {
			gap: 6rpx;
		}
		text {
			font-size: 27rpx;
			color: var(--qm-ink);
		}
		.qm-card__number {
			font-size: 48rpx;
			color: var(--qm-brand);
		}
	}
	.qm-card__bottom {
		margin: 0 -28rpx;
		padding: 0 28rpx;
		border-color: #eeecf2;
	}
	.qm-card__details {
		min-height: 86rpx;
		font-size: 27rpx !important;
	}
	.qm-card__deduct {
		width: 120rpx;
		min-height: 68rpx;
		border-radius: 999rpx !important;
	}
	.qm-card__deduct[disabled] {
		background: #e7e7ea !important;
		color: #62616a !important;
	}
}
.qm-card__progress {
	display: flex;
	justify-content: flex-end;
	flex-shrink: 0;
	gap: 8rpx;
	max-width: 40%;
}
.qm-card__segment {
	width: 54rpx;
	min-width: 0;
	height: 18rpx;
	border-radius: 4rpx;
	background: #ded9e9;
	overflow: hidden;
	> view {
		height: 100%;
		background: var(--qm-brand);
	}
}
.qm-card--archive.is-muted .qm-card__segment > view {
	background: #9a91ae;
}
</style>
