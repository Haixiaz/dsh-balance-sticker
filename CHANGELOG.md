# Changelog

## 1.0.2 — 2026-12-01

隐私与发布流程维护，运行时无变更。

- 文档截图中的金额全部替换为 `00.00` 占位（卡片、月相与玻璃对照图），不再出现任何真实余额数字。
- 安装包内的 README 会剥离截图区段：包里没有 `docs/screenshots/`，此前的相对路径图片在安装后是空链接。
- README 增加“截图金额为占位”的说明；移除重复的面板配图。

## 1.0.1 — 2026-12-01

元数据与交付流程维护，运行时无变更。

- `package.json` 增加 `repository` / `homepage` / `bugs` 字段。
- README 顶部增加徽章（许可证 / 平台 / 插件类型 / 版本）。
- 新增 GitHub Actions：推送 `vX.Y.Z` tag 时校验 `package.json` 版本与 tag 一致、执行 `node --check`、按 `files` 清单打包并发布 Release。
- 新增 `docs/market-submission.md`（插件市场投稿清单）。
- 文档截图替换为不含账号信息的版本（卡片单体裁切、面板为离线渲染稿）。

## 1.0.0 — 2026-12-01

首个公开发布。

### 功能
- 左下角玻璃贴纸：账户余额、今日消耗、谷峰窗口倒计时与下一阶段时长。
- 进度条：凹槽 + 每小时刻度 + 渐变填充 + 球形游标，尺寸随卡片联动。
- 日月图钉：白天太阳、夜间月亮；月亮使用真实月相与亮面/地平线夹角（天文计算），纹理为真实月面照片。
- 日夜玻璃：按太阳高度平滑过渡，可强制白天/夜间。
- 交互：拖动定位、右下角缩放、点击刷新；偏好写入 `localStorage`（`dsh-balance-sticker.prefs.v2`）。
- 侧边外观面板：强调色、空闲档显示名、日夜透明度、模糊、面板透明度、昼夜、尺寸、观测纬度、恢复默认。

### 数据
- 优先使用已登录账号（`deepseekAccount`），未登录回退 `DEEPSEEK_API_KEY` → `https://api.deepseek.com/user/balance`。
- 25 秒缓存 + 请求去重；失败保留上次成功值并降透明度显示。
- 今日消耗按余额差值累计，北京时间分日。

### 实现备注
- Client 半以自建 `document.body` 根节点渲染（`z-index: 2147483000`），避免 `shell.overlay` 层叠低于侧边栏/对话列导致的透字与点击穿透。
- 桌面壳对 `dsh-app://` 的写请求返回 405，因此偏好以 `localStorage` 为唯一真源；Host 文件写入失败后自动停止重试。
- 不依赖任何 `@deepseek-ai/dsh-client-*` 运行时包。

### 许可
- 代码：MIT。
- 月面纹理：`FullMoon2010.jpg` © Gregory H. Revera，CC BY-SA 3.0（Wikimedia Commons），缩放到 128×128、提亮后 base64 内嵌。
