import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

async function utilityModule(name, dependencies = {}) {
	const source = await readFile(new URL(`../pages/index/utils/${name}.ts`, import.meta.url), "utf8");
	let { outputText } = ts.transpileModule(source, {
		compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
	});
	for (const [dependency, url] of Object.entries(dependencies)) {
		outputText = outputText.replace(`"./${dependency}"`, JSON.stringify(url));
	}
	return `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`;
}

const receipt = await utilityModule("receipt-amount");
const settlement = await utilityModule("consume-settlement", { "receipt-amount": receipt });
const { settlementLabel, settlementValue, legacyConsumeType } = await import(settlement);
const { collectConsumeSummary } = await import(
	await utilityModule("consume-summary", { "consume-settlement": settlement })
);

test("record presentation preserves old channels, unknown amounts, zero and historical card usage", () => {
	const channel = { consumeType: "美团团购", receiptAmount: null };
	assert.equal(legacyConsumeType(channel), "美团团购");
	assert.equal(settlementLabel(channel), "按次付款");
	assert.equal(settlementValue(channel), "金额未记录");
	assert.equal(settlementValue({ consumeType: "其他消费", receiptAmount: 0 }), "¥ 0.00");
	assert.equal(settlementValue({ consumeType: "其他消费", receiptAmount: "86.50" }), "¥ 86.50");
	assert.equal(legacyConsumeType({ consumeType: "美睫", serviceItemName: "美睫" }), "");
	assert.equal(settlementLabel({ consumeType: "美睫次卡" }), "扣次卡");
	assert.equal(settlementValue({ consumeType: "美睫次卡", consumeTimes: null }), "次数未记录");
	assert.equal(settlementValue({ consumeType: "美睫次卡", consumeTimes: 2 }), "−2 次");
});
test("filtered consumption totals span all pages and only count valid card deductions", async () => {
	const records = Array.from({ length: 103 }, (_, index) =>
		index < 100
			? { consumeType: "美团团购", consumeTimes: 50 }
			: { cardAccountId: 11, consumeTimes: index - 99 },
	);
	const calls = [];
	const filters = {
		consumeStartTime: "2026-10-01 00:00:00",
		consumeEndTime: "2026-11-01 00:00:00",
		memberKeyword: "李",
		settlementMode: "card",
	};
	const totals = await collectConsumeSummary(async (params) => {
		calls.push(params);
		return {
			list: records.slice((params.page - 1) * params.size, params.page * params.size),
			total: records.length,
		};
	}, filters);
	assert.deepEqual(totals, { count: 103, times: 6 });
	assert.deepEqual(
		calls.map(({ page, size, ...params }) => ({ page, size, params })),
		[1, 2].map((page) => ({ page, size: 100, params: filters })),
	);
});

test("summary handles empty data and excludes malformed counts", async () => {
	assert.deepEqual(await collectConsumeSummary(async () => ({ list: [] }), {}), {
		count: 0,
		times: 0,
	});
	const list = [0, -1, 1.5, "", undefined, "2", 3].map((consumeTimes) => ({
		consumeType: "美睫次卡",
		consumeTimes,
	}));
	assert.deepEqual(
		await collectConsumeSummary(async () => ({ list, pagination: { total: list.length } }), {}),
		{ count: 7, times: 5 },
	);
	await assert.rejects(
		collectConsumeSummary(async () => ({ total: 0 }), {}),
		/消费统计暂不可用/,
	);
});
