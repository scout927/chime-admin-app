<template>
	<qm-page tone="sky" :title="id ? '编辑预约' : created ? '预约已保存' : '新增预约'" :busy="saving || addingCalendar" :footer-stacked="created && calendarAvailable && !calendarAdded">
		<view v-if="created" class="qm-panel appointment-created">
			<text class="appointment-created__symbol" aria-hidden="true">✓</text>
			<text class="appointment-created__title">预约已保存</text>
			<text class="appointment-created__summary">{{ form.customerName.trim() }} · {{ project?.name }}</text>
			<text class="appointment-created__time">{{ dateLabel(form.date, true) }} {{ form.start }}–{{ timeLabel(form.endDate + ' ' + form.end, form.date) }}</text>
			<text v-if="calendarAdded" class="appointment-created__hint">已添加到手机日历，设置为开始时提醒。</text>
			<text v-else-if="calendarAvailable" class="appointment-created__hint">可创建手机日历日程，设置为开始时提醒。</text>
			<text v-if="calendarError" class="qm-error appointment-created__error" role="alert">{{ calendarError }}</text>
		</view>
		<view v-else-if="loading" class="qm-skeleton" />
		<view v-else-if="loadError" class="qm-empty"
			><text>预约资料加载失败</text><text>{{ loadError }}</text
			><qm-button @click="load">重新加载</qm-button></view
		>
		<template v-else>
			<view class="qm-panel appointment-panel">
				<view class="qm-field">
					<view class="appointment-customer-label">
						<text class="qm-label">姓名 <text class="qm-required">*</text></text>
						<button
							class="appointment-member-link"
							:disabled="saving"
							@tap="chooseMember"
						>
							{{ form.memberId ? "更换会员" : "从会员选择" }}
						</button>
					</view>
					<view v-if="form.memberId" class="appointment-member">
						<view class="appointment-member__copy"
							><text>{{ form.customerName }}</text
							><text>会员 · {{ form.memberPhone || "未填写手机号" }}</text></view
						>
						<button
							class="appointment-member-link"
							:disabled="saving"
							@tap="clearAppointmentMember(form)"
						>
							改为手输
						</button>
					</view>
					<cl-input
						v-else
						v-model="form.customerName"
						placeholder="请输入顾客姓名"
						:maxlength="50"
						:disabled="saving"
					/>
				</view>
				<view class="qm-field"
					><text class="qm-label">服务项目 <text class="qm-required">*</text></text
					><button
						class="appointment-select"
						:disabled="saving"
						@tap="projectVisible = true"
					>
						<text :class="{ placeholder: !project }">{{
							project?.name || "请选择服务项目"
						}}</text
						><image src="/static/business/v53/select-chevron.svg" /></button
				></view>
			</view>
			<view class="qm-panel appointment-panel">
				<view class="qm-field"
					><text class="qm-label">预约日期 <text class="qm-required">*</text></text
					><button
						class="appointment-select"
						:disabled="saving"
						aria-label="选择预约日期"
						@tap="openDate('start')"
						><text>{{ dateLabel(form.date, true) }}</text
						><image src="/static/business/v53/select-chevron.svg" /></button
				></view>
				<view class="appointment-time-pair">
					<view class="qm-field"
						><text class="qm-label">开始时间 <text class="qm-required">*</text></text
						><button
							class="appointment-select"
							:disabled="saving"
							@tap="openTime('start')"
						>
							<text>{{ form.start }}</text
							><image src="/static/business/v53/select-chevron.svg" /></button
					></view>
					<view class="qm-field"
						><text class="qm-label">结束时间 <text class="qm-required">*</text></text
						><button
							class="appointment-select"
							:disabled="saving"
							@tap="openTime('end')"
						>
							<text>{{ timeLabel(form.endDate + " " + form.end, form.date) }}</text
							><image src="/static/business/v53/select-chevron.svg" /></button
					></view>
				</view>
				<view class="appointment-duration"
					><text class="appointment-duration__badge">{{ duration }}</text
					><text>结束时间自动带出，可调整</text></view
				>
				<button
					class="appointment-end-date"
					:disabled="saving"
					aria-label="调整结束日期"
					@tap="openDate('end')"
					>结束日期：{{ form.endDate
					}}{{ form.endDate === form.date ? "（同日）" : "" }}<text>调整</text></button
				>
			</view>
			<view class="qm-panel appointment-panel"
				><text class="qm-label">备注（选填）</text
				><cl-textarea
					v-model="form.remark"
					placeholder="记录服务偏好或到店说明"
					:maxlength="500"
					:disabled="saving"
					auto-height
					count
			/></view>
		</template>
		<template #footer>
			<view v-if="created" class="appointment-created__actions">
				<qm-button v-if="calendarAvailable && !calendarAdded" :loading="addingCalendar" loading-text="正在添加…" @click="addCalendar">添加到手机日历</qm-button>
				<qm-button :variant="calendarAvailable && !calendarAdded ? 'secondary' : 'primary'" :disabled="addingCalendar" @click="router.back()">完成</qm-button>
			</view>
			<template v-else>
				<view v-if="error" class="qm-error" role="alert">{{ error }}</view>
				<qm-button :loading="saving" :disabled="loading || !!loadError" @click="save">{{ id ? "保存修改" : "保存预约" }}</qm-button>
			</template>
		</template>
		<qm-sheet v-model="projectVisible" title="选择服务项目" :busy="saving">
			<button
				v-for="p in projects"
				:key="p.id"
				class="appointment-project"
				:class="{ selected: form.projectId === p.id }"
				@tap="selectProject(p)"
			>
				<view class="appointment-project__dot" :style="itemColorStyle(p.color)" /><view
					><text>{{ p.name }}</text
					><text>{{ p.fromAppointment ? "原预约" : "默认" }} {{ p.durationMinutes }} 分钟</text></view
				><image v-if="form.projectId === p.id" src="/static/business/v53/check.svg" />
			</button>
		</qm-sheet>
		<qm-sheet v-model="dateVisible" :title="dateField === 'start' ? '选择预约日期' : '选择结束日期'" :busy="saving">
			<qm-date-calendar
				v-if="dateVisible"
				v-model="dateValue"
				:min-date="dateField === 'end' ? form.date : undefined"
			/>
			<template #footer><qm-button :disabled="saving" @click="confirmDate">确定</qm-button></template>
		</qm-sheet>
		<qm-sheet v-model="timeVisible" :title="timeField === 'start' ? '开始时间' : '结束时间'">
			<text class="qm-muted appointment-time-date">{{
				dateLabel(timeField === "start" ? form.date : form.endDate)
			}}</text>
			<picker-view
				class="appointment-wheel"
				:value="timeValue"
				indicator-class="appointment-wheel-indicator"
				@change="timeValue = $event.detail.value"
				><picker-view-column
					><view v-for="h in 24" :key="h" class="appointment-wheel__item">{{
						String(h - 1).padStart(2, "0")
					}}</view></picker-view-column
				><picker-view-column
					><view v-for="m in 60" :key="m" class="appointment-wheel__item">{{
						String(m - 1).padStart(2, "0")
					}}</view></picker-view-column
				></picker-view
			>
			<text class="appointment-time-help">{{
				timeField === "start"
					? "结束时间自动设为 " + previewEnd
					: "可单独调整，结束时间需晚于开始时间"
			}}</text>
			<template #footer><qm-button @click="confirmTime">完成</qm-button></template>
		</qm-sheet>
	</qm-page>
