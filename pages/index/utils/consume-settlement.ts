import { formatReceiptAmount } from "./receipt-amount";

interface ConsumeRecord {
	cardAccountId?: number | string | null;
	consumeType?: string | null;
	consumeTimes?: number | string | null;
	serviceItemName?: string | null;
	receiptAmount?: number | string | null;
}

export const settlementFilters = [
	{ label: "全部", value: "" },
	{ label: "按次付款", value: "direct" },
	{ label: "扣次卡", value: "card" },
];

export function isCardRecord(record: ConsumeRecord) {
	return Boolean(record.cardAccountId || record.consumeType?.endsWith("次卡"));
}

export function settlementLabel(record: ConsumeRecord) {
	return isCardRecord(record) ? "扣次卡" : "按次付款";
}

export function settlementValue(record: ConsumeRecord) {
	if (isCardRecord(record)) {
		const times = Number(record.consumeTimes);
		return Number.isSafeInteger(times) && times > 0 ? "−" + times + " 次" : "次数未记录";
	}
	return record.receiptAmount == null || record.receiptAmount === ""
		? "金额未记录" : formatReceiptAmount(record.receiptAmount);
}

export function legacyConsumeType(record: ConsumeRecord) {
	const type = record.consumeType;
	return type && type !== "会员次卡" && type !== "其他消费" && type !== record.serviceItemName ? type : "";
}
