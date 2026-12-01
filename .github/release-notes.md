# DeepSeek Harness 余额贴纸

给 DSH Web GUI 左下角贴一张可拖动的玻璃卡片：账户余额、今日消耗、谷峰计费窗口，外加一枚按真实月相变化的日月图钉。

## 1.0.1

- 补充仓库元数据（repository / homepage / bugs），方便市场与 `npm view` 类工具识别来源。
- README 增加许可证、平台、插件类型与版本徽章。
- 新增 GitHub Actions：推送 `vX.Y.Z` tag 时自动校验版本号、语法检查、按 `files` 清单打包并发布 Release。
- 新增插件市场投稿清单 `docs/market-submission.md`。
- 无功能变更，运行时与 1.0.0 等价。

## 安装

解压后，用 `plugin_manager` 的 `install_bundle` 指向该目录（或在 GUI「插件 → 添加插件」里选择目录），然后按窗口右上角的 ⟳ 重载。

## 计费规则说明

高峰：周一至周五 09:00–12:00、14:00–18:00（北京时间）；其余时段（夜间、周末、2026 年法定节假日）按平价计费。

## 素材署名

月面照片为 `FullMoon2010.jpg`，作者 Gregory H. Revera，许可 CC BY-SA 3.0（Wikimedia Commons），缩放至 128×128 后以 base64 内嵌在 `client.js` 中，仅用于月亮图标的纹理与相位遮罩。