</template>
<script setup lang="ts">
import { computed, ref, reactive } from "vue";
import { onLoad, onUnload } from "@dcloudio/uni-app";
import { useCool } from "/@/cool";
import AppointmentService from "../../service/appointment/schedule";
import type { Appointment, AppointmentProject } from "../../service/appointment/schedule";
import {
	newAppointmentForm,
	selectAppointmentMember,
	clearAppointmentMember,
	appointmentFormError,
	appointmentProjectOptions,
	appointmentPayload,
	appointmentPhoneCalendarEvent,
	addMinutes,
	durationLabel,
	dateLabel,
	wallTime,
	requestKey,
	timeLabel,
	phoneCalendarFailure,
} from "./utils/appointment";
import { itemColorStyle } from "./utils/consume-item";
import QmPage from "./components/qm-page.vue";
import QmButton from "./components/qm-button.vue";
import QmSheet from "./components/qm-sheet.vue";
import QmDateCalendar from "./components/qm-date-calendar.vue";
const { router } = useCool(),
	service = new AppointmentService();
const form = reactive(newAppointmentForm()),
	id = ref(0),
	projects = ref<AppointmentProject[]>([]);
const loading = ref(true),
	saving = ref(false),
	error = ref(""),
	loadError = ref("");
const created = ref(false),
	addingCalendar = ref(false),
	calendarAdded = ref(false),
	calendarAvailable = ref(false),
	calendarError = ref("");
