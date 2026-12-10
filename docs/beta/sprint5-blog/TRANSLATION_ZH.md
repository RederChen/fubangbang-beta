# Group 2 — 福帮帮：β 第五次冲刺

## 完善举报处理闭环：审核、反馈与内容恢复

| 项目 | 信息 |
| --- | --- |
| 项目 | 福帮帮——福州大学校园资源共享平台 |
| 作业 | [Teamwork — Beta Sprint](https://bbs.csdn.net/topics/620628430) |
| 冲刺节点 | 2026年12月10日，五次 β 冲刺中的第五次 |
| 代码仓库 | [RederChen/fubangbang-beta](https://github.com/RederChen/fubangbang-beta) |
| 开发分支 | [beta-sprint5](https://github.com/RederChen/fubangbang-beta/tree/beta-sprint5) |
| 已验证的应用源码 | [e9849dc](https://github.com/RederChen/fubangbang-beta/commit/e9849dca9dd3825fab88305f846cc6af8926d31c) |

[TOC]

第四次冲刺完成了举报提交与保存。第五次继续解决三个问题：举报由谁审核、举报人如何收到结果、被举报内容如何处理。本次实现了管理员审核、私人结果反馈、可恢复下架和操作留痕，并使用发布者、举报人、管理员三个账号完成流程验收。

**本次结果：四组核心技术工作均已通过本地验收，十张原始手动测试截图已归档，两位队友的材料提交均已核对。最终整合、公网部署和真实用户试用安排在后续发布与最终验收阶段。**

## 1. Scrum 报告

### 1.1 本次目标与完成内容

| 任务 | 范围 | 完成结果 | 状态 |
| --- | --- | --- | --- |
| S5-E01 | 管理员审核与反馈 | 管理员专用列表、筛选与详情；成立／驳回决定；处理说明与举报人通知 | 本地验收通过 |
| S5-E02 | 可恢复的内容处理 | 各公开入口统一下架规则；填写说明后恢复；保留原审核与操作记录 | 本地验收通过 |
| S5-E03 | 兼容性与需求核查 | 增量升级与备份、29项SRS核对、个人中心数据库实际计数 | 本地验收通过 |
| S5-E04 | 回归与本地验收 | 后端、浏览器与布局回归，全新Windows启动及四项团队核心验收 | 本地验收通过 |

管理员权限由维护者为已有账号配置，普通注册不能获得该权限；审核者不能审核自己的举报或自己仍存在的内容。举报成立时可以保留或下架内容；驳回其他举报不会自动恢复已经下架的内容。恢复是独立操作，不会改写原来的审核结论。

### 1.2 成员进展与分工

本次主要开发、集成、测试统筹和修改复核由Chen Jiayuan、Chen Junjie、Chen Haoyang承担，其他成员分别支持交互、文案、边界场景和验收准备。下表剩余的2小时用于后续用户试用准备，本次四组核心技术工作均已完成。

#### 核心开发、测试与修改复核

| 成员／学号 | 完成工作／负责内容 | 已用工时 | 剩余工时 | 问题与难点 | 后续安排 |
| --- | --- | --- | --- | --- | --- |
| Chen Jiayuan / 832402203 | 审核流程、权限校验、可恢复下架与应用集成 | 16 h | 0 h | 协调审核状态、内容可见性和原有交易规则 | 参与最终整合与公网发布 |
| Chen Junjie / 832402204 | 权限、审核与恢复用例，回归、手动记录及测试材料提交 | 10 h | 0 h | 区分截图证据、团队确认和自动测试结果 | 支持线上回归与用户试用记录 |
| Chen Haoyang / 832402202 | 重复请求、旧页面、下架入口及审核材料的修改复核 | 7 h | 0 h | 避免重试或恢复后出现不一致状态 | 复核发布阶段修正与代码变化 |

#### 前端支持

| 成员／学号 | 完成工作／负责内容 | 已用工时 | 剩余工时 | 问题与难点 | 后续安排 |
| --- | --- | --- | --- | --- | --- |
| Zhu Chaoyang / 832402229 | 管理员队列筛选、分页与返回上下文交互 | 4 h | 0 h | 进入详情后保持列表上下文 | 检查线上审核列表交互 |
| Zhou Qican / 832402228 | 我的举报结果、处理说明和通知跳转 | 3 h | 0 h | 区分待处理、成立与驳回状态 | 检查最终结果文案 |
| Zhu Mingqian / 832402230 | 管理员入口与普通账号访问拒绝场景 | 2 h | 0 h | 切换账号后保持权限检查一致 | 保留跨账号导航检查 |

#### UI与交互支持

| 成员／学号 | 完成工作／负责内容 | 已用工时 | 剩余工时 | 问题与难点 | 后续安排 |
| --- | --- | --- | --- | --- | --- |
| Ye Jiahui / 832402225 | 审核与恢复表单层级、短屏操作可达性 | 3 h | 0 h | 短屏下兼顾说明输入与操作按钮 | 检查最终移动端演示布局 |
| Zhang Sufang / 832402226 | 审核选项、下架勾选和校验反馈 | 2 h | 0 h | 让可选下架与审核结论含义清晰 | 复核发布版反馈状态 |
| Chen Zhijun / 832402207 | 举报详情卡片、原文预览和历史层级 | 2 h | 0 h | 展示审核依据时避免挤压操作区 | 检查最终证据展示 |
| Wu Sifan / 832402222 | 成立、驳回、下架和恢复状态文案 | 1 h | 0 h | 说明恢复内容与保留原结论的关系 | 统一发布操作说明 |

#### 测试与执行支持

| 成员／学号 | 完成工作／负责内容 | 已用工时 | 剩余工时 | 问题与难点 | 后续安排 |
| --- | --- | --- | --- | --- | --- |
| Chen Mohan / 832402205 | Scrum与验收材料整理、用户试用任务准备 | 3 h | 2 h | 把内部检查转换为参与者易懂的任务 | 完成参与者任务单和反馈收集表 |
| Chen Wei / 832402206 | 处理说明长度、未选结论及非法输入场景 | 2 h | 0 h | 检查审核保存前的输入约束 | 支持线上输入回归 |
| Zeng Wenhan / 832402201 | 重启持久化、原审核保留与恢复状态检查 | 3 h | 0 h | 区分历史结论和当前可见状态 | 支持部署后的持久化检查 |
| Zheng Bowei / 832302218 | 窄屏、短屏滚动、键盘和按钮可达性检查 | 2 h | 0 h | 在静态外观之外验证实际可操作性 | 在发布版复查移动端操作 |

**本次合计投入60人时，后续准备工作剩余2人时。Chen Jiayuan、Chen Junjie和Chen Haoyang三人合计投入33人时。**

### 1.3 代码提交与Issue记录

| Issue | 实现范围 | 应用提交 | 状态 |
| --- | --- | --- | --- |
| [#18](https://github.com/RederChen/fubangbang-beta/issues/18) | 管理员审核与私人结果反馈 | [e9849dc](https://github.com/RederChen/fubangbang-beta/commit/e9849dca9dd3825fab88305f846cc6af8926d31c) | 已实现并通过本地验证，待最终整合评审 |
| [#19](https://github.com/RederChen/fubangbang-beta/issues/19) | 可恢复的内容可见性与审计 | [e9849dc](https://github.com/RederChen/fubangbang-beta/commit/e9849dca9dd3825fab88305f846cc6af8926d31c) | 已实现并通过本地验证，待最终整合评审 |
| [#20](https://github.com/RederChen/fubangbang-beta/issues/20) | 升级、回归与可运行交付验证 | [e9849dc](https://github.com/RederChen/fubangbang-beta/commit/e9849dca9dd3825fab88305f846cc6af8926d31c) | 已实现并通过本地验证，待最终整合评审 |

| 成员 | 账号 | 提交 | 核对结果 |
| --- | --- | --- | --- |
| Chen Junjie | Chen-803 | [f0b218f](https://github.com/RederChen/fubangbang-beta/commit/f0b218f56ef8ff3eed04b1f62a1142f39fc2126e) | 95个测试材料文件与提供的压缩包一致 |
| Chen Haoyang | Aurowisp | [b5d8edf](https://github.com/RederChen/fubangbang-beta/commit/b5d8edf9db93de7f15e9aabcd20bc3207eeca842) | 22个修改复核文件与提供的压缩包一致 |

两份材料均已提交到beta-sprint5分支。主要功能开发与集成由Chen Jiayuan负责，两位队友的提交分别提供测试和修改复核材料。[PR #21](https://github.com/RederChen/fubangbang-beta/pull/21)目前为beta-sprint5合入beta-sprint4的草稿请求，Issue #18—#20在最终整合评审前保持打开。[提交核对记录](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/contributions/sprint5/README.md)。

### 1.4 测试与验收结果

| 检查 | 结果 | 证据 |
| --- | --- | --- |
| 后端回归 | 298项通过，3项PostgreSQL专用测试跳过，包含42项新增审核／配置／计数用例 | [查看](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/checks/backend.txt) |
| 源码与导出完整性 | 19项通过 | [查看](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/checks/delivery.txt) |
| 审核浏览器检查 | 39项通过 | [查看](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/browser/RESULTS_EN.json) |
| 既有举报回归 | 39项通过 | [查看](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/reporting-regression/RESULTS_EN.json) |
| 关联资源回归 | 33项通过 | [查看](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/association-regression/RESULTS_EN.json) |
| 求购／标签／校区／搜索回归 | 23项通过 | [查看](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/prior-regression/BROWSER_RESULTS_EN.json) |
| 我的帖子导航 | 12项通过 | [查看](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/navigation/NAVIGATION_RESULTS_EN.json) |
| 布局与输入 | 144项通过，包含108项路由／视口检查 | [查看](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/layout/RESULTS_EN.json) |
| 增量升级 | 13张旧表和上传文件保留，备份与重启已检查 | [查看](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/UPGRADE_CHECK_EN.json) |
| 全新Windows交付 | 10项浏览器检查通过，真实管理员配置、端口占用回退及两次后端重启已验证 | [查看](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/delivery/FINAL_DELIVERY_CHECK_EN.json) |
| SRS核对 | 29项已核对：27项实现或完成映射，2项资料字段映射仍不完整 | [查看](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/SRS_AUDIT_EN.md) |
| 团队核心手动验收 | 核心检查完成，十张原始截图已归档 | [查看](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/README_EN.md) |

各套件覆盖存在重叠，以上数量不相加。自动化检查使用隔离的本地账号与数据库，由Codex协助执行；团队提供手动截图，并另外确认权限、处理说明访问和重启检查。截图直接展示审核列表、保存结果、通知、公开可见性与恢复过程，权限拒绝和重启操作则以团队确认记录为依据。

本次重点检查了两个容易遗漏的问题：下架内容既要从公开发现入口消失，也要限制直接访问，恢复后还必须保留原审核记录；个人中心数量应从数据库统计，不能只数最多100条的首批列表。计数测试覆盖了超过100条发布的情况，同时检查重复请求、响应丢失、并发和旧页面冲突。

### 1.5 Scrum讨论照片

![第五次冲刺审核流程讨论](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5-scrum/01-discussion.jpg)

![第五次冲刺小组讨论](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5-scrum/02-discussion.jpg)

## 2. 项目经理报告

### 2.1 项目当前进度

| 范围 | 当前情况 | 后续安排 |
| --- | --- | --- |
| 冲刺计划 | 五次核心开发冲刺节点均已完成 | 完成材料发布与发布阶段验收 |
| 第五次核心技术工作 | 4/4通过本地验收 | 核心功能无剩余开发项 |
| 原始β工作包 | 4项完全验收，4项部分完成 | 补齐需求、用户试用和发布条件 |
| 成员材料 | 两份提交均已核对 | 使用真实提交链接作为证据 |

| 工作包 | 原计划工时 | 范围 | 状态 | 当前边界 |
| --- | --- | --- | --- | --- |
| B01 | 6 h | 需求、基线与初期试用 | 部分完成 | 补齐结构化目标用户试用记录 |
| B02 | 16 h | 求购信息 | 验收通过 | 发布、发现和管理流程回归保留 |
| B03 | 12 h | 共享标签 | 验收通过 | 词表、持久化关联与筛选保留 |
| B04 | 12 h | 关联资源 | 本地验收通过 | 商品与攻略双向发现和跳转保留 |
| B05 | 12 h | 基础举报及审核扩展 | 本地验收通过 | 第五次补充审核、反馈、下架与恢复 |
| B06 | 12 h | SRS核对与修正 | 部分完成 | 两项资料字段映射及最终需求收尾 |
| B07 | 16 h | 目标用户试用与回归 | 部分完成 | 技术和组内检查完成，真实用户试用待做 |
| B08 | 10 h | 发布与最终材料 | 部分完成 | 最终整合、公网部署与课程交付待完成 |

原计划包含八个工作包、96计划人时。4/8按完全验收的工作包等权计数，不代表代码完成率、实际工时消耗或SRS覆盖率。第五次完善了B05并推进B06至B08，但尚未形成第五个完全关闭的原始工作包。其余四项已经包含部分成果，也不表示还要再做四次冲刺。

### 2.2 燃起图

#### 第五次核心技术工作

![第五次核心技术工作燃起图：4/4通过本地验收](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5-charts/01_sprint5_task_burnup.png)

实线表示已验收的核心任务组，虚线表示四组工作范围。起点和验收点是12月10日的两个顺序节点，不是实测时长。公网部署、真实用户试用、最终整合和博客发布不计入本图的核心功能范围。

#### 原计划工作包完整验收进度

![原计划工作包完整验收燃起图：4项完全验收、4项部分完成](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5-charts/02_beta_overall_task_burnup.png)

最后一段持平，表示两个记录节点之间没有新增完全关闭的原始工作包，不表示第五次没有开发成果。分母继续保持八项，不为部分完成的工作包随意赋予小数进度。[任务台账与图表数据](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5-charts/TASK_REGISTER_EN.md)。

### 2.3 范围变化与发布阶段安排

| 事项 | 第五次结果 | 后续发布／验收工作 |
| --- | --- | --- |
| 举报范围 | 从提交、保存扩展为审核、反馈和可恢复处理 | 部署时保持权限与历史记录规则 |
| 需求对应 | 完成29项核对及个人统计修正 | 处理两项尚未完整对应的可选资料字段 |
| 成员证据 | 95文件测试提交与22文件修改复核提交均已核对 | 纳入最终贡献索引 |
| 最终整合与部署 | 本地候选版本和Windows交付已验收 | 评审并整合分支链，部署与测试公网版本 |
| 真实用户试用 | 内部验收完成 | 开展参与者任务并在独立调查报告记录真实反馈 |
| 最终总结 | 本次事实与证据已齐备 | 汇总实际成果、访问方式、改进情况和剩余限制 |

公网发布与用户试用作为五次核心冲刺之后的发布验收活动，其实际结果纳入用户调查报告和独立β总结。公网验收需要检查外部网络访问、最新版本、发布与审核等关键流程，以及重启或重新部署后的数据和图片保留。本地SQLite结果不能代替线上PostgreSQL验证。

### 2.4 最新运行效果

#### 1. 待审核队列

![1. 待审核队列](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/01-admin-pending-queue.png)

商品与攻略举报均进入管理员列表，初始状态为待处理。

#### 2. 审核商品并选择下架

![2. 审核商品并选择下架](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/02-item-review-form.png)

管理员选择举报成立、勾选同时下架并填写处理说明，此图展示保存前的表单。

#### 3. 保存成立与下架结果

![3. 保存成立与下架结果](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/03-item-upheld-hidden.png)

举报#1显示已保存的结论、说明、处理人和时间，原内容标记为已下架。

#### 4. 填写攻略驳回说明

![4. 填写攻略驳回说明](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/04-guide-dismiss-form.png)

对另一条攻略举报选择驳回，并填写说明。

#### 5. 驳回后保留攻略

![5. 驳回后保留攻略](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/05-guide-dismissed-visible.png)

举报#2显示已驳回，原攻略仍正常展示。

#### 6. 举报人收到处理通知

![6. 举报人收到处理通知](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/06-reporter-notifications.png)

举报人收到成立和驳回两种结果通知，并可以进入详情。

#### 7. 检查下架后的公开列表

![7. 检查下架后的公开列表](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/07-market-after-hide.png)

测试商品下架后，闲置公开列表不再显示该商品。

#### 8. 检查驳回后的攻略仍可浏览

![8. 检查驳回后的攻略仍可浏览](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/08-guide-remains-public.png)

举报驳回后，攻略仍出现在论坛列表。

#### 9. 恢复内容并保留原审核

![9. 恢复内容并保留原审核](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/09-item-restored.png)

页面提示内容已恢复，原内容正常展示，原来的举报成立结论仍保留。

#### 10. 检查恢复后的商品入口

![10. 检查恢复后的商品入口](https://raw.githubusercontent.com/RederChen/fubangbang-beta/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/10-market-after-restore.png)

商品重新出现在闲置列表，完成可见的下架与恢复流程。

以上内容标题、举报原因和说明均为测试数据，页面中的审核结果用于验证应用行为。

## 3. 问题、处理与反思

| 问题 | 处理方式／当前结论 |
| --- | --- |
| 举报已保存，但缺少实际审核者 | 增加维护者配置的管理员账号和受保护的审核流程 |
| 提交、审核与内容状态容易混淆 | 将待处理／成立／驳回与当前下架／恢复状态分开 |
| 重试或旧页面可能造成处理冲突 | 校验版本、保护重复请求，对冲突记录刷新后处理 |
| 只隐藏一个入口可能留下其他公开路径 | 对发现入口、详情与新互动统一应用可见性检查 |
| 个人统计可能只计算首批100条内容 | 改为经过身份验证的数据库计数 |
| 本地成功容易被当成最终上线验收 | 明确保留最终整合、公网发布与真实用户调查工作 |

本次最重要的体会是，保存举报只是处理流程的起点。完整流程需要明确谁有权处理、为什么作出决定、如何通知举报人，以及错误下架后如何恢复。同时，我们把功能完成与发布验收分开记录：第五次核心内容已经完成，最终总结则根据实际完成的部署和试用结果撰写。

## 4. 证据索引与运行方式

- [完整测试报告](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/TEST_REPORT_EN.md)
- [原始手动验收记录](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/team-manual/README_EN.md)
- [代码变化说明](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/CODE_CHANGES_EN.md)
- [SRS核对](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5/SRS_AUDIT_EN.md)
- [成员提交核对](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/contributions/sprint5/README.md)
- [燃起图与计数规则](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/docs/beta/sprint5-charts/TASK_REGISTER_EN.md)
- [本地启动说明](https://github.com/RederChen/fubangbang-beta/blob/263e6636e735ed3a09c5f586c5e4dc2eb8121576/00_START_HERE_SPRINT5_EN.txt)

完整解压第五次冲刺运行包，双击START_BETA_SPRINT5.bat，打开启动窗口实际给出的网址，并确认版本为beta-sprint5-20261210。配置管理员时，先注册独立账号，停止服务，运行CONFIGURE_ADMIN.bat输入该账号用户名，再重新启动并登录。管理员使用自己注册的密码，没有共享默认密码。当前交付已经通过本地验收，公网访问地址将在发布阶段验证后提供。
