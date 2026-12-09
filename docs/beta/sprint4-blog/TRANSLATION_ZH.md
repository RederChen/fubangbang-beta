# 第 2 组——福帮帮：β 冲刺四

## 基础举报、私人回执与可靠保存

| 项目 | 信息 |
| --- | --- |
| 项目 | 福帮帮——福州大学校园资源共享平台 |
| 作业 | [团队作业——β 冲刺](https://bbs.csdn.net/topics/620628430) |
| 本轮检查点 | 2026 年 12 月 9 日——五次 β 冲刺中的第四次 |
| 上一轮记录 | [冲刺三测试与成果](https://github.com/RederChen/fubangbang-beta/blob/9c3a17878e7f13b04de2f821f59755d98a153a3b/docs/beta/sprint3/TEST_REPORT_EN.md) |
| 代码仓库 | [RederChen/fubangbang-beta](https://github.com/RederChen/fubangbang-beta) |
| 开发分支 | [beta-sprint4](https://github.com/RederChen/fubangbang-beta/tree/beta-sprint4) |
| 已验收运行包源码 | [a07b8d9](https://github.com/RederChen/fubangbang-beta/commit/a07b8d99d8d81b7e7933a0684a60612aa68178f2) |

[TOC]

冲刺三通过共享标签连接了攻略与市场资源。冲刺四增加了问题内容举报入口：登录后的同学可以提交原因和说明，获得保存成功的记录编号，并在之后查看自己的举报。本轮重点是可靠保存、防止重复、保护记录隐私，以及保证移动端可操作。

**本轮结果：**四项技术任务均通过本地验收。团队提供了六张手动测试截图，并确认停止、重启服务后记录仍然保留。管理员审核、处理决定和结果反馈安排在第五次冲刺；当前记录保持“待处理”符合本轮实现范围。

## 1. Scrum 报告

### 1.1 冲刺目标与完成情况

**目标：**为出售物品、求购信息和攻略提供基础举报功能，同时保留已有数据，防止不同用户之间泄露举报记录。

| 任务 | 交付结果 | 状态 |
| --- | --- | --- |
| S4-E01——举报接口 | 登录后提交、六种有效原因、说明校验、待处理回执和重复保护 | 已通过本地验收 |
| S4-E02——表单与私人记录 | 详情页统一表单、加载／错误／重试反馈、我的举报及保留上下文的返回 | 已通过本地验收 |
| S4-E03——数据兼容 | 新增表前备份、保留旧数据，以及原内容删除后的历史快照 | 已通过本地验收 |
| S4-E04——回归与交付 | 后端及浏览器回归、全新解压后 Windows 启动、版本／端口检查和重启保留 | 已通过本地验收 |

举报人、原始标题快照及“待处理”状态由服务端确定。说明最多 1,000 字，“其他问题”至少填写 5 个字。系统拦截举报本人内容、无效或已删除的对象。重复提交会返回原回执，不覆盖原先的原因和说明；其他用户不能读取这份回执。

### 1.2 个人分工与工时

下表沿用团队既有小组记录责任分配，工时为回顾估算，并非计时日志。分工记录不表示每位成员都单独提交了代码，已核实的提交身份见 1.3 节。剩余工时仅对应本轮收尾，不代表全部 β 剩余工作量。

#### 核心开发、修正评审与测试统筹

| 成员／学号 | 负责内容 | 估算投入 | 剩余 | 重点问题 | 下一步 |
| --- | --- | --- | --- | --- | --- |
| Chen Jiayuan / 832402203 | 举报模型与接口、重复和隐私处理、数据升级及运行包集成 | 14 h | 1 h | 保存回执，同时避免影响旧内容或错误关联复用 ID | 完成博客发布与集成评审核对 |
| Chen Haoyang / 832402202 | 评审表单可达性、重试／重复状态、删除对象安全和返回路径，提交修正材料 | 5 h | 0 h | 让失败或重复请求与已保存回执保持一致 | 配合第五次冲刺的管理员审核设计 |
| Chen Junjie / 832402204 | 举报用例、历史回归、兼容性日志与手动证据整理 | 8 h | 2 h | 区分自动化结果与用户确认的操作 | 上传并交叉核对新版测试材料 |

#### 前端组

| 成员／学号 | 负责内容 | 估算投入 | 剩余 | 重点问题 | 下一步 |
| --- | --- | --- | --- | --- | --- |
| Zhu Chaoyang / 832402229 | 举报入口、表单交互和原因选择检查 | 3 h | 0 h | 清楚展示错误和必填项 | 配合管理员举报列表交互 |
| Zhou Qican / 832402228 | 我的举报卡片、状态、分页及空状态／重试检查 | 3 h | 0 h | 让私人举报记录容易理解 | 检查审核决定与处理结果状态 |
| Zhu Mingqian / 832402230 | 登录返回、详情与记录往返、短屏导航检查 | 3 h | 0 h | 登录或查看详情后保留上下文 | 在审核功能集成时保留导航检查 |

#### UI 与交互组

| 成员／学号 | 负责内容 | 估算投入 | 剩余 | 重点问题 | 下一步 |
| --- | --- | --- | --- | --- | --- |
| Ye Jiahui / 832402225 | 举报原型层级与统一弹窗布局检查 | 2 h | 0 h | 让说明区域与操作按钮适配小屏 | 准备管理员审核交互布局 |
| Zhang Sufang / 832402226 | 举报原因间距、选中状态与校验反馈检查 | 2 h | 0 h | 让选中和错误反馈清晰可读 | 完善审核决定及说明反馈 |
| Chen Zhijun / 832402207 | 回执与私人记录卡片层级、触摸目标检查 | 2 h | 0 h | 平衡信息密度与操作区域大小 | 检查新增审核页的窄屏布局 |
| Wu Sifan / 832402222 | 待处理、重复、隐私文案与范围说明检查 | 2 h | 0 h | 避免让提交成功被误解为已审核 | 统一面向用户的审核结果文案 |

#### 测试与执行支持组

| 成员／学号 | 负责内容 | 估算投入 | 剩余 | 重点问题 | 下一步 |
| --- | --- | --- | --- | --- | --- |
| Chen Mohan / 832402205 | Scrum 讨论支持、手动检查清单与反馈收集 | 2 h | 0 h | 将反馈整理成可复现检查 | 协助最终用户任务与调查收集 |
| Chen Wei / 832402206 | 原因、说明边界与无效提交场景检查 | 2 h | 0 h | 覆盖未选原因和其他问题说明 | 扩展管理员输入和权限场景 |
| Zeng Wenhan / 832402201 | 重复举报、对象删除和重启保留清单检查 | 2 h | 0 h | 内容变化后仍能保留历史记录 | 验证审核结果保留及内容当前状态 |
| Zheng Bowei / 832302218 | 窄屏／短屏、滚轮／触摸及按钮可达场景检查 | 2 h | 0 h | 同时检查实际操作和静态截图 | 加入审核页面后重复移动端检查 |

**本轮估算投入：52 人时。本轮收尾预计剩余 3 人时：发布／集成评审核对 1 小时，测试包上传及证据交叉核对 2 小时。** 管理员审核和 β 最终验收属于下一次冲刺工作。

### 1.3 代码提交与 Issue 记录

| Issue | 交付范围 | 源码 Commit | 状态 |
| --- | --- | --- | --- |
| [#14](https://github.com/RederChen/fubangbang-beta/issues/14)——举报保存 | 登录后提交、校验、重复保护和私人回执访问 | [a07b8d9](https://github.com/RederChen/fubangbang-beta/commit/a07b8d99d8d81b7e7933a0684a60612aa68178f2) | 本地验证通过；待集成 |
| [#15](https://github.com/RederChen/fubangbang-beta/issues/15)——举报交互 | 统一表单、请求与回执状态、我的举报及返回路径 | [a07b8d9](https://github.com/RederChen/fubangbang-beta/commit/a07b8d99d8d81b7e7933a0684a60612aa68178f2) | 本地验证通过；待集成 |
| [#16](https://github.com/RederChen/fubangbang-beta/issues/16)——验证与交付 | 旧数据安全、回归与全新解压 Windows 交付 | [a07b8d9](https://github.com/RederChen/fubangbang-beta/commit/a07b8d99d8d81b7e7933a0684a60612aa68178f2) | 本地验证通过；待集成 |

| 提交内容 | 账号 | Commit／当前状态 | 材料 |
| --- | --- | --- | --- |
| Chen Haoyang——修正评审证据 | Aurowisp | [43d650d](https://github.com/RederChen/fubangbang-beta/commit/43d650d83038b781b037a6229ac159b2cfd3403c) | 15 个文件，与提供的材料包逐字节一致 |
| Chen Junjie——测试记录 | Chen-803 | 本检查点尚待上传第四次冲刺材料 | 已准备 81 文件包，含六张原始手动截图 |

Chen Jiayuan 负责举报主功能与集成，Chen Haoyang 负责修正评审材料，Chen Junjie 统筹测试记录。修正材料提交保存了代码快照与补丁，不替代运行版本的源码提交。Git 身份保留实际记录。[PR #17](https://github.com/RederChen/fubangbang-beta/pull/17) 仍为 beta-sprint4 到 beta-sprint3 的草稿，Issue #14–#16 仍待集成评审后关闭。[提交核对记录](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/contributions/sprint4/README.md)。

### 1.4 测试与其他工作成果

| 检查 | 记录结果 | 证据 |
| --- | --- | --- |
| 后端回归 | 256 项通过，3 项 PostgreSQL 专用测试跳过，包含 30 项举报用例 | [查看](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/checks/backend.txt) |
| 源码／导出完整性 | 16 项通过 | [查看](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/checks/delivery.txt) |
| 冲刺四浏览器检查 | 39 项通过，包含一次真实后端重启，无运行时错误 | [查看](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/browser/RESULTS_EN.json) |
| 关联资源回归 | 33 项通过 | [查看](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/association-regression/RESULTS_EN.json) |
| 求购／标签／校区／搜索回归 | 23 项通过 | [查看](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/prior-regression/BROWSER_RESULTS_EN.json) |
| 我的帖子导航 | 12 项通过 | [查看](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/navigation/NAVIGATION_RESULTS_EN.json) |
| 既有布局与输入 | 144 项通过，含 108 项路由／视口检查 | [查看](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/layout/RESULTS_EN.json) |
| 增量升级 | 12 张旧表及上传图片保持一致，备份已验证 | [查看](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/UPGRADE_CHECK_EN.json) |
| 全新 Windows 交付 | 8 项浏览器检查通过，首次安装、端口占用回退及重启已验证 | [查看](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/delivery/FINAL_DELIVERY_CHECK_EN.json) |
| 类型检查与构建 | 通过 | [查看](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/TEST_REPORT_EN.md) |
| 团队核心手动检查 | 六张原图；四项核心检查通过；账号隔离由用户总体确认 | [查看](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/team-manual/README.md) |

各套件覆盖存在重叠，因此不把这些数量相加为总用例数。自动化检查使用隔离的本地账号和数据库，并由 Codex 协助执行；团队手动截图与停止、重启确认单独记录。本地检查不代表已经完成 PostgreSQL 执行、公网部署或最终用户调查。

| 核心场景 | 预期行为 | 记录结果 |
| --- | --- | --- |
| 商品与攻略举报 | 保存有效原因及说明，返回真实回执 | 手动截图显示 #1、#2 回执，状态为待处理 |
| 重复提交 | 返回原记录，不新增一份 | 再次举报攻略返回 #2，提供的列表仍保留两条记录 |
| 私人访问 | 仅举报人可以读取自己的记录及回执 | 自动化权限用例通过；手动账号隔离由用户总体确认 |
| 停止与重启 | 保留编号、原因、说明和时间 | 用户明确确认，前后列表内容一致 |
| 删除、重试与窄屏 | 保留快照、找回已保存回执，操作按钮可达 | 自动化覆盖对象删除、响应丢失、重试及六种视口 |

### 1.5 Scrum 讨论照片

![冲刺四代码查看与讨论](https://raw.githubusercontent.com/RederChen/fubangbang-beta/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4-scrum/01-discussion.jpg)

![冲刺四举报材料查看与讨论](https://raw.githubusercontent.com/RederChen/fubangbang-beta/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4-scrum/02-discussion.jpg)

## 2. 项目经理报告

### 2.1 整体进度

| 范围 | 当前情况 | 剩余 |
| --- | --- | --- |
| β 冲刺轮次 | 当前为五次中的第四次 | 第五次冲刺，之后单独完成 β 总结 |
| 冲刺四技术范围 | 4/4 通过本地验收 | 发布／集成评审核对，以及测试材料上传 |
| 原定 β 工作包 | 4 项已验收，4 项部分完成 | 收尾需求核对、试用、回归与交付工作 |

| β 工作包 | 原始估算 | 状态 | 当前范围 |
| --- | --- | --- | --- |
| B01——需求、基线与初期试用 | 6 h | 部分完成 | 完善结构化试用与需求记录 |
| B02——求购信息 | 16 h | 已验收 | 保留发布、查找与本人管理流程 |
| B03——共享标签 | 12 h | 已验收 | 保留标签目录、选择、编辑和筛选 |
| B04——关联资源 | 12 h | 本地已验收 | 保留攻略与资源双向关联查找 |
| B05——基础举报 | 12 h | 本地已验收 | 提交、保存与私人回执已完成；管理员审核属于下一轮工作 |
| B06——完整需求核对与修正 | 12 h | 部分完成 | 核对剩余需求差距并修正最终流程问题 |
| B07——目标用户试用与回归 | 16 h | 部分完成 | 最终集成回归及真实用户调查证据 |
| B08——发布与最终材料 | 10 h | 部分完成 | 集成、最终运行及访问检查、演示材料 |

原计划包含八个工作包和 96 估算人时。4/8 统计的是已完整验收的工作包，另外四项已经有部分成果，并不表示还需要四次冲刺，也不表示软件还有一半没有编写。相关收尾安排在第五次冲刺及最后的调查、总结、交付阶段。冲刺轮次、工作包验收与实际开发工时是不同的统计量。

### 2.2 燃起图

#### 冲刺四技术任务

![冲刺四技术任务燃起图——4/4 已验收](https://raw.githubusercontent.com/RederChen/fubangbang-beta/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4-charts/01_sprint4_task_burnup.png)

实线表示已验收技术任务，虚线表示四项技术任务的范围。期初与验收是 12 月 9 日两个有先后顺序的检查点，并非实测时间序列。管理员审核、博客发布和最终集成不包含在这四项技术统计中。

#### β 工作包验收进度

![β 工作包燃起图——4 项已验收，4 项部分完成](https://raw.githubusercontent.com/RederChen/fubangbang-beta/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4-charts/02_beta_overall_task_burnup.png)

已记录的验收余额依次为冲刺一后 1/8、冲刺二后 2/8、冲刺三后 3/8、冲刺四后 4/8。图中的 50% 按原工作包等权计数，不代表实际工时比例或完整需求实现比例；部分完成的工作包不随意赋予小数进度。[任务明细与统计规则](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4-charts/TASK_REGISTER_EN.md)。

### 2.3 本轮变化与待办

| 事项 | 冲刺四结果 | 后续处理 |
| --- | --- | --- |
| 基础举报 | 商品／求购／攻略提交、真实回执和私人记录已完成 | 第五次补管理员审核、处理决定、处理说明和用户查看结果 |
| 重复／重试与数据安全 | 重复返回原回执；对象删除后保留历史快照 | 增加审核操作时继续保留这些约束 |
| 手动验收 | 提供六张截图，明确确认重启后记录保留 | 最终调查补充结构化目标用户任务与反馈 |
| 组员提交 | 修正评审提交已核实；新版测试包已准备 | Chen Junjie 使用本人账号上传 81 文件包 |
| 集成与发布 | 本地候选版及全新解压 Windows 交付已验证 | 评审集成链路，验证最终选定的部署环境 |

### 2.4 最新运行效果

#### 1. 填写商品举报

![选择原因并填写说明的商品举报表单](https://raw.githubusercontent.com/RederChen/fubangbang-beta/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/team-manual/01-product-report-form.png)

表单展示六种原因、说明输入和可点击的提交按钮。截图中的举报原因与说明是测试输入，不代表管理员已经认定内容违规。

#### 2. 获得商品举报回执

![商品举报 #1 已保存，状态为待处理](https://raw.githubusercontent.com/RederChen/fubangbang-beta/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/team-manual/02-product-report-receipt.png)

首次商品举报返回记录 #1，并提供“查看我的举报”入口。界面明确说明举报不会自动下架内容。

#### 3. 举报攻略帖子

![攻略举报 #2 已保存，状态为待处理](https://raw.githubusercontent.com/RederChen/fubangbang-beta/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/team-manual/03-guide-report-receipt.png)

攻略使用相同举报流程并返回记录 #2，表明两个内容模块均已提供举报入口。

#### 4. 查看私人举报列表

![我的举报同时展示商品与攻略两条记录](https://raw.githubusercontent.com/RederChen/fubangbang-beta/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/team-manual/04-report-history-before-restart.png)

列表展示内容类型、标题、原因、说明、时间及待处理状态，并提供原内容入口。

#### 5. 重复提交不新增记录

![重复举报攻略时返回原回执 #2](https://raw.githubusercontent.com/RederChen/fubangbang-beta/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/team-manual/05-duplicate-original-receipt.png)

再次举报时提示“已提交过该内容”，返回原记录 #2，而非创建新的举报。

#### 6. 重启后记录仍保留

![用户确认重启后提供的举报列表](https://raw.githubusercontent.com/RederChen/fubangbang-beta/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/team-manual/06-report-history-after-restart.png)

团队明确确认已停止并重启服务。提供的前后列表保留了相同的两条记录、原因、说明和时间；图片本身未展示服务重启过程。

复现时完整解压冲刺四运行包，双击 START_BETA_SPRINT4.bat，打开启动后打印的完整网址，确认 version=beta-sprint4-20261209。首选端口为 8084，被占用时自动选择可用端口。举报时使用另一个账号，因为不能举报自己发布的物品或帖子。

## 3. 复盘与下一次冲刺

举报功能不只是点击按钮后显示成功。请求重试、原内容删除或服务重启之后，已保存回执都应保持一致。因此，我们把持久化、隐私和恢复视为功能的一部分，而不仅检查首次提交成功。

团队测试也提出了一个产品范围问题：提交后的举报由谁审核？冲刺四目前止于保存“待处理”记录，不能将其描述为完整审核系统。因此，下一次冲刺明确增加管理员角色、审核操作，以及举报人能够查看的处理结果。

| 小组 | 第五次冲刺计划 | 验收重点 |
| --- | --- | --- |
| 核心开发与集成 | 实现管理员专用审核接口、处理决定、说明与授权内容处理，核对剩余需求 | 普通账号不能审核；状态变化与内容操作有权限控制并可追溯 |
| 前端 | 增加管理员举报列表／详情，以及用户可见的处理结果 | 提交→审核→查看结果的流程可用，返回导航正确 |
| UI 与交互 | 设计清楚的待处理／成立／驳回状态及可达审核按钮 | 状态文案一致，窄屏／短屏操作可用 |
| 测试与执行支持 | 检查角色权限、重复／并发审核、结果保留和原有功能，收集真实用户反馈 | 保留记录并通过回归，准备独立调查报告与最终证明材料 |

第四次冲刺当前收尾预计还需 3 人时。第五次冲刺承担审核流程与最终验收工作，用户使用调查和 β 冲刺总结是另外的独立交付物。五篇冲刺博客须在不同日期发布，作业截止时间为 2026 年 12 月 13 日 23:59。

## 4. 证明材料索引

- [当前分支](https://github.com/RederChen/fubangbang-beta/tree/beta-sprint4)。
- [已验收举报源码](https://github.com/RederChen/fubangbang-beta/commit/a07b8d99d8d81b7e7933a0684a60612aa68178f2)。
- [Chen Haoyang 修正评审提交](https://github.com/RederChen/fubangbang-beta/commit/43d650d83038b781b037a6229ac159b2cfd3403c)。
- [组员提交记录](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/contributions/sprint4/README.md)。
- [举报约定与运行说明](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/BETA_SPRINT4_REPORTING.md)。
- [完整测试报告](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/TEST_REPORT_EN.md)。
- [手动验收与六张原始截图](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/team-manual/README.md)。
- [修正代码块](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/CODE_CHANGES_EN.md)。
- [全新 Windows 交付检查](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4/delivery/FINAL_DELIVERY_CHECK_EN.json)。
- [两张原始 Scrum 照片](https://github.com/RederChen/fubangbang-beta/tree/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4-scrum)。
- [燃起图数据与任务明细](https://github.com/RederChen/fubangbang-beta/blob/1ad3ecaa33142d4ec2784b59fe0155d16c3d4c47/docs/beta/sprint4-charts/TASK_REGISTER_EN.md)。
- [草稿集成 PR #17](https://github.com/RederChen/fubangbang-beta/pull/17)。
