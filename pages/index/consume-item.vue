<template>
	<qm-page title="服务项目维护">
		<view class="item-toolbar">
			<view class="qm-search">
				<image class="item-search__icon" src="/static/business/v53/search.svg" mode="aspectFit" />
				<input
					v-model="keyword"
					class="item-search__input"
					placeholder="搜索项目名称"
					confirm-type="search"
					:maxlength="50"
					@confirm="reload"
				/>
				<button v-if="keyword" class="item-search__clear" aria-label="清空搜索" @tap="keyword = ''">
					×
				</button>
			</view>
			<button class="item-add" @tap="editor?.open()">＋ 新增</button>
		</view>
		<qm-tabs v-model="status" :options="states" label="项目状态筛选" />
		<text v-if="loaded" class="item-count">{{ keyword || status !== -1 ? "找到" : "已配置" }} {{ total }} 个项目</text>
		<view v-if="loading && !loaded"><view v-for="n in 3" :key="n" class="qm-skeleton" /></view>
		<view v-if="error" class="qm-error" role="alert">{{ error }}<button class="qm-inline" @tap="reload">重新加载</button></view>
		<view v-if="rows.length" class="qm-menu item-list">
			<button
				v-for="row in rows"
				:key="row.id"
				class="qm-row item-row"
				:style="itemColorStyle(row.color)"
				:aria-label="'编辑项目 ' + row.name + '，' + (row.status === 1 ? '启用' : '停用')"
				@tap="editor?.open(row)"
			>
				<view class="qm-menu-icon item-icon" aria-hidden="true">
					<image src="/static/workbench/service-item.svg" mode="aspectFit" />
				</view>
				<view class="qm-row__copy">
					<text>{{ row.name }}</text>
					<text>{{ row.durationMinutes }} 分钟</text>
				</view>
				<text class="qm-tag" :class="{ 'is-success': row.status === 1 }">{{ row.status === 1 ? "启用" : "停用" }}</text>
				<image class="qm-chevron" src="/static/my/row-chevron.svg" mode="aspectFit" aria-hidden="true" />
			</button>
		</view>
		<view v-if="loaded && !rows.length && !error" class="qm-empty"><text>{{ keyword || status !== -1 ? "没有匹配的项目" : "还没有服务项目" }}</text><text>{{ keyword || status !== -1 ? "试试其他名称或筛选条件" : "添加并启用服务项目后即可登记预约和消费" }}</text><qm-button v-if="!keyword && status === -1" @click="editor?.open()">新增服务项目</qm-button></view>
		<button v-if="rows.length && !finished" class="qm-inline" :disabled="loading" @tap="more">{{ loading ? "正在加载…" : "加载更多" }}</button>
		<qm-consume-item-sheet ref="editor" :can-delete="canDelete" @saved="reload" />
	</qm-page>
</template>
<script setup lang="ts">
import { ref, watch, onUnmounted } from "vue";
import { onShow, onReachBottom, onPullDownRefresh } from "@dcloudio/uni-app";
import BaseCommService from "../../service/base/comm";
import Service from "../../service/store/consume-item";
import type { ConsumeItem } from "./utils/consume-item";
import { itemColorStyle } from "./utils/consume-item";
import QmPage from "./components/qm-page.vue";
import QmButton from "./components/qm-button.vue";
import QmTabs from "./components/qm-tabs.vue";
import QmConsumeItemSheet from "./components/qm-consume-item-sheet.vue";
const service = new Service();
const accountService = new BaseCommService();
const editor = ref<InstanceType<typeof QmConsumeItemSheet>>();
const canDelete = ref(false);
const keyword = ref(""), status = ref(-1), page = ref(1), total = ref(0), rows = ref<ConsumeItem[]>([]), loading = ref(false), loaded = ref(false), error = ref(""), finished = ref(false);
const states = [{ label: "全部", value: -1 }, { label: "启用", value: 1 }, { label: "停用", value: 0 }];
let generation = 0, timer: ReturnType<typeof setTimeout> | undefined;
async function fetch(append = false) {
	const seq = ++generation;
	loading.value = true;
	error.value = "";
	try {
		const result = await service.page({ page: page.value, size: 15, name: keyword.value.trim() || undefined, status: status.value === -1 ? undefined : status.value });
		if (seq !== generation) return;
		const list = result.list || [];
		total.value = Number(result.pagination?.total ?? result.total ?? 0);
		rows.value = append ? [...rows.value, ...list] : list;
		finished.value = rows.value.length >= total.value || list.length < 15;
		loaded.value = true;
	} catch (e: any) {
		if (seq !== generation) return;
		error.value = e?.message || "项目列表加载失败，请重试";
		if (append) page.value--;
	} finally {
		if (seq === generation) loading.value = false;
	}
}
function reload() { clearTimeout(timer); page.value = 1; finished.value = false; return fetch(); }
function more() { if (loading.value || finished.value) return; page.value++; fetch(true); }
async function refreshPermission() {
	try {
		const { perms } = await accountService.permmenu();
		canDelete.value = perms.includes("store:consumeItem:delete");
	} catch {
		canDelete.value = false;
	}
}
watch(keyword, () => { clearTimeout(timer); timer = setTimeout(reload, 300); });
watch(status, reload);
onShow(() => { reload(); refreshPermission(); });
onReachBottom(more);
onPullDownRefresh(async () => { await Promise.all([reload(), refreshPermission()]); uni.stopPullDownRefresh(); });
onUnmounted(() => { clearTimeout(timer); generation++; });
</script>
<style scoped lang="scss">
.item-toolbar {
	display: flex;
	align-items: center;
	gap: 16rpx;
}
.item-toolbar .qm-search {
	flex: 1;
	min-width: 0;
	height: 88rpx;
	margin: 0;
	box-sizing: border-box;
}
.item-search__icon {
	width: 38rpx;
	height: 38rpx;
	flex-shrink: 0;
}
.item-search__input {
	width: 0;
	min-width: 0;
	flex: 1;
}
.item-search__clear,
.item-add {
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}
.item-search__clear {
	width: 56rpx;
	height: 72rpx;
}
.item-add {
	width: 146rpx;
	height: 88rpx;
	box-sizing: border-box;
	border-radius: var(--qm-control-radius) !important;
	background: var(--qm-brand) !important;
	color: var(--qm-on-brand) !important;
	font-size: 27rpx !important;
}
.item-count {
	display: block;
	margin: 20rpx 0;
	color: var(--qm-muted);
	font-size: 23rpx;
}
.item-list .item-row {
	gap: 14rpx;
}
.item-row .item-icon {
	background: var(--item-surface);

	image {
		width: 38rpx;
		height: 38rpx;
	}
}
</style>
