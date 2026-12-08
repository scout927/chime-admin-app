import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";
import { computed, ref, reactive } from "vue";
import dayjs from "dayjs";

const source = await readFile(new URL("../pages/index/utils/receipt-amount.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
	compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { receiptAmountError, formatReceiptAmount } = await import(
	`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);
const itemSource = await readFile(new URL("../pages/index/utils/consume-item.ts", import.meta.url), "utf8");
const itemScript = ts.transpileModule(itemSource, {
	compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { serviceItemOptions, newConsumeItem, consumeItemPayload, itemErrors } = await import(
	`data:text/javascript;base64,${Buffer.from(itemScript).toString("base64")}`
);

test("receipts accept zero and cents, reject malformed, negative and oversized amounts", () => {
	for (const value of ["0", "0.00", "128.50", " 20.1 ", "9999999999.99"])
		assert.equal(receiptAmountError(value), "");
	for (const value of ["", " ", "-1", "1.001", "NaN", "Infinity", "1e2", "12x", "10000000000"])
		assert.notEqual(receiptAmountError(value), "");
});

test("editing a legacy unknown amount does not force it to zero", () => {
	assert.equal(receiptAmountError("", false), "");
	assert.equal(formatReceiptAmount(null), "未记录");
	assert.equal(formatReceiptAmount(undefined), "未记录");
	assert.equal(formatReceiptAmount(""), "未记录");
	assert.equal(formatReceiptAmount("0"), "¥ 0.00");
	assert.equal(formatReceiptAmount("123.45"), "¥ 123.45");
	assert.equal(formatReceiptAmount(120), "¥ 120.00");
});

const formSource = (await readFile(new URL("../pages/index/consume-form.vue", import.meta.url), "utf8"))
	.match(/<script setup lang="ts">([\s\S]*?)<\/script>/)[1]
	.replace(/^import[\s\S]*?from\s+"[^"]+";/gm, "");
const formScript = ts.transpileModule(formSource, {
	compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None },
}).outputText;
function setupForm(record = null) {
	const saved = [], events = [];
	const component = new Function("computed", "ref", "reactive", "onLoad", "dayjs", "useCool",
		"Service", "ItemService", "serviceItemOptions", "receiptAmountError", "uni",
		formScript + "\nreturn {form, id, load, save, error, success, projectOptions};")(
		computed, ref, reactive, () => {}, dayjs, () => ({ router: { back() {}, push() {}, switchTab() {} } }),
		class {
			async info() { return record; }
			async addGuestConsume(payload) { saved.push(payload); }
			async updateGuestConsume(payload) { saved.push(payload); }
		}, class {
			async enabledItems() {
				return [
					{ id: 12, name: "美睫", status: 1, allowConsume: false },
					{ id: 13, name: "美团团购", status: 1, allowConsume: false },
				];
			}
		}, serviceItemOptions, receiptAmountError,
		{ $emit: (...args) => events.push(args), showToast() {} },
	);
	return { component, saved, events };
}

test("new guest receipt requires an amount and submits exact cents once", async () => {
	const { component: c, saved, events } = setupForm();
	await c.load();
	c.form.name = "测试散客";
	await c.save();
	assert.equal(c.error.value, "请选择服务项目");
	assert.deepEqual(c.projectOptions.value, [{ label: "美睫", value: 12 }]);
	c.form.serviceItemId = 12;
	await c.save();
	assert.match(c.error.value, /请填写实收金额/);
	assert.equal(saved.length, 0);
	c.form.receiptAmount = "128.50";
	await c.save();
	assert.equal(saved[0].receiptAmount, "128.50");
	assert.equal("consumeType" in saved[0], false);
	assert.equal(saved[0].serviceItemId, 12);
	assert.equal(c.success.value, true);
	await c.save();
	assert.equal(saved.length, 1);
	assert.deepEqual(events, [["chime:consumes-changed"]]);
});

test("editing receipts loads and updates zero without confusing it with unknown history", async () => {
	for (const amount of [null, 0, 128.50]) {
		const { component: c, saved } = setupForm({ id: 52, customerType: "guest", memberName: "散客", consumeType: "美团团购", consumeTime: "2026-11-17 10:00:00", receiptAmount: amount });
		c.id.value = 52;
		await c.load();
		assert.equal(c.form.receiptAmount, amount == null ? "" : String(amount));
		await c.save();
		assert.equal(saved[0].receiptAmount, amount == null ? undefined : String(amount));
		assert.equal(saved[0].serviceItemId, 0);
		assert.equal("consumeType" in saved[0], false);
		c.form.receiptAmount = "0.00";
		await c.save();
		assert.equal(saved[1].receiptAmount, "0.00");
	}
});

test("service projects need no code or usage flags and reject names reserved for cards", () => {
	const form = { ...newConsumeItem(), name: "洗眉", color: "green" };
	assert.deepEqual(itemErrors(form), {});
	assert.deepEqual(itemErrors({ ...form, status: 0 }), {});
	assert.equal("allowConsume" in form, false);
	assert.equal("allowAppointment" in form, false);
	const payload = consumeItemPayload({ ...form, code: "removal", allowConsume: true, allowAppointment: false });
	assert.equal("code" in payload, false);
	assert.equal("allowConsume" in payload, false);
	assert.equal("allowAppointment" in payload, false);
	assert.ok(itemErrors({ ...form, name: "美睫五次卡" }).name);
});
