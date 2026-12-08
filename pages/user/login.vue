<template>
	<qm-page title="门店登录" appearance="login" :busy="loading">
		<view class="login-layout">
			<view class="login-brand">
				<view class="login-brand__mark">
					<image src="/static/business/chime-mark.png" mode="aspectFit" aria-hidden="true" />
				</view>
				<view class="login-brand__name">
					<text>千绵美学</text>
					<text>CHIME · BEAUTY STUDIO</text>
				</view>
			</view>

			<view class="login-form">
				<view class="login-fields">
					<view>
						<text class="login-label">门店账号</text>
						<cl-input
							v-model.trim="form.username"
							placeholder="请输入门店账号"
							:placeholder-style="placeholderStyle"
							:maxlength="64"
							:disabled="loading"
							confirm-type="next"
						/>
					</view>
					<view>
						<text class="login-label">密码</text>
						<cl-input
							v-model="form.password"
							:password="passwordHidden"
							placeholder="请输入密码"
							:placeholder-style="placeholderStyle"
							:disabled="loading"
							:maxlength="64"
							confirm-type="next"
						>
							<template #append>
								<button
									class="login-password-toggle"
									:aria-label="passwordHidden ? '显示密码' : '隐藏密码'"
									:disabled="loading"
									@tap.stop="passwordHidden = !passwordHidden"
								>
									{{ passwordHidden ? "显示" : "隐藏" }}
								</button>
							</template>
						</cl-input>
					</view>
					<view>
						<text class="login-label">验证码</text>
						<view class="login-captcha">
							<cl-input
								v-model.trim="form.verifyCode"
								placeholder="请输入验证码"
								:placeholder-style="placeholderStyle"
								:disabled="loading"
								:maxlength="12"
								confirm-type="done"
								@confirm="login"
							/>
							<button
								class="login-captcha__refresh"
								aria-label="刷新验证码"
								:disabled="loading || captchaLoading"
								@tap="refreshCaptcha"
							>
								<image v-if="captchaImage" :src="captchaImage" mode="aspectFit" aria-hidden="true" />
								<text v-else>{{ captchaLoading ? "加载中…" : "点击刷新" }}</text>
							</button>
						</view>
						<text class="login-captcha__hint">点击图片刷新</text>
					</view>
				</view>
				<view v-if="error" class="qm-error login-error" role="alert">{{ error }}</view>
				<qm-button :loading="loading" @click="login">登录</qm-button>
			</view>

			<view class="login-docs">
				<button @tap="doc('userAgreement', '用户协议')">用户协议</button>
				<text aria-hidden="true">·</text>
				<button @tap="doc('privacyPolicy', '隐私政策')">隐私政策</button>
			</view>
		</view>
	</qm-page>
</template>
<script setup lang="ts">
import { ref, reactive } from "vue";
import { onReady } from "@dcloudio/uni-app";
import { useCool, useStore } from "/@/cool";
import QmPage from "../index/components/qm-page.vue";
import QmButton from "../index/components/qm-button.vue";
const { service, router, storage } = useCool();
const { user } = useStore();
const placeholderStyle = { color: "#777280" };
const loading = ref(false),
	captchaLoading = ref(false),
	passwordHidden = ref(true),
	captchaImage = ref(""),
	error = ref("");