declare const wx: {
	addPhoneCalendar?: (options: ReturnType<typeof appointmentPhoneCalendarEvent> & {
		success: () => void;
		fail: (result: { errMsg?: string }) => void;
	}) => void;
};
const projectVisible = ref(false),
	dateVisible = ref(false),
	dateField = ref<"start" | "end">("start"),
	dateValue = ref(form.date),
	timeVisible = ref(false),
	timeField = ref<"start" | "end">("start"),
	timeValue = ref([13, 0]);
const requestId = requestKey();
const selectionEvent = "chime:appointment-member:" + requestId;
function receiveMember(member: Parameters<typeof selectAppointmentMember>[1]) {
	selectAppointmentMember(form, member);
	error.value = "";
}
uni.$on(selectionEvent, receiveMember);
onUnload(() => uni.$off(selectionEvent, receiveMember));
function chooseMember() {
	if (saving.value) return;
	router.push({
		path: "/pages/index/member-select",
		query: { purpose: "appointment", selectionToken: requestId },
	});
}
const project = computed(() => projects.value.find((p) => p.id === form.projectId));
const duration = computed(() =>
	durationLabel(`${form.date} ${form.start}`, `${form.endDate} ${form.end}`),
);
const pickedTime = computed(() => timeValue.value.map((n) => String(n).padStart(2, "0")).join(":"));
const previewEnd = computed(() => {
	const e = addMinutes(form.date, pickedTime.value, project.value?.durationMinutes);
	return timeLabel(e.date + " " + e.time, form.date);
});
function resetEnd() {
	const e = addMinutes(form.date, form.start, project.value?.durationMinutes);
	form.endDate = e.date;
	form.end = e.time;
}
function selectProject(value: AppointmentProject) {
	form.projectId = value.id;
	projectVisible.value = false;
	resetEnd();
}
function changeDate(value: string) {
	form.date = value;
	resetEnd();
}
function openDate(field: "start" | "end") {
	if (saving.value) return;
	dateField.value = field;
	dateValue.value = field === "start" ? form.date : form.endDate;
	dateVisible.value = true;
}
function confirmDate() {
	if (saving.value) return;
	if (dateField.value === "start") {
		if (dateValue.value !== form.date) changeDate(dateValue.value);
	} else {
		if (dateValue.value < form.date) return;
		form.endDate = dateValue.value;
	}
	dateVisible.value = false;
}
function openTime(field: "start" | "end") {
	timeField.value = field;
	timeValue.value = form[field].split(":").map(Number);
	timeVisible.value = true;
}
function confirmTime() {
	form[timeField.value] = pickedTime.value;
	if (timeField.value === "start") resetEnd();
	timeVisible.value = false;
}
async function load() {
	loading.value = true;
	loadError.value = "";
	try {
		const [list, row] = await Promise.all([
			service.projects(),
			id.value
				? (service.info({ id: id.value }) as Promise<Appointment>)
				: Promise.resolve(null),
		]);
		projects.value = appointmentProjectOptions(list, row);
		if (!projects.value.length) throw new Error("暂无可预约服务项目，请先维护服务项目");
		if (row) {
			if (row.status !== 1) throw new Error("该预约已取消，无法编辑");
			Object.assign(form, {
				customerName: row.customerName,
				memberId: row.memberId || null,
				memberPhone: row.memberPhone || "",
				projectId: Number(row.projectId),
				date: row.startTime.slice(0, 10),
				start: row.startTime.slice(11, 16),
				endDate: row.endTime.slice(0, 10),
				end: row.endTime.slice(11, 16),
				remark: row.remark || "",
			});
		}
	} catch (e: any) {
		loadError.value = e?.message || "请检查网络后重试";
	} finally {
		loading.value = false;
	}
}
async function save() {
	if (created.value || saving.value || loading.value || loadError.value) return;
	error.value = appointmentFormError(form, projects.value);
	if (error.value) return;
	saving.value = true;
	try {
		const payload = appointmentPayload(form);
		if (id.value) await service.update({ id: id.value, ...payload });
		else await service.add({ ...payload, requestId });
		uni.$emit("chime:appointments-changed", { date: form.date });
		if (id.value) {
			uni.showToast({ title: "预约已更新", icon: "success" });
			router.back();
		} else {
			created.value = true;
		}
	} catch (e: any) {
		error.value = e?.message || "保存失败，已保留填写内容，请重试";
	} finally {
		saving.value = false;
	}
}
function addCalendar() {
	if (!created.value || addingCalendar.value || calendarAdded.value || !calendarAvailable.value) return;
	if (typeof wx === "undefined" || typeof wx.addPhoneCalendar !== "function") {
		calendarError.value = "当前微信版本暂不支持添加到手机日历，请更新微信后重试。";
		return;
	}
	addingCalendar.value = true;
	calendarError.value = "";
	try {
		// wx.addPhoneCalendar must be called directly from this button's tap handler.
		wx.addPhoneCalendar!({
			...appointmentPhoneCalendarEvent(form, project.value?.name || "服务项目"),
			success: () => {
				calendarAdded.value = true;
				addingCalendar.value = false;
			},
			fail: (result) => {
				calendarError.value = phoneCalendarFailure(result);
				addingCalendar.value = false;
			},
		});
	} catch {
		calendarError.value = "手机日历添加失败，请重试。";
		addingCalendar.value = false;
	}
}
onLoad((q) => {
	id.value = Number(q?.id) || 0;
	// #ifdef MP-WEIXIN
	calendarAvailable.value = !id.value;
	// #endif
	const date = q?.date && Number.isFinite(wallTime(q.date)) ? q.date : form.date;
	const start = q?.start && /^([01]\d|2[0-3]):[0-5]\d$/.test(q.start) ? q.start : form.start;
	Object.assign(form, newAppointmentForm(date, start));
	load();
});
</script>
<style scoped lang="scss">
.appointment-created {
	padding: 54rpx 34rpx;
	border-radius: 34rpx;
	text-align: center;
}
.appointment-created__symbol {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 78rpx;
	height: 78rpx;
	margin: 0 auto 24rpx;
	border-radius: 50%;
	background: var(--qm-success-bg);
	color: var(--qm-success);
	font-size: 42rpx;
}
.appointment-created__title,
.appointment-created__summary,
.appointment-created__time,
.appointment-created__hint {
	display: block;
}
.appointment-created__title {
	color: var(--qm-deep);
	font-size: 36rpx;
	font-weight: 650;
}
.appointment-created__summary {
	margin-top: 22rpx;
	color: var(--qm-deep);
	font-size: 29rpx;
	overflow-wrap: anywhere;
}
.appointment-created__time {
	margin-top: 12rpx;
	color: var(--qm-muted);
	font-size: 25rpx;
}
.appointment-created__hint {
	margin-top: 34rpx;
	color: var(--qm-muted);
	font-size: 24rpx;
}
.appointment-created__error {
	margin-top: 24rpx;
	text-align: left;
}
.appointment-created__actions {
	display: flex;
	flex-direction: column;
	gap: 18rpx;
}
.appointment-customer-label {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16rpx;
	margin-bottom: 16rpx;
	.qm-label {
		margin-bottom: 0;
	}
}
.appointment-member-link {
	flex-shrink: 0;
	padding: 10rpx 0 !important;
	font-size: 25rpx;
	line-height: 1.5;
	color: var(--qm-brand);
}
.appointment-member {
	display: flex;
	align-items: center;
	gap: 16rpx;
	padding: 20rpx 24rpx;
	border-radius: 24rpx;
	background: var(--qm-paper);
	border: 1px solid var(--qm-line);
}
.appointment-member__copy {
	flex: 1;
	min-width: 0;
	text {
		display: block;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}
	text:first-child {
		font-size: 29rpx;
		color: var(--qm-deep);
	}
	text + text {
		font-size: 23rpx;
		color: var(--qm-muted);
		margin-top: 8rpx;
	}
}
.appointment-panel {
	padding: 30rpx;
	border-radius: var(--qm-radius);
	margin-bottom: 24rpx;
	.qm-field:last-child {
		margin-bottom: 0;
	}
}
.appointment-select {
	width: 100%;
	min-height: 88rpx;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12rpx;
	padding: 18rpx 24rpx;
	background: var(--qm-field-bg);
	border: 1px solid var(--qm-line);
	border-radius: var(--qm-control-radius);
	color: var(--qm-muted);
	text-align: left;
	font-size: 27rpx;
	image {
		width: 28rpx;
		height: 28rpx;
		flex-shrink: 0;
	}
	.placeholder {
		color: var(--qm-muted);
	}
}
.appointment-time-pair {
	display: flex;
	gap: 24rpx;
	> view {
		flex: 1;
		min-width: 0;
		margin: 0;
	}
}
.appointment-duration {
	margin-top: 24rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12rpx;
	font-size: 21rpx;
	color: var(--qm-muted);
}
.appointment-duration__badge {
	padding: 8rpx 18rpx;
	border-radius: 30rpx;
	background: var(--qm-lilac);
	color: var(--qm-brand);
}
.appointment-end-date {
	width: 100%;
	margin-top: 12rpx;
	min-height: 60rpx;
	display: flex;
	align-items: center;
	justify-content: flex-end;
	gap: 16rpx;
	font-size: 21rpx;
	color: var(--qm-muted);
	text {
		color: var(--qm-brand);
	}
}
.appointment-project {
	width: 100%;
	padding: 24rpx;
	display: flex;
	align-items: center;
	gap: 24rpx;
	text-align: left;
	margin: 12rpx 0;
	border-radius: 24rpx;
	border: 1px solid var(--qm-line);
	&.selected {
		background: var(--qm-lilac);
		border-color: var(--qm-brand);
	}
	> view + view {
		flex: 1;
		text {
			display: block;
			font-size: 29rpx;
		}
		text + text {
			font-size: 23rpx;
			color: var(--qm-muted);
			margin-top: 4rpx;
		}
	}
	image {
		width: 32rpx;
		height: 32rpx;
	}
}
.appointment-project__dot {
	width: 22rpx;
	height: 22rpx;
	flex-shrink: 0;
	border-radius: 50%;
	background: var(--item-accent);
	box-shadow: inset 0 0 0 1rpx var(--item-border);
}
.appointment-time-date {
	font-size: 24rpx;
}
.appointment-wheel {
	height: 340rpx;
	margin: 24rpx 60rpx;
}
.appointment-wheel__item {
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 38rpx;
	color: var(--qm-brand);
}
:deep(.appointment-wheel-indicator) {
	height: 84rpx;
	background: var(--qm-lilac);
	border-radius: 20rpx;
}
.appointment-time-help {
	font-size: 25rpx;
	color: var(--qm-deep);
	display: block;
	margin: 20rpx 0;
}
</style>
