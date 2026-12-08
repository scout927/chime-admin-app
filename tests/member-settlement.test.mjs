import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";
import { compileScript, parse } from "vue/compiler-sfc";

const require = createRequire(import.meta.url);
const page = new URL("../pages/index/member-action.vue", import.meta.url);
const script = compileScript(parse(readFileSync(page, "utf8")).descriptor, { id: "member-settlement" }).content;
function run(source, imports) {
	const js = ts.transpileModule(source, {
		compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2022 },
	}).outputText;
	const exports = {};
	new Function("require", "exports", "uni", js)(imports, exports, { $emit() {} });
	return exports;
}

const card = { id: 3, status: 1, remainTimes: 2 };
const lash = { id: 1, name: "美睫", code: "lash", status: 1, allowConsume: false };
const nail = { ...lash, id: 2, name: "美甲", code: "nail" };
async function setup({ cards = [], row, cardId, items = [lash, nail] } = {}) {
	const saved = [];
	let init;
	const mocks = {
		"@dcloudio/uni-app": { onLoad(fn) { init = fn; } },
		"/@/cool": { useCool() { return { router: {} }; } },
		"../../service/member/info": class { async info() { return { id: 8 }; } },
		"../../service/member/card-account": class { async list() { return cards; } },
		"../../service/member/consume-record": class {
			async info() { return row; }
			async add(data) { saved.push(data); }
			async update(data) { saved.push(data); }
		},
		"../../service/member/consume-notice-sms": class { async summary() { return { ready: true }; } },
		"../../service/store/consume-item": class { async enabledItems() { return items; } },
	};
	function imports(name, parent = page) {
		if (name in mocks) return mocks[name];
		if (name.endsWith(".vue")) return {};
		if (name.startsWith(".")) {
			const file = new URL(name + ".ts", parent);
			return run(readFileSync(file, "utf8"), (child) => imports(child, file));
		}
		return require(name);
	}
	const component = run(script, imports).default;
	const state = component.setup({}, { expose() {} });
	init({ memberId: 8, recordId: row?.id, cardId });
	await new Promise((resolve) => setImmediate(resolve));
	assert.equal(state.loadError.value, "");
	return { state, saved };
}

test("lash defaults to card even without a usable card, and accepts explicit pay-per-visit", async () => {
	const { state, saved } = await setup({ cards: [{ ...card, remainTimes: 0, status: 2 }] });
	state.selectProject(1);
	assert.equal(state.isCard.value, true);
	assert.equal(state.validate(), false);
	state.form.settlement = "direct";
	assert.equal(state.validate(), false);
	state.form.receiptAmount = "128.50";
	await state.save();
	assert.equal(saved.length, 1);
	assert.equal(saved[0].memberId, 8);
	assert.equal(saved[0].receiptAmount, "128.50");
	assert.equal(saved[0].settlementMode, "direct");
	assert.equal(saved[0].cardAccountId, null);
	assert.equal(saved[0].consumeTimes, null);
	assert.equal(saved[0].sendSmsNotice, false);
});

test("card shortcut preselects lash and chosen card, and saves no direct receipt", async () => {
	const { state, saved } = await setup({ cards: [card, { ...card, id: 4 }], cardId: 4 });
	assert.equal(state.form.serviceItemId, 1);
	assert.equal(state.form.cardAccountId, 4);
	assert.equal(state.isCard.value, true);
	state.review();
	assert.equal(state.reviewVisible.value, true);
	assert.equal(saved.length, 0);
	await state.save();
	assert.equal(saved[0].settlementMode, "card");
	assert.equal(saved[0].consumeType, "会员次卡");
	assert.equal(saved[0].receiptAmount, null);
	assert.equal(saved[0].consumeTimes, 1);
});

test("other projects use direct payment, switching back to lash restores the card default", async () => {
	const { state, saved } = await setup({ cards: [card] });
	state.selectProject(1);
	state.form.settlement = "direct";
	state.selectProject(2);
	assert.equal(state.allowCard.value, false);
	state.selectProject(1);
	assert.equal(state.isCard.value, true);
	state.selectProject(2);
	state.form.receiptAmount = "0";
	await state.save();
	assert.equal(saved[0].consumeType, "其他消费");
	assert.equal(saved[0].serviceItemId, 2);
	assert.equal(saved[0].cardAccountId, null);
	assert.equal(saved[0].receiptAmount, "0");
});

test("edits retain historical settlement, project and unknown amount", async () => {
	const row = { id: 20, memberId: 8, consumeTime: "2026-12-01 10:00:00", consumeType: "美团团购" };
	const { state, saved } = await setup({ row });
	assert.equal(state.isCard.value, false);
	await state.save();
	assert.equal(saved[0].consumeType, row.consumeType);
	assert.equal(saved[0].receiptAmount, undefined);
	assert.equal(saved[0].serviceItemId, 0);

	const oldCard = await setup({ cards: [card], row: { ...row, consumeType: "旧次卡", cardAccountId: 3, consumeTimes: 1, serviceItemId: 2 } });
	assert.equal(oldCard.state.isCard.value, true);
	assert.equal(oldCard.state.validate(), true);
	oldCard.state.form.settlement = "direct";
	assert.equal(oldCard.state.validate(), false);
});

test("historical non-lash and unspecified projects retain their original deduction on expired cards", async () => {
	for (const serviceItemId of [undefined, 2]) {
		const row = { id: 21, memberId: 8, consumeTime: "2026-05-10 14:00:00", consumeType: "会员次卡",
			cardAccountId: 3, consumeTimes: 2, serviceItemId };
		const { state, saved } = await setup({ cards: [{ ...card, status: 3 }, { ...card, id: 4 }], row });
		assert.equal(state.historicalCardProject.value, true);
		state.form.cardAccountId = 4;
		assert.equal(state.validate(), false);
		state.form.cardAccountId = 3;
		state.form.consumeTimes = "3";
		assert.equal(state.validate(), false);
		state.form.consumeTimes = "2";
		state.form.remark = "更新服务备注";
		state.review();
		await new Promise((resolve) => setImmediate(resolve));
		assert.equal(state.reviewVisible.value, false);
		assert.equal(saved[0].cardAccountId, 3);
		assert.equal(saved[0].consumeTimes, 2);
		assert.equal(saved[0].remark, "更新服务备注");
	}

	const row = { id: 22, memberId: 8, serviceItemId: 2, consumeType: "会员次卡",
		consumeTime: "2026-05-10 14:00:00", cardAccountId: 3, consumeTimes: 2 };
	const { state } = await setup({ cards: [{ ...card, status: 3 }, { ...card, id: 4 }], row });
	state.selectProject(1);
	assert.equal(state.historicalCardProject.value, false);
	state.form.cardAccountId = 4;
	state.form.consumeTimes = "1";
	assert.equal(state.validate(), true);
	state.selectProject(2);
	assert.equal(state.form.cardAccountId, 3);
	assert.equal(state.form.consumeTimes, "2");
	state.form.settlement = "direct";
	state.form.receiptAmount = "39.90";
	assert.equal(state.validate(), true);
});
