# 第2组：福帮帮用户使用调查报告

| 项目 | 信息 |
| --- | --- |
| 项目名称 | 福帮帮，福州大学校园资源共享平台 |
| 课程作业 | [Teamwork — Beta Sprint](https://bbs.csdn.net/topics/620628430) |
| 报告日期 | 2026年12月12日 |
| 公网地址 | [进入福帮帮](https://campuslink-yf90.onrender.com/) |
| 代码仓库 | [RederChen/fubangbang-beta](https://github.com/RederChen/fubangbang-beta/tree/beta-release) |
| 当前应用版本 | `beta-final-home-20261212` |

[TOC]

五次β冲刺结束后，我们邀请同学试用福帮帮，并结合试用反馈和团队公网复查中发现的问题继续修改发布版本。试用围绕查找闲置、发布求购、校园分享和账号管理展开，同时补充了管理员举报处理流程的公网验证。

我们将收到的反馈整理为8项，陆续完成论坛多图、图片排序、账号功能以及发布页和首页布局的调整。本篇报告整理试用现场照片、反馈内容、修改前后对比和公网验收结果。

## 1. 调查目标与方式

这次主要想了解：同学能否在不需要开发成员逐步解释的情况下，完成常见的校园使用任务。我们重点观察了看似可用却没有实际功能的入口、不容易找到的信息，以及内容增多后才暴露的操作问题。

| 任务范围 | 观察重点 |
| --- | --- |
| 查找校园资源 | 浏览最新闲置，查看商品和求购详情，进入完整列表 |
| 发布与编辑 | 选择多张图片、删除图片、调整封面、保存草稿和修改内容 |
| 校园分享 | 浏览帖子，发布多图内容，调整图片展示顺序 |
| 账号使用 | 更换头像、保存资料和使用修改密码表单 |
| 举报处理 | 提交举报，由独立管理员账号审核，举报人接收结果 |

我们采用任务试用、现场观察和同学反馈整理的方式收集意见。本次现场照片记录的是同学通过电脑浏览器访问公网版本的过程，网页保留了手机尺寸的界面。不同屏幕宽度下的技术检查另有记录。

## 2. 实际用户试用现场

以下4张照片记录了同学操作平台的场景，分别展示浏览平台、查看求购详情和使用新版首页的过程。

![同学试用现场一](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/trial-01.jpg)

*图1：同学通过电脑浏览器试用平台。*

![同学试用求购详情](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/trial-02.jpg)

*图2：同学打开求购信息，查看详情页面。*

![同学试用新版首页](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/trial-03.jpg)

*图3：同学浏览修改后的首页，两列商品卡片正常展示。*

![同学浏览首页现场](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/trial-04.jpg)

*图4：另一处试用现场，查看最新闲置及首页下方内容。*

## 3. 收集到的反馈与处理

下面8项反馈来自不同轮次的试用。部分问题针对早期版本，最后两项则是在公网使用过程中发现的。

| 编号 | 问题或建议 | 完成的修改 |
| --- | --- | --- |
| UF-01 | 论坛只有一张封面，无法完整展示学习笔记、活动照片等内容 | 帖子支持最多6张图片，保留草稿和编辑中的图片，增加张数提示及详情浏览 |
| UF-02 | 多图上传后，中间图片的顺序不方便调整 | 增加编号、前移、后移和设为封面，保存后沿用当前顺序 |
| UF-03 | 扫一扫只有暂不支持的提示，没有实际用途 | 删除无效入口，保留关键词搜索 |
| UF-04 | 部分固定界面文字和分隔方式不自然 | 调整固定文案，统一呈现方式，保留用户原有内容 |
| UF-05 | 个人资料页不能更换头像 | 增加选择、预览、保存和恢复默认头像 |
| UF-06 | 用户不能自行修改密码 | 增加原密码验证、新密码确认及修改后重新登录 |
| UF-07 | 商品选图同时出现添加和选择图片，删除图标遮挡缩略图 | 合并为一个添加图片入口，缩小删除图标并保留方便点击的区域 |
| UF-08 | 首页最新闲置数量增加后，右侧商品被裁切，电脑上不便浏览 | 改为两列向下排列，首页展示最新6条，查看更多进入完整列表 |

以上修改均已进入发布分支。反馈记录分别保留问题来源、处理内容和技术复核结果，自动检查与原试用同学的人工复验分别记录。

[反馈与来源记录](https://github.com/RederChen/fubangbang-beta/blob/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/README.md)

## 4. 主要修改前后对比

### 4.1 论坛从单张封面改为多图分享

同学提出，校园笔记和活动分享往往需要连续展示多张图片，单张封面加文字不够方便。原编辑页只支持一张封面，修改后支持最多6张图片，发布后的详情页可以逐张浏览。

![论坛原单图编辑页](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/sprint5/layout/images/phone-editor.png)

*图5：原论坛编辑页只能选择一张封面。*

![论坛多图详情技术复核](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/forum-gallery/browser/images/FG03-published-gallery.png)

*图6：技术复核中的多图帖子详情，显示图片张数并支持切换。*

多图功能完成后，实际使用又暴露了排序问题。我们增加了前移、后移按钮，同学不必为了调整顺序而删除重传。图片按顺序编号，第一张作为封面，保存草稿或帖子时保留当前顺序。

![论坛图片排序控件](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/forum-image-order/images/FG00-adjacent-order.png)

*图7：图片编号、前移、后移和封面设置。*

### 4.2 发布商品时只保留一个选图入口

公网试用中，商品发布页同时显示添加和选择图片两个入口，功能重复；删除图标也遮住了较大面积的缩略图。修改后统一使用添加图片按钮，缩小删除图标，同时保留图片数量限制、封面选择、草稿和编辑功能。

![商品选图问题原图](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/product-photo-controls/images/before-reported.png)

*图8：同学反馈的公网原图，选图入口重复，删除图标较大。*

![商品选图修改后技术复核](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/product-photo-controls/images/PC02-one-photo.png)

*图9：技术复核中的新版发布页，选图入口合并，删除图标缩小。*

### 4.3 首页最新闲置改为向下浏览

原首页使用横向滑动列表，但隐藏了滚动条，普通鼠标没有明显的横向浏览入口，右侧露出半张卡片容易被理解为页面溢出。我们将其改为每行两张卡片，随页面向下滚动。首页仍然只请求最新6条信息。

![首页裁切问题原图](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/home-products/images/before-reported.png)

*图10：实际反馈截图，下一张商品卡片在右侧被裁切。*

![公网首页两列布局](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/public-home-01-top.png)

*图11：提交者在公网复查新版首页，两列商品正常排列。*

后续截图还展示了下方商品和校园分享区域，能够继续向下浏览，而非停留在首屏。[查看首页下方截图](https://github.com/RederChen/fubangbang-beta/blob/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/public-home-02-lower.png)

### 4.4 补齐账号功能并调整界面表达

我们增加了头像选择和修改密码表单，删除没有实际用途的扫一扫入口，并调整固定界面文案。这些修改直接影响日常使用：用户能够维护自己的账号，也能更清楚地理解页面上的操作。

[查看账号和界面修改前后记录](https://github.com/RederChen/fubangbang-beta/blob/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/account-and-interface/FEEDBACK_ZH.txt)

历史对比中，头像截图展示了上传后的头像及保存成功提示；修改密码截图展示的是原密码错误时的校验反馈。成功改密及使用新密码登录的情况，另有技术检查记录支持。

## 5. 公网运行与验收结果

本节截图均由团队在公网版本中实际操作后提供。本轮重点确认已部署功能能否连贯运行，内容恢复和普通账号权限限制沿用第五次冲刺的验收记录，没有在本轮重复测试。

### 5.1 普通用户页面

公网截图覆盖了新版首页、论坛列表和求购详情。同学可以通过已部署的网站浏览实际保存的信息并打开详情。

![公网论坛列表](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/public-forum-list.png)

*图12：公网版本的校园论坛列表。*

![公网求购详情](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/public-wanted-detail.png)

*图13：公网版本的求购详情。*

### 5.2 管理员审核与举报人反馈

公网验收分别使用发布者、举报人和管理员账号。管理员账号由维护者一次性授权，之后正常登录网站即可进入举报审核。

| 检查内容 | 截图展示的结果 |
| --- | --- |
| 读取待处理举报 | 管理员读取到商品和帖子两条举报记录 |
| 举报成立并下架 | 商品举报成立，操作历史保留处理人、说明、时间及正常到下架的状态变化 |
| 驳回并保留内容 | 帖子举报被驳回，结果保存成功，原内容保持正常展示 |
| 举报人接收消息 | 消息中心收到两条与审核结论对应的处理通知 |

![公网举报成立并下架历史](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/public-admin-03-upheld-history.png)

*图14：商品举报成立并下架，审核操作历史已保存。*

![公网驳回举报结果](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/public-admin-05-dismissed-result.png)

*图15：帖子举报驳回成功，原内容保持正常展示。*

![公网举报处理通知](https://raw.githubusercontent.com/RederChen/fubangbang-beta/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/images/public-admin-06-notifications.png)

*图16：举报账号的消息中心收到两种处理结果。*

其中内容和处理说明为演示测试数据，用于验证流程。图14中的恢复表单只是可用入口，不代表本轮已经执行恢复操作。[公网验收记录及全部6张原图](https://github.com/RederChen/fubangbang-beta/blob/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-survey/PUBLIC_ACCEPTANCE_EN.json)

## 6. 修改后的技术复核

在整理用户反馈的同时，我们保留了相应技术检查结果，用于确认界面调整后，草稿、编辑等原有功能仍能正常使用。下表是相关修改的检查记录，各组覆盖范围存在重叠，不合并为一个总数。

| 修改范围 | 已记录的本机技术结果 |
| --- | --- |
| 论坛图片排序及多图流程 | 14项浏览器检查通过，覆盖草稿、编辑、图片浏览及一次后端重启 |
| 头像、商品多图和密码流程 | 21项发布回归检查通过，包含两次后端重启 |
| 商品选图控件 | 11项专项检查通过，并在最终解压包中重复通过 |
| 首页最新闲置布局 | 10项检查通过，覆盖320、390、440、844和1366像素视口，并在最终解压包中重复通过 |

[论坛排序](https://github.com/RederChen/fubangbang-beta/blob/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/forum-image-order/RESULTS_EN.json) / [发布回归](https://github.com/RederChen/fubangbang-beta/blob/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/account-and-interface/RESULTS_RELEASE_EN.json) / [选图控件](https://github.com/RederChen/fubangbang-beta/blob/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/product-photo-controls/RESULTS_EN.json) / [首页布局](https://github.com/RederChen/fubangbang-beta/blob/4dfd604b12afdc8dd7360366900968849550b98b/docs/beta/user-feedback/home-products/DELIVERY_RESULTS_EN.json)

首页修改后还检查了公网版本和数据库健康状态，当前公网应用版本为`beta-final-home-20261212`。相关结果和截图均保留在仓库中，便于后续复查。

## 7. 调查结论

这次试用给我们带来了三个比较直接的认识。第一，校园内容分享需要多图，也需要容易理解的图片排序方式。第二，头像、密码和清楚的发布入口等日常操作，同样影响软件是否好用。第三，接近空白页面时不容易发现的问题，在同学发布更多真实内容后会变得明显，首页卡片裁切就是其中一个例子。

本次整理的8项反馈均已落实对应修改。现有公网截图展示了修改后的浏览页面，以及从管理员审核到举报人收到通知的完整处理过程，能够支撑当前版本进入最终文档整理和演示准备。

本次属于小范围、以实际任务为主的定性试用，帮助我们找到了具体的操作问题，并观察修改后页面的使用情况。更广泛、持续的使用还会带来新的反馈。后续将保持当前发布版本稳定，并继续记录实际使用中出现的问题。
