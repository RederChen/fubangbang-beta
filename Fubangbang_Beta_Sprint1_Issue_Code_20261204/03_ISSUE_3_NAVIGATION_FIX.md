# Beta Sprint 1 — Issue implementation and correction excerpts

| Work | Team-reported responsible member | Evidence mapping |
| --- | --- | --- |
| Testing and test documentation | Chen Junjie | Backend/delivery logs, test cases and screenshots in this pack |
| Issue remediation and follow-up for #1–#3 | Chen Haoyang | Issue records, corrective changes for #2/#3, patches and verification links |
| Main Beta wanted-information implementation | Chen Jiayuan | Core publishing/filtering/contact/owner lifecycle increment in Issue #1 |

The responsibility mapping was supplied by Chen Jiayuan on 4 December 2026. GitHub integration uses the existing RederChen account; this mapping does not rewrite historical Git author identities. Automated execution and evidence assembly were assisted by Codex. Issue #1 is a feature enhancement; its main implementation is credited separately from issue remediation.

The excerpts below are taken from the actual linked commits. They are review excerpts; the complete changes, tests and compatibility handling are preserved in the accompanying `.patch` files. Apply patches only against their corresponding parent revision, not again on an already updated checkout.

## Issue #3 — My Posts navigation correction

[Issue](https://github.com/RederChen/fubangbang-beta/issues/3) · [Commit 61b457a](https://github.com/RederChen/fubangbang-beta/commit/61b457ae16011b6b19e0fb853bde70cc120f7dfe) · [Complete patch](code-patches/03-my-posts-navigation.patch)

### Visible return link and explicit Forum entry context

Source: [src/views/ForumList.vue](https://github.com/RederChen/fubangbang-beta/blob/61b457ae16011b6b19e0fb853bde70cc120f7dfe/src/views/ForumList.vue)

```vue
<RouterLink v-if="mine" class="forum-back forum-link" :to="returnTo">‹ {{ returnTo === '/profile' ? '返回我的' : '返回论坛' }}</RouterLink>
<header class="forum-heading"><h1>{{ mine ? '我的帖子' : '校园论坛' }}</h1><RouterLink to="/forum/new">写帖子</RouterLink></header>
<p class="forum-subtitle">分享学习经验与校园生活，交流真实有用的信息。</p>
<div class="forum-actions"><RouterLink class="forum-button" :to="mine ? '/forum' : { path: '/my-posts', query: { from: route.fullPath } }">{{ mine ? '浏览全部帖子' : '我的帖子' }}</RouterLink></div>
<form v-if="!mine" class="forum-search" @submit.prevent="search"><input v-model="keyword" aria-label="搜索帖子" maxlength="120" placeholder="搜索标题或正文" /><button class="forum-button" type="submit">搜索</button></form>
```

### Allow known return destinations and provide a direct-entry fallback

Source: [src/views/ForumList.vue](https://github.com/RederChen/fubangbang-beta/blob/61b457ae16011b6b19e0fb853bde70cc120f7dfe/src/views/ForumList.vue)

```typescript
// Only known entry pages may be used as a return destination. Direct entries
// and unrelated history fall back to the forum instead of leaving the app.
const returnTo = computed(() => {
  const from = route.query.from;
  return typeof from === 'string' && (from === '/profile' || from === '/forum' || from.startsWith('/forum?')) ? from : '/forum';
});
```

### Keep the origin when paginating owned posts

Source: [src/views/ForumList.vue](https://github.com/RederChen/fubangbang-beta/blob/61b457ae16011b6b19e0fb853bde70cc120f7dfe/src/views/ForumList.vue)

```typescript
function navigate(nextPage: number, nextCategory = category.value) {
  void router.push({ path: props.mine ? '/my-posts' : '/forum', query: { from: props.mine ? returnTo.value : undefined, keyword: props.mine ? undefined : keyword.value.trim() || undefined, category: nextCategory === '全部' || props.mine ? undefined : nextCategory, page: nextPage > 1 ? String(nextPage) : undefined } });
}
```

### Select Forum for /my-posts

Source: [src/components/common/BottomNavigation.vue](https://github.com/RederChen/fubangbang-beta/blob/61b457ae16011b6b19e0fb853bde70cc120f7dfe/src/components/common/BottomNavigation.vue)

```typescript
const currentPath = computed(() => {
  if (route.path === '/notifications') return '/profile';
  if (route.path.startsWith('/idle')) return '/idle';
  if (route.path === '/my-posts' || route.path.startsWith('/forum')) return '/forum';
  if (route.path.startsWith('/profile')) return '/profile';
  return '/';
});
```

### Record Profile as the return origin

Source: [src/views/Profile.vue](https://github.com/RederChen/fubangbang-beta/blob/61b457ae16011b6b19e0fb853bde70cc120f7dfe/src/views/Profile.vue)

```vue
<div class="stat-item" @click="router.push({ path: '/my-posts', query: { from: '/profile' } })">
```
