# 福帮帮 Beta

校园闲置交易、求购和经验分享平台。当前代码在 [beta-release](https://github.com/RederChen/fubangbang-beta/tree/beta-release)，本包版本为 `beta-final-home-20261212`。

## 运行

完整解压后双击 `START_BETA_RELEASE.bat`，打开窗口打印的网址，保留启动窗口。首次使用需要 Node.js 24+、Python 3.11+ 和网络。默认端口为8086，被占用时会选择其他端口。

[使用说明](使用说明.txt) 包含旧数据迁移、审核账号配置和人工验收步骤。升级前先停止旧版，保留旧目录；在新版第一次启动前复制旧版 `backend/data` 和 `backend/.env`。不要将私密配置或数据提交到 GitHub。

## 功能

- 商品与求购发布、搜索筛选、全局价格排序、收藏、联系和预订。
- 最多6张商品图片、封面选择、编辑和草稿保留、详情图片切换。
- 论坛最多6张图片、编号预览、前移后移排序、封面调整、滑动浏览、草稿、评论和主题标签，以及商品与攻略的关联推荐。
- 头像更换、资料编辑、修改密码和旧登录失效。
- 举报、管理员审核、私密处理反馈、内容下架与恢复及操作历史。
- 消息中心、我的发布、收藏和交易记录。

## 目录

| 目录或文件 | 内容 |
| --- | --- |
| `src/`、`public/` | 前端源码和公开素材 |
| `backend/src/`、`backend/tools/` | 后端源码与管理工具 |
| `backend/tests/`、`scripts/` | 自动检查、启动、构建与打包工具 |
| `deploy/`、`render.yaml` | 公网部署配置和说明 |
| `.releases/` | 编译完成的当前网页，只随运行包提供 |
| `SOURCE-MANIFEST.json` | 运行包文件和编译版本校验，只随运行包提供 |
| `START_BETA_RELEASE.bat` | 当前版本运行入口 |
| `CONFIGURE_ADMIN.bat` | 本机审核账号配置 |

运行包保留可修改的完整应用源码与必要工具。历史冲刺材料和设计稿保留在仓库中，不重复进入运行包；旧启动方式保留在对应冲刺分支及历史提交中。

## 源码开发

```text
git clone --branch beta-release https://github.com/RederChen/fubangbang-beta.git
cd fubangbang-beta
npm ci --no-audit --no-fund
npm run setup:backend
npm start
```

源码检查：`npm run typecheck`；编译：`npm run build:release`；打包：使用已安装后端依赖的 Python 执行 `scripts/package_delivery.py`。编译与源码必须匹配，打包会校验两者的一致性。

## 验收和项目材料

- [发布自检及最新记录](https://github.com/RederChen/fubangbang-beta/tree/beta-release/docs/beta)
- [五次冲刺、博客与历史证据](https://github.com/RederChen/fubangbang-beta/blob/beta-release/docs/README.md)
- [成员提交与原始 Commit](https://github.com/RederChen/fubangbang-beta/blob/beta-release/docs/contributions/README.md)
- [发布整合审查](https://github.com/RederChen/fubangbang-beta/pull/22)

公网演示地址：https://campuslink-yf90.onrender.com 。服务已连接PostgreSQL；首页和数据库健康检查已通过。`main`整合、完整公网业务验收和独立用户试用结果仍需分别确认。

主要职责：Chen Jiayuan负责功能与集成，Chen Junjie负责测试，Chen Haoyang负责问题修复。提交作者和时间保留实际Git身份，自动检查与材料整理使用了Codex辅助。

