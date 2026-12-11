<template>
  <div class="moderation-page">
    <header><RouterLink :to="detailId ? listLocation : '/profile'">{{ detailId ? '返回举报列表' : '返回我的' }}</RouterLink><h1>{{ detailId ? '举报审核详情' : '举报审核' }}</h1><button :disabled="sending" @click="load">刷新记录</button></header>
    <p class="hint">仅平台管理员可处理。审核结果和内容操作会保留记录。</p>
    <p v-if="success" class="success" role="status">{{ success }}</p>
    <RequestState v-if="loading || error" :loading="loading" :error="error" @retry="load" />
    <template v-else-if="detail">
      <article class="moderation-card">
        <div class="heading"><strong>#{{ detail.id }}，{{ detail.target_type === 'PRODUCT' ? '物品举报' : '攻略举报' }}</strong><span class="status">{{ reportStatusLabels[detail.status] }}</span></div>
        <h2>{{ detail.target_title }}</h2><p>举报人：{{ detail.reporter_name }}，{{ forumDate(detail.created_at) }}</p>
        <p>原因：{{ reasonLabels[detail.reason] }}</p><p class="preserve">{{ detail.description || '未填写补充说明' }}</p>
        <template v-if="detail.processing_note"><h3>处理结果</h3><p class="preserve">{{ detail.processing_note }}</p><p>处理人：{{ detail.reviewer_name }}，{{ forumDate(detail.reviewed_at || '') }}</p></template>
      </article>
      <article class="moderation-card">
        <h2>原内容核对</h2><p>{{ !detail.target_exists ? '原内容已删除，历史举报仍保留。' : detail.target_hidden ? '原内容已下架，当前不对外展示。' : '原内容当前正常展示。' }}</p>
        <template v-if="detail.current_content"><h3>{{ detail.current_content.title }}</h3><img v-for="(image, index) in (detail.current_content.image_urls || (detail.current_content.image_url ? [detail.current_content.image_url] : []))" :key="image" :src="image" :alt="`举报对象图片${index + 1}`" /><p class="preserve">{{ detail.current_content.text || '未填写正文说明' }}</p></template>
      </article>
      <form v-if="detail.status === 'PENDING' && !conflictOfInterest" class="moderation-card" novalidate @submit.prevent="submitReview">
        <h2>填写审核决定</h2>
        <fieldset :disabled="sending"><legend>审核结论（必选）</legend><div class="options"><label><input v-model="decision" type="radio" value="UPHELD" name="decision" />举报成立</label><label><input v-model="decision" type="radio" value="DISMISSED" name="decision" />驳回举报</label></div></fieldset>
        <label v-if="decision === 'UPHELD' && detail.target_exists" class="check"><input v-model="hide" type="checkbox" :disabled="sending" />同时下架该内容（保留数据，可由管理员恢复）</label>
        <p v-if="detail.target_hidden" class="hint">驳回另一条举报不会恢复已经下架的内容；恢复须单独填写说明。</p>
        <label class="field">处理说明（5–1000 字，举报人可见）<textarea v-model="note" aria-label="处理说明" maxlength="1000" rows="4" :disabled="sending" /></label>
        <p class="hint">{{ note.length }} / 1000</p><p v-if="actionError" role="alert" class="error">{{ actionError }}</p>
        <button class="primary" type="submit" :disabled="sending">{{ sending ? '正在保存…' : '确认保存审核结果' }}</button>
      </form>
      <p v-else-if="detail.status === 'PENDING'" class="moderation-card hint">不能审核自己提交或涉及自己内容的举报，请交由其他管理员。</p>
      <form v-if="detail.target_exists && detail.target_hidden && detail.moderation_id && detail.owner_id !== adminId" class="moderation-card" novalidate @submit.prevent="restore">
        <h2>恢复被下架内容</h2><p class="hint">恢复不会修改原举报结论；恢复操作和说明将加入审核历史。</p>
        <label class="field">恢复说明（5–1000 字）<textarea v-model="restoreNote" aria-label="恢复说明" rows="3" maxlength="1000" :disabled="sending" /></label>
        <p v-if="restoreError" role="alert" class="error">{{ restoreError }}</p><button class="primary" :disabled="sending" type="submit">{{ sending ? '正在保存…' : '确认恢复内容' }}</button>
      </form>
      <article class="moderation-card"><h2>审核与内容操作历史</h2><p v-if="!detail.audit.length" class="hint">尚无审核操作。</p><section v-for="entry in detail.audit" :key="entry.id" class="audit"><strong>{{ auditLabel(entry.action) }}</strong><p>{{ entry.actor_name }}，{{ forumDate(entry.created_at) }}</p><p class="preserve">{{ entry.note }}</p><p class="hint">{{ entry.hidden_before ? '下架' : '正常' }} → {{ entry.hidden_after ? '下架' : '正常' }}</p></section></article>
    </template>
    <template v-else>
      <form class="moderation-filters" @submit.prevent="applyFilters">
        <label>处理状态<select v-model="status"><option value="PENDING">待处理</option><option value="UPHELD">举报成立</option><option value="DISMISSED">已驳回</option><option value="">全部状态</option></select></label>
        <label>内容类型<select v-model="kind"><option value="">全部类型</option><option value="PRODUCT">物品／求购</option><option value="GUIDE">攻略帖子</option></select></label><button class="primary">筛选</button>
      </form>
      <p class="hint">共 {{ total }} 条举报</p><p v-if="!items.length" class="moderation-card">暂无符合条件的举报。</p>
      <article v-for="item in items" :key="item.id" class="moderation-card" :data-report-id="item.id"><div class="heading"><strong>#{{ item.id }}，{{ item.target_type === 'PRODUCT' ? '物品举报' : '攻略举报' }}</strong><span class="status">{{ reportStatusLabels[item.status] }}</span></div><h2>{{ item.target_title }}</h2><p>{{ reasonLabels[item.reason] }}</p><time>{{ forumDate(item.created_at) }}</time><RouterLink class="review-link" :to="{ path: `/admin/reports/${item.id}`, query: listQuery }">查看并审核</RouterLink></article>
      <nav v-if="total > 10" class="pagination" aria-label="审核列表分页"><button :disabled="page <= 1" @click="changePage(page - 1)">上一页</button><span>第 {{ page }} / {{ Math.ceil(total / 10) }} 页</span><button :disabled="page * 10 >= total" @click="changePage(page + 1)">下一页</button></nav>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getModerationAccess, getModerationReport, getModerationReports, reviewReport, restoreModeratedContent, type AdminReport } from '../api/moderation';
