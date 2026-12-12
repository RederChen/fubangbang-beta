# 第2组：福帮帮β阶段最终总结

| 项目 | 信息 |
| --- | --- |
| 项目名称 | 福帮帮，福州大学校园资源共享平台 |
| 课程作业 | [Teamwork — Beta Sprint](https://bbs.csdn.net/topics/620628430) |
| 总结日期 | 2026年12月12日 |
| 公网地址 | [进入福帮帮](https://campuslink-yf90.onrender.com/) |
| 交付分支 | [beta-release](https://github.com/RederChen/fubangbang-beta/tree/beta-release) |
| 应用版本 | `beta-final-home-20261212` |

[TOC]

β阶段围绕Alpha总结中发现的需求缺口展开。原有版本已经能够发布闲置和分享攻略，但求购、共享标签、攻略与资源的关联，以及内容举报仍需要形成完整流程。我们通过五次冲刺补齐这些能力，并在发布阶段根据实际试用继续调整账号功能、多图分享和页面交互。

本次最终交付按原计划的8个工作包完成收尾。公网版本、本机运行包、测试记录和用户试用材料已经对应到当前发布版本。本文回顾计划完成情况、改进结果、运行方式、功能展示及成员分工与收获。

## 1. β阶段计划完成情况

### 1.1 原计划8个工作包

| 编号 | 工作包 | 最终结果 | 状态 |
| --- | --- | --- | --- |
| B01 | 需求基线与试用反馈 | 完成需求核对、Alpha基线回顾及实际试用反馈整理 | 已完成 |
| B02 | 求购信息完整流程 | 完成求购发布、浏览、搜索、详情、联系及发布者管理 | 已完成 |
| B03 | 共享标签 | 完成统一标签存储、选择、编辑及筛选 | 已完成 |
| B04 | 关联资源发现 | 完成基于共享标签的攻略与商品关联展示及跳转 | 已完成 |
| B05 | 举报与审核 | 完成举报提交、个人记录、管理员处理、消息反馈及可恢复下架 | 已完成 |
| B06 | SRS核对与修正 | 核对29项需求，修正流程与计数，保留选填字段的范围差异说明 | 已完成 |
| B07 | 真实试用与回归 | 整理真实试用照片、8项反馈及专项和回归检查 | 已完成 |
| B08 | 最终发布交付 | 完成公网发布、清理后的运行包、启动说明及验收材料 | 已完成 |

B06完成的是需求核对及本次交付采用的修正方案。当前个人资料支持用户名、邮箱、头像、联系方式和简介，独立学校字段及学生身份认证没有纳入本次实现，相关差异保留在需求核对记录中。

[查看需求核对记录](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/sprint5/SRS_AUDIT_EN.md)

### 1.2 五次冲刺的功能推进

| 冲刺 | 完成内容 |
| --- | --- |
| 1 | 求购发布与发布者管理 |
| 2 | 共享标签、校区筛选与发布交互 |
| 3 | 关联资源及跨模块跳转 |
| 4 | 举报提交、校验及个人记录 |
| 5 | 管理员审核、反馈、下架恢复及技术验收 |

后续公网发布和用户反馈修正属于五次冲刺之后的发布收尾工作，没有另算新的冲刺。

### 1.3 最终燃起图

![图1：原计划8个工作包在最终交付节点全部完成。](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/final-charts/01_final_beta_burnup_ZH.png)

*图1：原计划8个工作包在最终交付节点全部完成。*

图中保留各次冲刺当时的记录，并在最终交付节点补齐为8/8。第五次冲刺时的横线反映当时的工作包验收情况，发布和试用相关工作在最终阶段完成收尾。

![图2：8项已记录的用户反馈全部落实修改并完成相应检查。](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/final-charts/02_feedback_fixes_burnup_ZH.png)

*图2：8项已记录的用户反馈全部落实修改并完成相应检查。*

第二张图按发布处理节点展示反馈修复情况，统计的是已完成反馈项，前一组账号与界面调整合计4项。

## 2. 前期改进计划的落实情况

### 2.1 对Alpha问题总结与准备计划的回应

Alpha回顾中最主要的问题，是工程任务完成后，部分面向用户的需求仍然缺失。因此，准备阶段提出了需求与任务对应、跨模块流程、旧数据兼容、可重复验收和真实试用等改进方向。

| 前期问题 | 落实结果 |
| --- | --- |
| 需求缺口未充分进入开发计划 | 将求购、标签、关联资源及举报分别落实到具体冲刺 |
| 闲置与论坛之间联系不足 | 建立统一标签，增加关联商品、关联攻略及真实详情跳转 |
| 举报缺少完整处理流程 | 从举报保存扩展到管理员审核、私密结果通知和操作历史 |
| 验收偏重已修改代码，需求覆盖不足 | 保留SRS核对表，按多账号完整操作流程验收 |
| 整合和证据整理集中在后期 | 整理任务与Issue对应、成员原始提交及统一证据目录 |
| 本机运行不能直接说明公网可用 | 完成当前版本公网部署，记录普通用户和管理员实际操作 |

### 2.2 实际试用推动的修改

| 编号 | 完成的修改 |
| --- | --- |
| UF-01 | 论坛多图分享 |
| UF-02 | 图片编号及顺序调整 |
| UF-03 | 删除无实际用途的扫一扫 |
| UF-04 | 调整固定文案及统一呈现 |
| UF-05 | 头像更换及恢复默认 |
| UF-06 | 修改密码及旧登录失效 |
| UF-07 | 合并选图入口并缩小删除图标 |
| UF-08 | 首页最新闲置改为两列向下浏览 |

[用户使用调查报告与原始材料（仓库版）](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-survey/README_EN.md)

## 3. 项目访问与运行方式

### 3.1 公网访问

通过浏览器打开[福帮帮公网版本](https://campuslink-yf90.onrender.com/)即可使用。应用部署在Render，数据库和图片存储使用Supabase。电脑浏览器保留手机尺寸界面，同时支持鼠标点击、滚动和文件选择。

普通用户在网站注册并登录。管理员账号由维护者授权一次，之后正常登录，通过个人中心进入举报审核。公网演示分别使用发布者、举报人和管理员账号。

### 3.2 本机运行包

最终运行包为`Fubangbang_Final_Home_20261212.zip`，应用版本为`beta-final-home-20261212`，共323个文件，约2.4 MB。运行包保留前后端源码、编译页面和必要启动工具。

完整解压后双击`START_BETA_RELEASE.bat`，打开启动窗口打印的网址并保留窗口。首次使用需要Node.js 24以上、Python 3.11以上及联网安装依赖。默认端口为8086，占用时会选择其他端口。

运行包SHA-256：`738077c6166da516e561ac03a1963173d3de771c12f3adeb31b8b2c95860514f`。

沿用本机旧数据时，先停止旧版后端并保留旧目录，在新版第一次启动前复制旧版的`backend/data`和`backend/.env`到对应位置。公网数据继续保存在已配置的数据库与存储中。

### 3.3 源码运行

```text
git clone --branch beta-release https://github.com/RederChen/fubangbang-beta.git
cd fubangbang-beta
npm ci --no-audit --no-fund
npm run setup:backend
npm start
```

[仓库运行说明](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/README.md)

## 4. 已实现功能展示

以下图片展示主要功能模块，并区分公网试用截图与此前团队验收、技术检查截图。

### 4.1 首页、搜索与资源浏览

首页提供闲置与论坛入口、关键词搜索、最新资源和校园分享。最新闲置按两列排列，查看更多进入完整列表。资源列表支持类型、分类、校区、主题标签及价格排序等查找方式。

![图3：完成最新闲置布局修正后的公网首页。](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-survey/images/public-home-01-top.png)

*图3：完成最新闲置布局修正后的公网首页。*

![图4：团队验收中的主题标签筛选结果。](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/sprint2-team-screenshots/04-market-tag-filter.png)

*图4：团队验收中的主题标签筛选结果。*

### 4.2 闲置出售、求购与商品多图

出售和求购保持不同的信息类型。求购支持预算和联系，不直接套用出售商品的预订操作。发布者可以编辑本人内容、管理展示状态；出售流程保留收藏、联系、预订及交易记录。

![图5：公网版本中的求购详情。](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-survey/images/public-wanted-detail.png)

*图5：公网版本中的求购详情。*

商品发布支持最多6张图片、封面设置、删除、草稿和编辑，详情页可以逐张浏览已保存图片。

![图6：商品多图与封面操作的技术验收截图。](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/release/browser/images/R05-multiple-images-editor.png)

*图6：商品多图与封面操作的技术验收截图。*

### 4.3 共享标签与关联资源

商品和攻略使用统一的标签数据。读者能够从攻略发现相关商品，也能从商品找到相关攻略，内容可见性和商品状态变化会影响关联结果。

![图7：团队提供的攻略关联在售资源截图。](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/sprint3-team-screenshots/01-guide-related-resources.png)

*图7：团队提供的攻略关联在售资源截图。*

### 4.4 校园论坛与图片排序

论坛支持发布、搜索、分类、共享标签、本人编辑、评论及点赞。帖子现支持最多6张图片，编号和前移、后移按钮让图片顺序清楚可见，并能在保存前调整。

![图8：公网版本的校园论坛列表。](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-survey/images/public-forum-list.png)

*图8：公网版本的校园论坛列表。*

![图9：已发布论坛多图详情的技术验收截图。](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-feedback/forum-gallery/browser/images/FG03-published-gallery.png)

*图9：已发布论坛多图详情的技术验收截图。*

![图10：图片编号、顺序调整与封面操作。](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-feedback/forum-image-order/images/FG00-adjacent-order.png)

*图10：图片编号、顺序调整与封面操作。*

### 4.5 账号维护与个人中心

用户可以修改资料、更换或恢复头像、管理发布内容、查看收藏与交易记录，并在个人中心查看活动计数。修改密码需要验证原密码及新密码确认，完成后重新登录，原有旧登录失效。

![图11：头像上传并保存成功的技术验收截图。](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/release/browser/images/R02-avatar-save.png)

*图11：头像上传并保存成功的技术验收截图。*

![图12：修改密码表单及原密码错误时的校验反馈。](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/release/browser/images/R16-wrong-current-password.png)

*图12：修改密码表单及原密码错误时的校验反馈。*

成功改密、新密码登录及重启保留的情况见下方发布检查记录，图12用于展示表单与校验反馈。

### 4.6 举报、审核与消息反馈

登录用户可以举报商品和帖子。管理员审核后保存说明，举报成立时可以下架内容，举报人通过私密消息收到处理结果。内容恢复作为独立操作保留历史。

![图13：公网验收中的举报成立及下架操作历史。](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-survey/images/public-admin-03-upheld-history.png)

*图13：公网验收中的举报成立及下架操作历史。*

![图14：公网验收中的驳回结果，原内容保持正常。](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-survey/images/public-admin-05-dismissed-result.png)

*图14：公网验收中的驳回结果，原内容保持正常。*

![图15：两种审核结果到达举报人的消息中心。](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-survey/images/public-admin-06-notifications.png)

*图15：两种审核结果到达举报人的消息中心。*

## 5. 验收与用户试用结果

### 5.1 技术检查

| 检查范围 | 结果 | 记录 |
| --- | --- | --- |
| 账号、交易、论坛、求购和消息核心流程 | 20组通过 | [查看](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/final-check-20261211/CORE_RESULTS_EN.json) |
| 管理员审核与历史 | 39项浏览器检查通过 | [查看](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/final-check-20261211/MODERATION_RESULTS_EN.json) |
| 论坛多图与排序 | 14项浏览器检查通过 | [查看](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-feedback/forum-image-order/RESULTS_EN.json) |
| 头像、商品多图与修改密码 | 21项通过，包含两次本机后端重启 | [查看](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-feedback/account-and-interface/RESULTS_RELEASE_EN.json) |
| 商品选图控件 | 最终解压包11项检查通过 | [查看](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-feedback/product-photo-controls/RESULTS_EN.json) |
| 首页两列布局 | 最终解压包10项检查通过 | [查看](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-feedback/home-products/DELIVERY_RESULTS_EN.json) |

这些检查使用独立本机测试数据，覆盖范围存在重叠。公网检查单独记录了当前版本、数据库健康状态、普通用户页面、审核结果及举报人消息。

### 5.2 同学实际试用

![图16：同学在实际试用中操作修改后的公网首页。](https://raw.githubusercontent.com/RederChen/fubangbang-beta/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-survey/images/trial-03.jpg)

*图16：同学在实际试用中操作修改后的公网首页。*

调查材料包含4张实际试用照片、8项反馈、修改前后对比及6张公网审核原图。本次采用实际任务为主的定性试用，相关意见直接推动了多图、排序、账号及布局方面的修改。

[完整试用报告与公网验收记录](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-survey/README_EN.md)

## 6. 成员分工与贡献

主要开发与整合、测试和问题修复由Chen Jiayuan、Chen Junjie、Chen Haoyang承担，其他成员支持前端交互、界面文案、验收场景及材料整理。下表沿用团队记录的职责分工。

| 学号 | 姓名 | 负责内容 | 贡献 |
| --- | --- | --- | --- |
| 832402203 | Chen Jiayuan | 功能开发、前后端整合、版本与公网发布统筹 | 核心开发与整合 |
| 832402204 | Chen Junjie | 测试规划、功能回归、验收记录及原始测试材料提交 | 核心测试与验收 |
| 832402202 | Chen Haoyang | Issue修正、状态与权限复核、界面问题及修复材料提交 | 核心修复与复核 |
| 832402229 | Zhu Chaoyang | 列表筛选、分页交互及审核队列导航 | 前端支持 |
| 832402228 | Zhou Qican | 举报结果展示、处理说明及消息跳转 | 前端支持 |
| 832402230 | Zhu Mingqian | 账号相关入口及跨账号导航场景 | 前端支持 |
| 832402225 | Ye Jiahui | 表单层级、图片操作布局及短屏可用性 | 界面与交互支持 |
| 832402226 | Zhang Sufang | 审核选项、勾选交互及输入校验反馈 | 界面与交互支持 |
| 832402207 | Chen Zhijun | 详情卡片、原内容预览及历史记录可读性 | 界面与交互支持 |
| 832402222 | Wu Sifan | 固定界面文案及状态说明 | 文案支持 |
| 832402205 | Chen Mohan | 试用任务准备及Scrum、验收材料整理 | 试用与材料支持 |
| 832402206 | Chen Wei | 缺失与无效输入、处理说明边界场景 | 测试支持 |
| 832402201 | Zeng Wenhan | 重启保留及审核、恢复记录场景 | 测试支持 |
| 832302218 | Zheng Bowei | 窄屏、短屏滚动、键盘及按钮可操作性检查 | 兼容性支持 |

成员原始提交继续保留。Chen Junjie第五次冲刺测试材料对应[f0b218f](https://github.com/RederChen/fubangbang-beta/commit/f0b218f56ef8ff3eed04b1f62a1142f39fc2126e)，Chen Haoyang修复材料对应[b5d8edf](https://github.com/RederChen/fubangbang-beta/commit/b5d8edf9db93de7f15e9aabcd20bc3207eeca842)。上传身份和团队实现职责分别保留，便于追溯。

[成员提交索引](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/contributions/README.md)

## 7. 成员工作回顾与收获

结合各自承担的任务，本阶段的回顾与收获整理如下。

| 成员 | 回顾与收获 |
| --- | --- |
| Chen Jiayuan | 功能需要从表单输入、接口、保存到公网展示保持一致。发布过程也说明，即使源码开发环境可运行，实际启动包和部署版本仍需要分别检查。 |
| Chen Junjie | 沿完整用户流程检查，并保留保存后的结果，比只看页面更有说服力。本机回归、公网操作和用户反馈回答的问题不同，需要分别记录。 |
| Chen Haoyang | 很多细节问题来自状态与边界，例如下架后仍可进入、重试重复提交，或图标遮挡内容。明确复现步骤并围绕问题复查，能让修复更可靠。 |
| Zhu Chaoyang | 筛选和分页需要保留导航上下文，用户进入详情后仍应能自然返回列表继续浏览。 |
| Zhou Qican | 处理通知需要说明发生了什么，并能进入对应记录，不能停留在笼统的成功提示。 |
| Zhu Mingqian | 切换账号是重要的导航场景，入口展示和可执行操作都应与当前账号一致。 |
| Ye Jiahui | 图片操作和长表单需要给短屏保留足够操作空间，静态排版整齐并不代表实际使用方便。 |
| Zhang Sufang | 审核结论、可选下架和校验反馈需要清楚关联，让操作者在保存前理解处理后果。 |
| Chen Zhijun | 详情页应清楚区分举报信息、原内容和操作历史，避免关键依据被复杂页面掩盖。 |
| Wu Sifan | 统一文案也是功能的一部分，待处理、驳回、下架和恢复具有不同含义，应保持一致表达。 |
| Chen Mohan | 试用过程中同步整理任务、照片和问题记录，比事后回忆更容易形成清楚的调查结果。 |
| Chen Wei | 无效输入检查除了看提示，还应确认被拒绝的操作不会改变原来有效的数据。 |
| Zeng Wenhan | 保存状态需要在重启后重新读取确认，审核历史与内容当前是否展示也需要分开理解。 |
| Zheng Bowei | 兼容性检查需要实际滚动、输入和点击，仅凭截图不能判断页面是否真正可操作。 |

## 8. 最终结果与交付范围

福帮帮现已将闲置与求购、校园分享、共享标签关联、账号维护及内容举报连接起来。五次冲刺和后续发布修正形成了可供课程演示的公网版本，同时保留可重复运行的本机交付包及可追溯材料。

最终工作包完成情况为8/8，8项已记录反馈也均已落实修改。产品继续保持校园资源共享的范围：通过联系与预订支持交流，通过明确标签关联资源，使用独立账号注册。在线支付、即时聊天、学生身份认证和忘记密码后的邮箱自助找回不属于本次交付功能。

本阶段最有价值的改进，是把需求、实际使用、问题修正和结果记录连接起来。最终演示将使用这一稳定版本，公网地址和本机运行包保持相同应用版本。

### 相关材料

[五次冲刺材料索引](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/README.md)

[用户使用调查报告](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/user-survey/README_EN.md)

[最终燃起图数据与验收口径](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/beta/final-charts/TASK_DATA_EN.json)

[成员原始提交](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/docs/contributions/README.md)

[应用运行说明](https://github.com/RederChen/fubangbang-beta/blob/c3bd1a5921329dc294519f281545b8d43d280147/README.md)
