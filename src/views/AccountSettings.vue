<template>
  <section class="account-page">
    <header class="account-heading"><router-link to="/profile">‹ 我的</router-link><h1>个人资料</h1></header>
    <form class="account-card" @submit.prevent="save">
      <fieldset :disabled="busy || uploading || passwordBusy">
      <div class="avatar-editor"><img :src="avatar" alt="当前头像预览" @error="fallbackAvatar" /><div><label class="avatar-select">{{ uploading ? '上传中…' : '更换头像' }}<input type="file" accept="image/jpeg,image/png,image/webp" aria-label="选择新头像" @change="chooseAvatar" /></label><button type="button" @click="avatar = defaultAvatar">恢复默认头像</button></div></div>
      <p class="settings-hint">支持5 MB以内的JPEG、PNG或WebP图片，选择后点击保存资料。</p>
      <label class="account-field">用户名<input v-model.trim="username" required minlength="2" maxlength="50" /></label>
      <label class="account-field">邮箱<input v-model.trim="email" type="email" required /></label>
      <label class="account-field">联系方式<input v-model.trim="contact" maxlength="100" placeholder="如 QQ 或微信，登录用户联系你时可见" /></label>
      <label class="account-field">个人介绍<textarea v-model.trim="bio" maxlength="255" /></label>
      </fieldset>
      <p v-if="error" class="account-error" role="alert">{{ error }}</p><p v-if="message" class="account-message" role="status">{{ message }}</p>
      <button class="account-submit" :disabled="busy || uploading || passwordBusy">{{ busy ? '正在保存…' : '保存资料' }}</button>
    </form>
    <form class="account-card" @submit.prevent="changePassword">
      <h2>修改密码</h2><p class="settings-hint">修改成功后需要重新登录，其他设备上的旧登录也会失效。</p>
      <fieldset :disabled="passwordBusy || busy || uploading">
        <label class="account-field">当前密码<input v-model="currentPassword" type="password" required maxlength="128" autocomplete="current-password" /></label>
        <label class="account-field">新密码<input v-model="newPassword" type="password" required minlength="6" maxlength="128" autocomplete="new-password" placeholder="6至128位" /></label>
        <label class="account-field">再次输入新密码<input v-model="confirmPassword" type="password" required minlength="6" maxlength="128" autocomplete="new-password" /></label>
      </fieldset>
      <p v-if="passwordError" class="account-error" role="alert">{{ passwordError }}</p>
      <button class="account-submit" :disabled="passwordBusy || busy || uploading">{{ passwordBusy ? '正在修改…' : '修改密码' }}</button>
    </form>
  </section>
</template>
<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { uploadImage } from '../api/product';
import { request, errorMessage } from '../api/request';
import { useUserStore } from '../stores/user';
import type { UserProfile } from '../types';
const session = useUserStore();
const router = useRouter();
const defaultAvatar = '/assets/avatars/avatar_cat.png';
const avatar = ref(session.user?.avatar || defaultAvatar);
const username = ref(session.user?.username || ''), email = ref(session.user?.email || '');
const contact = ref(session.user?.contact || ''), bio = ref(session.user?.bio || '');
const busy = ref(false), error = ref(''), message = ref('');
const uploading = ref(false);
const currentPassword = ref(''), newPassword = ref(''), confirmPassword = ref(''), passwordBusy = ref(false), passwordError = ref('');
function fallbackAvatar(_event: Event) { if (avatar.value !== defaultAvatar) avatar.value = defaultAvatar; }
async function chooseAvatar(event: Event) {
  const input = event.target as HTMLInputElement, file = input.files?.[0]; input.value = '';
  if (!file || busy.value || uploading.value) return;
  error.value = ''; message.value = '';
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || !file.size || file.size > 5 * 1024 * 1024) { error.value = '请选择5 MB以内的JPEG、PNG或WebP图片'; return; }
  uploading.value = true;
  try { avatar.value = await uploadImage(file); message.value = '头像已上传，请点击保存资料'; }
  catch (e) { error.value = errorMessage(e); } finally { uploading.value = false; }
}
async function save() {
  if (busy.value || uploading.value || passwordBusy.value) return;
  busy.value = true; error.value = ''; message.value = '';
  try { session.user = (await request<UserProfile>('/users/me', { method: 'PUT', body: JSON.stringify({ username: username.value, email: email.value, avatar: avatar.value, contact: contact.value, bio: bio.value }) })).data; message.value = '资料已保存'; }
  catch (e) { error.value = errorMessage(e); } finally { busy.value = false; }
}
async function changePassword() {
  if (passwordBusy.value || busy.value || uploading.value) return;
  passwordError.value = '';
  if (newPassword.value !== confirmPassword.value) { passwordError.value = '两次输入的新密码不一致'; return; }
  if (newPassword.value === currentPassword.value) { passwordError.value = '新密码不能与当前密码相同'; return; }
  if (!newPassword.value.trim()) { passwordError.value = '密码不能全为空格'; return; }
  passwordBusy.value = true;
  try {
    await request('/users/me/password', { method: 'POST', body: JSON.stringify({ current_password: currentPassword.value, new_password: newPassword.value, confirm_password: confirmPassword.value }) });
    currentPassword.value = ''; newPassword.value = ''; confirmPassword.value = '';
    session.logout(); await router.replace({ path: '/login', query: { reason: '密码已修改，请使用新密码重新登录' } });
  } catch (e) { passwordError.value = errorMessage(e); } finally { passwordBusy.value = false; }
}
</script>
<style scoped>
fieldset{border:0;padding:0;min-width:0}.avatar-editor{display:flex;gap:16px;align-items:center;flex-wrap:wrap}.avatar-editor img{width:76px;height:76px;border-radius:50%;object-fit:cover}.avatar-editor>div{display:flex;gap:8px;flex-wrap:wrap}.avatar-select,.avatar-editor button{position:relative;display:inline-flex;align-items:center;min-height:44px;padding:8px 12px;background:var(--color-primary-light);color:var(--color-primary-dark);border-radius:12px;overflow:hidden}.avatar-select input{position:absolute;inset:0;opacity:0;width:100%;cursor:pointer}.settings-hint{font-size: var(--font-size-md);line-height:1.7;color:var(--color-text-secondary);margin:12px 0}h2{font-size: var(--font-size-lg)}
</style>