import { reasonLabels, reportStatusLabels, type ContentReport } from '../api/report';
import { errorMessage } from '../api/request';
import { forumDate } from '../api/forum';
import RequestState from '../components/common/RequestState.vue';
const route=useRoute(), router=useRouter();
const items=ref<ContentReport[]>([]), total=ref(0), detail=ref<AdminReport|null>(null), adminId=ref(0);
const loading=ref(false), error=ref(''), sending=ref(false), success=ref(''), actionError=ref(''), restoreError=ref('');
const status=ref('PENDING'), kind=ref(''), decision=ref<'UPHELD'|'DISMISSED'|''>(''), hide=ref(false), note=ref(''), restoreNote=ref('');
const page=computed(()=>{const n=Number(route.query.page||1);return Number.isSafeInteger(n)&&n>0&&n<=1000000?n:1;});
const detailId=computed(()=>route.params.id?Number(route.params.id):0);
const listQuery=computed(()=>({status:['PENDING','UPHELD','DISMISSED',''].includes(String(route.query.status))?String(route.query.status):'PENDING',...(route.query.target_type==='PRODUCT'||route.query.target_type==='GUIDE'?{target_type:String(route.query.target_type)}:{}),...(page.value>1?{page:String(page.value)}:{})}));
const listLocation=computed(()=>({path:'/admin/reports',query:listQuery.value}));
const conflictOfInterest=computed(()=>detail.value&&[detail.value.reporter_id,detail.value.owner_id].includes(adminId.value));
let controller:AbortController|undefined, writeController:AbortController|undefined, restoreKey='', restoreFingerprint='';
async function load(){
 controller?.abort();const current=new AbortController();controller=current;
 loading.value=true;error.value='';detail.value=null;items.value=[];
 try{
  const access=await getModerationAccess(current.signal);if(current.signal.aborted)return;
  if(!access.is_admin)throw new Error('仅平台管理员可以访问举报审核');adminId.value=access.user_id;
  status.value=listQuery.value.status;kind.value=String(listQuery.value.target_type||'');
  if(detailId.value){detail.value=await getModerationReport(detailId.value,current.signal);decision.value='';hide.value=false;note.value='';restoreNote.value='';actionError.value='';restoreError.value='';restoreKey='';restoreFingerprint='';}
  else{const q=new URLSearchParams({page:String(page.value),page_size:'10',...(status.value?{status:status.value}:{}),...(kind.value?{target_type:kind.value}:{})});const data=await getModerationReports(q.toString(),current.signal);if(current.signal.aborted)return;items.value=data.items;total.value=data.total;if(!items.value.length&&total.value&&page.value>Math.ceil(total.value/10))void changePage(Math.ceil(total.value/10));}
 }catch(e){if(!current.signal.aborted)error.value=errorMessage(e);}finally{if(!current.signal.aborted)loading.value=false;}
}
function applyFilters(){return router.push({path:'/admin/reports',query:{status:status.value,...(kind.value?{target_type:kind.value}:{})}});}
function changePage(value:number){return router.push({path:'/admin/reports',query:{...listQuery.value,page:String(value)}});}
async function submitReview(){
 if(sending.value||!detail.value)return;actionError.value='';
 if(!decision.value){actionError.value='请选择审核结论';return;}
 if([...note.value.trim()].length<5){actionError.value='请填写至少 5 个字的处理说明';return;}
 const payload={decision:decision.value,action:decision.value==='UPHELD'&&hide.value?'HIDE' as const:'KEEP' as const,note:note.value.trim(),expected_version:detail.value.target_version};
 sending.value=true;writeController=new AbortController();
 try{await reviewReport(detail.value.id,payload,writeController.signal);success.value='审核结果已保存，举报人可在“我的举报”查看。';await load();}catch(e){if(!writeController.signal.aborted)actionError.value=errorMessage(e);}finally{sending.value=false;}
}
async function restore(){
 if(sending.value||!detail.value?.moderation_id)return;restoreError.value='';
 const text=restoreNote.value.trim();if([...text].length<5){restoreError.value='请填写至少 5 个字的恢复说明';return;}
 const fingerprint=JSON.stringify([detail.value.moderation_id,detail.value.target_version,text]);if(fingerprint!==restoreFingerprint){restoreFingerprint=fingerprint;restoreKey=createRequestId();}
 sending.value=true;writeController=new AbortController();
 try{await restoreModeratedContent(detail.value.moderation_id,{note:text,expected_version:detail.value.target_version,request_id:restoreKey},writeController.signal);success.value='内容已恢复，历史审核记录仍保留。';await load();}catch(e){if(!writeController.signal.aborted)restoreError.value=errorMessage(e);}finally{sending.value=false;}
}
function createRequestId(){ if(typeof crypto.randomUUID==='function')return crypto.randomUUID(); const bytes=crypto.getRandomValues(new Uint8Array(16));bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;const hex=[...bytes].map(n=>n.toString(16).padStart(2,'0')).join('');return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;}
function auditLabel(action:string){return ({UPHELD_HIDE:'举报成立并下架',UPHELD_KEEP:'举报成立，仅记录',DISMISSED_KEEP:'驳回举报',RESTORE:'恢复内容'} as Record<string,string>)[action]||action;}
watch(()=>route.fullPath,()=>{success.value='';void load();},{immediate:true});
onUnmounted(()=>{controller?.abort();writeController?.abort();});
</script>

