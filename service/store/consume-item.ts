import { BaseService } from "/@/cool";
import { isEnabledServiceItem, type ConsumeItem } from "../../pages/index/utils/consume-item";

export interface ConsumeItemPage {
	list: ConsumeItem[];
	pagination?: { total?: number; page?: number; size?: number };
	total?: number;
}

export default class StoreConsumeItemService extends BaseService {
	constructor() {
		super("admin/store/consumeItem");
	}

	page(data: Record<string, unknown>) {
		return this.request({ url: "/page", method: "POST", data }) as unknown as Promise<ConsumeItemPage>;
	}

	list(data: Record<string, unknown> = {}) {
		return super.list(data) as Promise<ConsumeItem[]>;
	}

	async enabledItems() {
		const items = await this.list({ status: 1 });
		return items.filter(isEnabledServiceItem).map((item) => ({ ...item, id: Number(item.id) }));
	}

	updateStatus(id: number, status: number) {
		return this.request({ url: "/updateStatus", method: "POST", data: { id, status } });
	}
}
