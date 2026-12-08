// Keep blank legacy amounts distinct from a recorded zero.
export function receiptAmountError(value: string, required = true) {
	const amount = value.trim();
	if (!amount) return required ? "请填写实收金额，未收款可填0" : "";
	if (!/^\d{1,10}(\.\d{1,2})?$/.test(amount))
		return "实收金额须为0至9999999999.99元，最多两位小数";
	return "";
}

export function formatReceiptAmount(value: unknown, groupThousands = false) {
	if (value == null || value === "") return "未记录";
	if (typeof value !== "number" && typeof value !== "string") return "未记录";
	const amount = Number(value);
	if (!Number.isFinite(amount) || amount < 0) return "未记录";
	const formatted = groupThousands
		? amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
		: amount.toFixed(2);
	return "¥ " + formatted;
}
