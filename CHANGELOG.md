# Changelog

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