<style scoped>
.moderation-page{padding:var(--space-base);padding-bottom:80px;min-height:100%;overflow-wrap:anywhere}header,.heading{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}h1{font-size:var(--font-size-xl)}h2{font-size:var(--font-size-lg);margin:8px 0}h3{font-size:var(--font-size-base);margin:8px 0}button,header a,.review-link,select{min-height:44px;padding:8px 12px;border-radius:var(--radius-md);font:inherit}button,header a,.review-link{color:var(--color-primary-dark)}.primary{background:var(--color-primary-dark);color:var(--color-bg-card)}button:disabled{opacity:.55}.moderation-card{margin-top:16px;padding:16px;background:var(--color-bg-card);border:1px solid var(--color-border-regular);border-radius:var(--radius-lg);line-height:1.8;min-width:0}.status,.success{background:var(--color-primary-light);color:var(--color-primary-dark);border-radius:var(--radius-md);padding:4px 8px}.hint,time{color:var(--color-text-secondary);line-height:1.8}.hint{margin:8px 0}.error{color:var(--color-danger);margin:12px 0}.preserve{white-space:pre-wrap}.moderation-card img{display:block;max-width:100%;max-height:240px;object-fit:contain;margin:12px 0}.field{display:flex;flex-direction:column;gap:8px}textarea{width:100%;min-height:110px;resize:vertical;border:1px solid var(--color-border-regular);border-radius:var(--radius-md);padding:10px;font:inherit;background:var(--color-bg-card)}fieldset{border:0;padding:0;min-width:0}.options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:8px 0}.options label,.check{display:flex;align-items:center;gap:8px;min-height:44px;padding:8px;border:1px solid var(--color-border-regular);border-radius:var(--radius-md)}input{flex-shrink:0;accent-color:var(--color-primary-dark)}.moderation-filters{display:flex;flex-wrap:wrap;gap:8px;align-items:end;margin:16px 0}.moderation-filters label{display:flex;flex:1;min-width:110px;flex-direction:column;gap:4px}select{width:100%;max-width:100%;border:1px solid var(--color-border-regular);background:var(--color-bg-card)}.review-link{display:inline-flex;align-items:center}.pagination{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;margin-top:16px}.audit{border-top:1px solid var(--color-border-regular);padding:12px 0}time{display:block;font-size:var(--font-size-sm)}
</style>
