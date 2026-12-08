<template>
	<qm-page :title="success ? '操作结果' : id ? '编辑散客消费' : '登记散客消费'" :busy="saving"
		><view v-if="loading" class="qm-skeleton" /><view v-else-if="loadError" class="qm-empty"
			><text>资料加载失败</text><text>{{ loadError }}</text
			><qm-button @click="load">重新加载</qm-button></view
		><template v-else-if="success"
			><view class="qm-success"
				><text class="qm-success__mark">✓</text
				><text class="qm-success__title">消费已记录</text
				><text class="qm-muted">本次服务信息已保存</text></view
			><view class="qm-panel"
				><view class="qm-kv"
					><text>顾客</text><text>{{ form.name }}</text></view
				><view class="qm-kv"
					><text>服务项目</text><text>{{ projectOptions.find((item) => item.value === form.serviceItemId)?.label || "未记录" }}</text></view
				><view class="qm-kv"
					><text>消费时间</text><text>{{ form.consumeTime }}</text></view
				><view class="qm-kv"
					><text>实收金额</text><text>{{ formatReceiptAmount(form.receiptAmount) }}</text></view
				></view
			></template
		><template v-else
			><view class="qm-panel"
				><text class="qm-heading">散客资料</text
				><view class="qm-field"
					><text class="qm-label">姓名<text class="qm-required">*</text></text
					><cl-input
						v-model="form.name"
						placeholder="请输入客户姓名"
						:maxlength="30" /></view
				><view class="qm-field"
					><text class="qm-label">手机号</text
					><cl-input v-model="form.phone" placeholder="选填" :maxlength="20" /></view
				><view class="qm-field"
					><text class="qm-label">客户备注</text
					><cl-textarea
						v-model="form.remark"
						placeholder="偏好或注意事项（选填）"
						:maxlength="500"
						auto-height /></view></view
			><view class="qm-panel"
				><text class="qm-heading">本次消费</text
				><view class="qm-field"
					><text class="qm-label">服务项目<text v-if="!legacyProject" class="qm-required">*</text></text
					><cl-select v-model="form.serviceItemId" :options="projectOptions" :default-first-option="false" placeholder="请选择服务项目" />
					<text v-if="legacyProject" class="qm-hint">此记录的服务项目可补填</text></view
				><view class="qm-field"
					><text class="qm-label">实收金额（元）<text v-if="!legacyAmount" class="qm-required">*</text></text
					><cl-input v-model="form.receiptAmount" type="digit" placeholder="请输入实际收款金额" :maxlength="13" />
					<text class="qm-hint">按消费日期计入实收统计，未收款可填0{{ legacyAmount ? "；历史未记录金额可留空" : "" }}</text></view
				><view class="qm-field"
					><text class="qm-label">消费时间<text class="qm-required">*</text></text
					><cl-select-date
						v-model="form.consumeTime"
						:mode="dateMode"
						format="YYYY-MM-DD HH:mm" /></view
				><view class="qm-field"
					><text class="qm-label">消费备注</text
					><cl-textarea
						v-model="form.consumeRemark"
						placeholder="服务内容或交接说明（选填）"
						:maxlength="500"
						count
						auto-height /></view></view
			><view v-if="error" class="qm-error" role="alert">{{ error }}</view></template
		><template #footer
			><view v-if="success" class="qm-pair"
				><qm-button variant="secondary" @click="router.switchTab('home')"
					>返回首页</qm-button
				><qm-button @click="records">查看消费记录</qm-button></view
			><qm-button v-else :loading="saving" :disabled="loading || !!loadError" @click="save">{{
				id ? "保存修改" : "保存消费记录"
			}}</qm-button></template
		></qm-page
	>
</template>
<script setup lang="ts">
import { computed, ref, reactive } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import dayjs from "dayjs";
import { useCool } from "/@/cool";
import Service from "../../service/member/consume-record";
import ItemService from "../../service/store/consume-item";
import { serviceItemOptions, type ConsumeItem } from "./utils/consume-item";
import QmPage from "./components/qm-page.vue";
import QmButton from "./components/qm-button.vue";
import { receiptAmountError, formatReceiptAmount } from "./utils/receipt-amount";
const { router } = useCool(),
	service = new Service(),
	itemService = new ItemService();