const form = reactive({
	username: storage.get("username") || "",
	password: "",
	captchaId: "",
	verifyCode: "",
});
async function refreshCaptcha() {
	if (captchaLoading.value || loading.value) return;
	captchaLoading.value = true;
	try {
		const result: any = await service.base.open.captcha({ width: 150, height: 50 });
		form.captchaId = result?.captchaId || "";
		captchaImage.value = result?.data || result?.image || "";
		if (!form.captchaId || !captchaImage.value) throw new Error("验证码内容不完整，请重新刷新");
	} catch (e: any) {
		form.captchaId = "";
		captchaImage.value = "";
		error.value = e?.message || "验证码加载失败，请重试";
	} finally {
		captchaLoading.value = false;
	}
}
async function login() {
	if (loading.value) return;
	error.value = "";
	if (!form.username) error.value = "请填写门店账号";
	else if (!form.password) error.value = "请填写密码";
	else if (!form.verifyCode) error.value = "请填写验证码";
	else if (!form.captchaId) error.value = "请先刷新验证码";
	if (error.value) return;
	loading.value = true;
	let retryCaptcha = false;
	try {
		const token = await service.base.open.login({ ...form });
		user.setToken(token);
		await user.get();
		if (!user.token || !user.info) throw new Error("登录状态获取失败，请重试");
		storage.set("username", form.username);
		router.nextLogin("admin");
	} catch (e: any) {
		error.value = e?.message || "登录失败，请重试";
		form.verifyCode = "";
		retryCaptcha = true;
	} finally {
		loading.value = false;
		if (retryCaptcha) await refreshCaptcha();
	}
}
function doc(key: string, title: string) {
	router.push({ path: "/pages/user/doc", query: { key, title }, isGuard: false });
}
onReady(refreshCaptcha);
</script>
<style scoped lang="scss">
.login-layout {
	max-width: 440px;
	margin: 0 auto;
}

.login-brand {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 8px;
	margin-bottom: 24px;
	text-align: center;
}

.login-brand__mark {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 56px;
	height: 56px;
	border-radius: 16px;
	background: var(--qm-surface);

	image {
		display: block;
		width: 36px;
		height: 36px;
	}
}

.login-brand__name {
	display: flex;
	flex-direction: column;
	gap: 2px;
	color: var(--qm-ink);
	font-size: 24px;
	font-weight: 700;
	line-height: 32px;

	text + text {
		color: var(--qm-muted);
		font-size: 10px;
		font-weight: 500;
		line-height: 16px;
		letter-spacing: 1.5px;
	}
}

.login-form {
	--qm-line: #ebe6f1;
	--qm-control-height: 46px;
	--qm-control-radius: 12px;
	--qm-input-padding-x: 12px;
	--qm-input-font-size: 14px;
	--qm-button-font-size: 15px;
	--qm-button-font-weight: 700;
	--qm-on-brand: var(--qm-surface);
	padding: 18px 16px;
	border-radius: 16px;
	background: var(--qm-surface);
}

.login-fields {
	display: flex;
	flex-direction: column;
	gap: 16px;
	margin-bottom: 20px;
}

.login-label {
	display: block;
	margin-bottom: 6px;
	font-size: 13px;
	font-weight: 500;
	line-height: 20px;
}

.login-password-toggle {
	display: flex;
	align-items: center;
	justify-content: flex-end;
	min-width: 44px;
	min-height: 44px;
	color: var(--qm-brand);
	font-size: 13px;
	font-weight: 500;
	line-height: 20px;
}

.login-captcha {
	--login-captcha-width: 104px;
	display: grid;
	grid-template-columns: minmax(0, 1fr) var(--login-captcha-width);
	align-items: center;
	gap: 8px;
}

.login-captcha__refresh {
	display: flex;
	align-items: center;
	justify-content: center;
	min-width: 0;
	height: var(--qm-control-height);
	overflow: hidden;
	border-radius: var(--qm-control-radius);
	background: var(--qm-lilac);
	color: var(--qm-brand);
	font-size: 13px;
	font-weight: 500;

	image {
		display: block;
		width: 100%;
		height: 100%;
	}
}

.login-captcha__hint {
	display: block;
	margin-top: 6px;
	color: var(--qm-muted);
	text-align: right;
	font-size: 11px;
	line-height: 16px;
}

.login-form .login-error {
	margin: 0 0 12px;
}

.login-docs {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 12px;
	margin-top: 4px;
	color: var(--qm-muted);
	font-size: 12px;
	line-height: 20px;

	button {
		display: flex;
		align-items: center;
		min-height: 44px;
		color: var(--qm-brand);
		font-weight: 500;
	}
}

@media (max-width: 340px) {
	.login-brand {
		margin-bottom: 18px;
	}

	.login-captcha {
		--login-captcha-width: 94px;
	}
}
</style>
