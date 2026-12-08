export const itemColors = [
	{ value: "purple", label: "雾紫", accent: "#ede6f6", surface: "#f7f3fb", border: "#d2c3e5" },
	{ value: "gold", label: "燕麦金", accent: "#f4ecdf", surface: "#fbf7ef", border: "#decbae" },
	{ value: "rose", label: "蔷薇粉", accent: "#f5e6eb", surface: "#fcf2f5", border: "#e4beca" },
	{ value: "green", label: "鼠尾草绿", accent: "#e8efe3", surface: "#f3f7ef", border: "#c7d7bf" },
	{ value: "teal", label: "薄荷青", accent: "#e2f0ec", surface: "#eff8f4", border: "#b7d6cd" },
	{ value: "blue", label: "雾蓝", accent: "#e4eef7", surface: "#f0f6fc", border: "#bfd5e8" },
	{ value: "slate", label: "珍珠灰", accent: "#e9edf2", surface: "#f4f6f8", border: "#c6d0dc" },
] as const;

export type ConsumeItemColor = (typeof itemColors)[number]["value"];

export interface ConsumeItem {
	id: number;
	name: string;
	code: string;
	color: ConsumeItemColor;
	durationMinutes: number;
	status: number;
	remark?: string;
}

export const newConsumeItem = () => ({
	name: "",
	color: "purple" as ConsumeItemColor,
	durationMinutes: "60",
	status: 1,
	remark: "",
});

export type ConsumeItemForm = ReturnType<typeof newConsumeItem>;

export function itemPalette(color?: string | null) {
	return itemColors.find((item) => item.value === color) || itemColors[0];
}

export function itemColorStyle(color?: string | null) {
	const palette = itemPalette(color);
	return {
		"--item-accent": palette.accent,
		"--item-surface": palette.surface,
		"--item-border": palette.border,
	};
}

export function itemErrors(form: ConsumeItemForm) {
	const errors: Partial<Record<keyof ConsumeItemForm, string>> = {};
	if (!form.name.trim()) errors.name = "请填写项目名称";
	else if (form.name.trim().length > 50) errors.name = "项目名称不能超过 50 字";
	else if (consumeTypes.includes(form.name.trim())) errors.name = "请填写实际提供的服务名称";
	else if (form.name.trim().endsWith("次卡")) errors.name = "服务项目名称不能以“次卡”结尾";
	if (!/^[1-9]\d{0,3}$/.test(form.durationMinutes.trim()) || Number(form.durationMinutes) > 1440)
		errors.durationMinutes = "时长需为 1–1440 分钟";
	if (!itemColors.some((item) => item.value === form.color)) errors.color = "请选择项目颜色";
	if (![0, 1].includes(form.status)) errors.status = "请选择启用或停用";
	if (form.remark.trim().length > 500) errors.remark = "备注不能超过 500 字";
	return errors;
}

export function consumeItemPayload(form: ConsumeItemForm) {
	return {
		name: form.name.trim(),
		color: form.color,
		durationMinutes: Number(form.durationMinutes),
		status: form.status,
		remark: form.remark.trim(),
	};
}

export const memberCardConsumeType = "会员次卡";
export const otherConsumeType = "其他消费";
const consumeTypes = [memberCardConsumeType, "抖音新客福利", "美团团购", otherConsumeType];

export function isEnabledServiceItem(item: ConsumeItem) {
	return item.status === 1 && !consumeTypes.includes(item.name);
}

export function serviceItemOptions(
	items: ConsumeItem[],
	previous?: { serviceItemId?: number; serviceItemName?: string },
) {
	const options = items.filter(isEnabledServiceItem)
		.map((item) => ({
			label: item.id === previous?.serviceItemId ? previous.serviceItemName || item.name : item.name,
			value: item.id,
		}));
	const id = previous?.serviceItemId;
	if (id && !options.some((item) => item.value === id)) {
		options.push({ label: previous?.serviceItemName || "历史服务项目", value: id });
	}
	return options;
}

export function recordConsumeType(record: { consumeType?: string; serviceItemName?: string }) {
	return record.serviceItemName && record.consumeType === record.serviceItemName
		? otherConsumeType
		: record.consumeType || "";
}
