# 插件市场投稿清单（dsh-balance-sticker）

把下面内容逐项填进投稿表单/PR 即可；括号里是提交依据。

## 基础信息

| 字段 | 值 |
| --- | --- |
| 插件名（中文） | 余额磁贴 |
| 插件 id / 包名 | `@local/dsh-balance-sticker` |
| 版本 | 1.0.1 |
| 一句话简介 | 左下角玻璃磁贴：DeepSeek 余额、今日消耗与谷峰计费窗口，带真实月相的日/月图钉。 |
| 详细描述 | 见下方「可直接粘贴的描述」 |
| 作者 | Haixiaz |
| 仓库 | https://github.com/Haixiaz/dsh-balance-sticker |
| 主页 / 文档 | https://github.com/Haixiaz/dsh-balance-sticker#readme |
| 问题反馈 | https://github.com/Haixiaz/dsh-balance-sticker/issues |
| 许可证 | MIT（代码）；月面纹理 CC BY-SA 3.0（Gregory H. Revera, Wikimedia Commons） |
| 分类 | 界面 / 工具 / 计费监控 |
| 关键词 | deepseek-harness, dsh-plugin, balance, pricing, widget |

## 交付物

| 项 | 位置 / 说明 |
| --- | --- |
| 安装包 | Release 资产 `dsh-balance-sticker-1.0.1.zip`（CI 自动生成，内含 `dsh-balance-sticker/` 目录） |
| 插件图标 | 仓库根目录 `icon.svg`（64×64，深色圆角底 + 日月/双柱意象） |
| 截图 | `docs/screenshots/card.png`（卡片）、`panel.png`（外观面板）、`moon-phases.png`（月相对照） |
| 安装方式 | `install_bundle` 指向包目录；或 GUI「插件 → 添加插件」选择目录 |
| 生效方式 | 安装后按窗口右上角 ⟳ 重载界面 |
| 兼容性 | DSH Desktop / DSH Web（`dsh.client.platform = web`）；客户端仓库 `react-dom` 自带挂载，宿主侧仅用 `deepseekAccount` / `credentials` / `webServer` / `connection` 四个公开服务 |
| 数据与隐私 | 只读取本机凭据与 DeepSeek 账户信息；余额只在本地渲染，不上传；偏好存 `localStorage`（键 `dsh-balance-sticker.prefs.v2`）与可选 `$DSH_HOME/balance-sticker-prefs.json`；今日账本存 `$DSH_HOME/balance-sticker-usage.json` |
| 网络请求 | 仅 `https://api.deepseek.com/user/balance`（未登录时回退用），以及本机 Host 路由 `/dsh-balance-sticker/snapshot.json` |
| 权限/服务依赖 | 可选服务 `deepseekAccount`、`credentials`（都不存在时会优雅降级为提示文案） |

## 可直接粘贴的描述

> 一张贴在 DSH Web GUI 左下角的可拖动玻璃卡片：显示 DeepSeek 账户余额、今日消耗（按余额差值按日结算）以及当前计费窗口的倒计时与进度；右下角的日月图钉按当前时间切换太阳/月亮，月亮使用真实月相与月面照片纹理，并按黄道—地平线角度倾斜。卡片支持拖动定位、右下角缩放、昼夜玻璃自动过渡，全部外观参数（颜色、透明度、模糊、面板透明度、昼夜、尺寸、纬度）都在侧边外观面板里可调，偏好本地持久化。

## 提交前自检

- [x] `node --check index.js client.js` 通过
- [x] `package.json` 的 `files` 仅含运行所需文件（无截图、无开发脚本）
- [x] 安装包内不含任何个人信息、令牌或本机路径
- [x] README 含安装步骤、计费规则说明、许可与素材署名
- [x] Release 由 GitHub Actions 在打 tag 时自动构建（版本号与 tag 一致性校验内置）