const id = ref(0),
	loading = ref(false),
	saving = ref(false),
	error = ref(""),
	loadError = ref(""),
	success = ref(false),
	legacyAmount = ref(false),
	original = ref<{ serviceItemId?: number; serviceItemName?: string }>();
const form = reactive({
	name: "",
	phone: "",
	remark: "",
	serviceItemId: undefined as number | undefined,
	consumeTime: dayjs().format("YYYY-MM-DD HH:mm"),
	consumeRemark: "",
	receiptAmount: "",
});
const dateMode = ["year", "month", "date", "hour", "minute"],
	items = ref<ConsumeItem[]>([]);
const projectOptions = computed(() => serviceItemOptions(items.value, original.value));
const legacyProject = computed(() => !!original.value && !original.value.serviceItemId);
function records() {
	router.push({ path: "/pages/index/consume-statistics", mode: "redirectTo" });
}
async function load() {
	loading.value = true;
	loadError.value = "";
	try {
		const [available, row] = await Promise.all([
			itemService.enabledItems(),
			id.value ? service.info({ id: id.value }) : Promise.resolve(null),
		]);
		items.value = available;
		if (row) {
			if (!(row as any)?.id || (row as any).customerType !== "guest") throw new Error("未找到散客消费记录");
			const data: any = row;
			legacyAmount.value = data.receiptAmount == null;
			original.value = {
				serviceItemId: Number(data.serviceItemId) || undefined,
				serviceItemName: data.serviceItemName,
			};
			Object.assign(form, {
				name: data.memberName || data.memberNickName || data.name || "",
				phone: data.memberPhone || data.phone || "",
				remark: data.memberRemark || data.customerRemark || "",
				serviceItemId: original.value.serviceItemId,
				consumeTime: dayjs(data.consumeTime).format("YYYY-MM-DD HH:mm"),
				consumeRemark: data.remark || "",
				receiptAmount: data.receiptAmount == null ? "" : String(data.receiptAmount),
			});
		}
	} catch (e: any) {
		loadError.value = e?.message || "加载失败";
	} finally {
		loading.value = false;
	}
}
async function save() {
	if (saving.value || success.value || loading.value || loadError.value) return;
	error.value = "";
	if (!form.name.trim()) error.value = "请填写客户姓名";
	else if ((!legacyProject.value || form.serviceItemId) && !projectOptions.value.some((item) => item.value === form.serviceItemId))
		error.value = "请选择服务项目";
	else if (!form.consumeTime || !dayjs(form.consumeTime).isValid())
		error.value = "请选择有效的消费时间";
	else error.value = receiptAmountError(form.receiptAmount, !legacyAmount.value);
	if (error.value) return;
	saving.value = true;
	try {
		const payload = {
			...form,
			serviceItemId: form.serviceItemId || 0,
			name: form.name.trim(),
			phone: form.phone.trim(),
			remark: form.remark.trim(),
			consumeRemark: form.consumeRemark.trim(),
			consumeTime: dayjs(form.consumeTime).format("YYYY-MM-DD HH:mm:ss"),
			receiptAmount: form.receiptAmount.trim() ? form.receiptAmount.trim() : undefined,
		};
		if (id.value) await service.updateGuestConsume({ id: id.value, ...payload });
		else await service.addGuestConsume(payload);
		uni.$emit("chime:consumes-changed");
		if (id.value) {
			uni.showToast({ title: "消费已保存", icon: "success" });
			router.back();
		} else success.value = true;
	} catch (e: any) {
		error.value = e?.message || "保存失败，请重试";
	} finally {
		saving.value = false;
	}
}
onLoad((q) => {
	id.value = Number(q?.id) || 0;
	load();
});
</script>
