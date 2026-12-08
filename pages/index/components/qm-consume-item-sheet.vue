<template>
	<qm-sheet v-model="visible" :title="editingId ? '编辑服务项目' : '新增服务项目'" :busy="saving || deleting" :focus-target="focusTarget" form>
		<view class="item-form">
			<view id="item-name" class="qm-field"><text class="qm-label">项目名称<text class="qm-required">*</text></text><cl-input v-model="form.name" placeholder="例如：美睫" :maxlength="50" :adjust-position="false" @focus="focusTarget = 'item-name'" /><text v-if="errors.name" class="item-error">{{ errors.name }}</text></view>
			<view class="item-form__pair"><view id="item-durationMinutes" class="qm-field"><text class="qm-label">服务时长（分钟）<text class="qm-required">*</text></text><cl-input v-model="form.durationMinutes" type="number" placeholder="分钟" :maxlength="4" :adjust-position="false" @focus="focusTarget = 'item-durationMinutes'" /><text v-if="errors.durationMinutes" class="item-error">{{ errors.durationMinutes }}</text></view><view class="qm-field"><text class="qm-label">状态</text><qm-tabs v-model="form.status" :options="states" label="项目状态" /></view></view>
			<view class="qm-field">
				<view class="item-label">
					<text class="qm-label">项目颜色</text>
					<text>{{ itemPalette(form.color).label }}</text>
				</view>
				<view class="item-swatches" role="radiogroup" aria-label="项目颜色">
					<button
						v-for="color in itemColors"
						:key="color.value"
						role="radio"
						:aria-label="color.label"
						:aria-checked="form.color === color.value"
						:class="{ selected: form.color === color.value }"
						:style="itemColorStyle(color.value)"
						@tap="form.color = color.value"
					>
							<view aria-hidden="true">
							<text v-if="form.color === color.value">✓</text>
						</view>
					</button>
				</view>
			</view>
			<view id="item-remark" class="qm-field"><text class="qm-label">备注</text><cl-textarea v-model="form.remark" placeholder="记录服务说明（选填）" :maxlength="500" count fixed :adjust-position="false" @focus="focusTarget = 'item-remark'" /></view>
		</view>
		<template #footer>
			<view v-if="error" class="qm-error" role="alert">{{ error }}</view>
			<view class="item-form__actions">
				<view v-if="editingId && canDelete" class="item-form__action">
					<qm-button variant="danger" :loading="deleting" :disabled="saving" @click="confirmDelete">删除项目</qm-button>
				</view>
				<view class="item-form__action">
					<qm-button :loading="saving" :disabled="deleting" @click="save">{{ editingId ? "保存修改" : "保存服务项目" }}</qm-button>
				</view>
			</view>
		</template>
	</qm-sheet>
</template>
<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import Service from "../../../service/store/consume-item";
import { itemColors, itemColorStyle, itemPalette, newConsumeItem, itemErrors, consumeItemPayload, type ConsumeItem } from "../utils/consume-item";
import QmSheet from "./qm-sheet.vue";
import QmButton from "./qm-button.vue";
import QmTabs from "./qm-tabs.vue";
const props = defineProps<{ canDelete: boolean }>();
const emit = defineEmits<{ (e: "saved"): void }>();
const service = new Service(), visible = ref(false), editingId = ref(0), saving = ref(false), attempted = ref(false), error = ref(""), focusTarget = ref("");
const deleting = ref(false);
const savedName = ref("");
const form = reactive(newConsumeItem());
const errors = computed(() => (attempted.value ? itemErrors(form) : {}));
const states = [{ label: "启用", value: 1 }, { label: "停用", value: 0 }];
function open(row?: ConsumeItem) {
	if (saving.value || deleting.value) return;
	editingId.value = row?.id || 0;
	savedName.value = row?.name || "";
	Object.assign(form, row ? { name: row.name, color: row.color, durationMinutes: String(row.durationMinutes), status: row.status, remark: row.remark || "" } : newConsumeItem());
	attempted.value = false; error.value = ""; focusTarget.value = ""; visible.value = true;
}
async function save() {
	if (saving.value || deleting.value) return;
	attempted.value = true; error.value = "";
	const invalid = Object.keys(errors.value)[0];
	if (invalid) { focusTarget.value = "item-" + invalid; return; }
	uni.hideKeyboard(); saving.value = true;
	try {
		const payload = consumeItemPayload(form);
		if (editingId.value) await service.update({ ...payload, id: editingId.value }); else await service.add(payload);
		finish(editingId.value ? "修改已保存" : "项目已新增");
	} catch (e: any) { error.value = e?.message || "保存失败，请重试"; } finally { saving.value = false; }
}
function finish(title: string) {
	visible.value = false;
	uni.showToast({ title, icon: "success" });
	uni.$emit("chime:consume-items-changed");
	emit("saved");
}
async function confirmDelete() {
	const id = editingId.value;
	if (!id || !props.canDelete || saving.value || deleting.value) return;
	error.value = "";
	deleting.value = true;
	uni.hideKeyboard();
	try {
		const { confirm } = await uni.showModal({
			title: "删除服务项目？",
			content: `确认删除「${savedName.value}」？删除后将从项目列表移除。已有消费或预约记录的项目只能停用。`,
			confirmColor: "#9e4653",
			confirmText: "删除",
		});
		if (!confirm) return;
		await service.delete({ id });
		finish("项目已删除");
	} catch (e: any) {
		error.value = e?.message || "删除失败，请重试";
	} finally {
		deleting.value = false;
	}
}
defineExpose({ open });
</script>
<style scoped lang="scss">
.item-form { padding: 28rpx; margin-bottom: 12rpx; border-radius: 32rpx; background: var(--qm-surface); }
.item-form__pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22rpx; }
.item-form__actions { display: flex; gap: 18rpx; }
.item-form__action { flex: 1; min-width: 0; }
.item-label { display: flex; align-items: baseline; justify-content: space-between; gap: 12rpx; > text:last-child { color: var(--qm-muted); font-size: 23rpx; } }
.item-error { display: block; margin-top: 8rpx; color: var(--qm-danger); font-size: 22rpx; }
.item-swatches {
	display: grid;
	grid-template-columns: repeat(7, minmax(0, 1fr));
	gap: 10rpx;
	margin-top: 12rpx;
	button {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 72rpx;
		border: 2rpx solid transparent;
		border-radius: 18rpx;
		background: var(--item-surface);
		&.selected {
			border-color: var(--qm-brand);
		}
	}
	button view {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 34rpx;
		height: 34rpx;
		border-radius: 50%;
		background: var(--item-accent);
		box-shadow: inset 0 0 0 1px var(--item-border);
		color: var(--qm-ink);
		font-size: 20rpx;
	}
}
</style>
