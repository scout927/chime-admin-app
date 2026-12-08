<template>
	<view class="qm-date-calendar">
		<view class="qm-date-calendar__toolbar">
			<button
				class="qm-date-calendar__arrow"
				aria-label="上一月"
				:disabled="previousDisabled"
				@tap="moveMonth(-1)"
			>
				<view class="qm-date-calendar__chevron qm-date-calendar__chevron--previous" />
			</button>
			<text class="qm-date-calendar__month" aria-live="polite">{{ monthLabel }}</text>
			<button class="qm-date-calendar__arrow" aria-label="下一月" @tap="moveMonth(1)">
				<view class="qm-date-calendar__chevron" />
			</button>
		</view>
		<view class="qm-date-calendar__weekdays">
			<text v-for="day in weekdays" :key="day">{{ day }}</text>
		</view>
		<view class="qm-date-calendar__grid">
			<button
				v-for="date in dates"
				:key="date"
				class="qm-date-calendar__day"
				:class="{
					'is-outside': date.slice(0, 7) !== visible.slice(0, 7),
					'is-today': date === today,
					'is-selected': selected(date),
					'is-in-range': !!range?.end && date >= range.start && date <= range.end,
					'is-range-start': date === range?.start,
					'is-range-end': date === range?.end,
				}"
				:disabled="!!minDate && date < minDate"
				:aria-label="dateLabel(date, true) + (date === today ? '，今天' : '') + (date === range?.start ? '，开始日期' : '') + (date === range?.end ? '，结束日期' : '')"
				:aria-pressed="selected(date)"
				@tap="select(date)"
			>
				<text>{{ Number(date.slice(8)) }}</text>
			</button>
		</view>
		<view v-if="!range" class="qm-date-calendar__summary">
			<text>{{ dateLabel(modelValue, true) }}</text>
			<button :disabled="!!minDate && today < minDate" @tap="select(today)">今天</button>
		</view>
	</view>
</template>
<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { dateLabel, monthDates, shiftMonth, todayKey, weekdays } from "../utils/appointment";

const props = defineProps<{
	modelValue: string;
	minDate?: string;
	range?: { start: string; end: string };
}>();
const emit = defineEmits<{ (event: "update:modelValue", value: string): void }>();
const visible = ref(props.modelValue);
const today = todayKey();
const dates = computed(() => monthDates(visible.value));
const monthLabel = computed(() => {
	const [year, month] = visible.value.split("-");
	return `${year}年${Number(month)}月`;
});
const previousDisabled = computed(
	() => !!props.minDate && visible.value.slice(0, 7) <= props.minDate.slice(0, 7),
);
watch(() => props.modelValue, (value) => { visible.value = value; });
function selected(date: string) {
	return props.range
		? date === props.range.start || date === props.range.end
		: date === props.modelValue;
}
function moveMonth(offset: number) {
	if (offset < 0 && previousDisabled.value) return;
	visible.value = shiftMonth(visible.value.slice(0, 7) + "-01", offset);
}
function select(date: string) {
	if (props.minDate && date < props.minDate) return;
	visible.value = date;
	emit("update:modelValue", date);
}
</script>
<style scoped lang="scss">
.qm-date-calendar__toolbar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 20rpx;
}
.qm-date-calendar__month {
	color: var(--qm-deep);
	font-size: 32rpx;
	font-weight: 600;
}
.qm-date-calendar__arrow {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 88rpx;
	height: 88rpx;
	color: var(--qm-brand);
	border-radius: 24rpx;
	background: var(--qm-paper);
}
.qm-date-calendar__chevron {
	width: 15rpx;
	height: 15rpx;
	border-top: 3rpx solid currentColor;
	border-right: 3rpx solid currentColor;
	transform: rotate(45deg);
	&--previous { transform: rotate(-135deg); }
}
.qm-date-calendar__weekdays,
.qm-date-calendar__grid {
	display: grid;
	grid-template-columns: repeat(7, minmax(0, 1fr));
	text-align: center;
}
.qm-date-calendar__weekdays {
	padding: 12rpx 0;
	color: var(--qm-muted);
	font-size: 24rpx;
}
.qm-date-calendar__day {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 100%;
	min-width: 0;
	height: 88rpx;
	color: var(--qm-deep);
	font-size: 29rpx;
	text {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 72rpx;
		height: 72rpx;
		box-sizing: border-box;
		border-radius: 50%;
	}
	&.is-outside { color: var(--qm-muted); }
	&.is-in-range { background: var(--qm-lilac); }
	&.is-range-start { border-radius: 44rpx 0 0 44rpx; }
	&.is-range-end { border-radius: 0 44rpx 44rpx 0; }
	&.is-range-start.is-range-end { border-radius: 44rpx; }
	&.is-today text { border: 1px solid var(--qm-brand); }
	&.is-selected text {
		background: var(--qm-brand);
		color: var(--qm-paper);
		font-weight: 600;
	}
}
.qm-date-calendar button[disabled] { opacity: 0.35; }
.qm-date-calendar button:focus-visible {
	outline: 2px solid var(--qm-brand);
	outline-offset: -2px;
}
.qm-date-calendar__summary {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16rpx;
	margin-top: 20rpx;
	padding: 16rpx 0 6rpx;
	border-top: 1px solid var(--qm-line);
	color: var(--qm-muted);
	font-size: 24rpx;
	button {
		flex-shrink: 0;
		min-height: 88rpx;
		padding: 0 20rpx;
		color: var(--qm-brand);
		font-size: 26rpx;
	}
}
</style>
