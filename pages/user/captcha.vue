<template>
	<qm-page :title="t('输入验证码')" :busy="saving">
		<view class="qm-form-section captcha-form">
			<text class="captcha-recipient">{{ t("已发送至") }} +86 {{ form.phone }}</text>
			<cl-captcha
				focus
				v-model="form.smsCode"
				:len="len"
				:gutter="10"
				:height="100"
				background-color="#efe6fc"
				@done="next"
			/>
			<view class="captcha-send">
				<sms-btn size="small" :border="false" :phone="form.phone" :ref="setRefs('smsBtn')" />
			</view>
		</view>
		<template #footer>
			<qm-button :disabled="form.smsCode.length !== len" :loading="saving" @click="next">
				{{ t("确定") }}
			</qm-button>
		</template>
	</qm-page>
</template>

<script lang="ts" setup>
import { onReady } from "@dcloudio/uni-app";
import { reactive, ref } from "vue";
import { useCool, useStore } from "/@/cool";
import { useUi } from "/$/cool-ui";
import SmsBtn from "/@/components/sms-btn.vue";
import QmPage from "../index/components/qm-page.vue";
import QmButton from "../index/components/qm-button.vue";
import { useI18n } from "vue-i18n";

const { service, router, refs, setRefs } = useCool();
const { user } = useStore();
const ui = useUi();
const { t } = useI18n();

// 验证码长度
const len = 4;

// 保存状态

const saving = ref(false);

// 表单
const form = reactive({
	smsCode: "",
	phone: "",
});

// 下一步
function next() {
	saving.value = true;

	service.user.login
		.phone(form)
		.then(async (res) => {
			// 设置token
			user.setToken(res);

			// 设置用户信息
			await user.get();

			// 登录跳转
			router.nextLogin();
		})
		.catch((err) => {
			ui.showTips(err.message || t("登录失效，请重试~"));
			saving.value = false;
			form.smsCode = "";
		});
}

onReady(() => {
	form.phone = router.query.phone || "";
	refs.smsBtn.startCountdown();
});
</script>

<style lang="scss" scoped>
.captcha-recipient {
	display: block;
	margin-bottom: 28rpx;
	color: var(--qm-muted);
	overflow-wrap: anywhere;
}
.captcha-send {
	display: flex;
	justify-content: center;
	margin-top: 24rpx;
}
</style>
