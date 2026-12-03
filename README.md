# 余额磁贴 · dsh-balance-sticker

[![license: MIT](https://img.shields.io/badge/license-MIT-2ea44f.svg)](LICENSE)
[![platform: DSH Web](https://img.shields.io/badge/platform-DSH%20Web-4d6bfe.svg)](https://github.com/deepseek-ai)
[![kind: dsh-plugin](https://img.shields.io/badge/kind-dsh--plugin-8957e5.svg)](#安装)
[![version](https://img.shields.io/github/v/tag/Haixiaz/dsh-balance-sticker?label=version&color=1f6feb)](https://github.com/Haixiaz/dsh-balance-sticker/releases)

> 给 [DeepSeek Harness](https://github.com/deepseek-ai) Web GUI 左下角贴一张**可拖动的玻璃卡片**：账户余额、今日消耗、谷峰计费窗口一并显示，外加一枚**按真实月相变化**的日月图钉，和一条在玻璃底层自然游动的**鲸鱼**。
>
> 它不是一块静态仪表盘——点击会有水波涟漪，点鲸鱼会让它跃出卡片、变成像素鲸、再游回来。所有动效都克制、可关、不打扰打字。

<!-- screenshots:start -->
<p align="center">
  <img src="docs/screenshots/hero.png" width="78%" alt="余额磁贴" />
</p>

![卡片](docs/screenshots/card.png)

<p align="center">
  <img src="docs/screenshots/panel.png" width="40%" alt="外观面板" />
</p>

<p align="center">
  <img src="docs/screenshots/moon-phases.png" width="76%" alt="月相与日月图标" />
</p>
<!-- screenshots:end -->

> 截图中的金额一律以 `00.00` 占位，真实余额不会进入文档或发布包。

## 它是什么

一块贴在 GUI 角落的玻璃片，把三件和"钱"有关的事收在一起：

| 你想知道 | 卡片上直接给你 |
| --- | --- |
| 还剩多少钱 | 账户余额（人民币优先，赠送金额单独标注） |
| 今天花了多少 | 今日消耗（按余额差值估算，北京时间分日） |
| 现在贵不贵 | 谷峰状态药丸 + 本段倒计时 + 下一段及其时长 + 进度条 |

不用打开网页、不用切页面，低头看一眼就知道。

## 新版本 · v1.1.0

这一版把"能看"升级成"好玩且顺手"，全部改动：

- **游动鲸鱼**：官方 DeepSeek 鲸鱼 SVG 嵌进卡片，在玻璃底层自然游动。摆尾用三个不可通约频率叠加一个缓慢漂移的"情绪"包络，再加脊柱侧摆与呼吸缩放——不会循环成机械摆动。
- **点击水波**：点卡片任意处，泛起圆形径向渐变涟漪并轻微扰动文字；涟漪随窗口大小自适应，点得越靠边缘扩散越远、越明显，点中心则轻柔。
- **飞跃动画**：点鲸鱼（或双击卡片）触发完整链路——小鲸鱼斜向冲出 → 放大成交叠的像素鲸 sprite → 跃出水面 → 下潜 → 从顶部"水面"交叠游回。四区域按右下为基准做几何对称，方向配对一致；每 6 小时窗口内最多一次（可双击手动触发，也可在面板里重新掷点）。
- **月亮锁定**：可锁定月相与亮面角度，方便对照或截图；图钉随昼夜在太阳/月亮之间切换。
- **贴边自动隐藏**：四边都能吸附，停在边缘时自动滑出、移开缩回（像 QQ 那样），拖拽严格 1:1 跟手。
- **账户快捷入口**：面板内「查询用量」「充值」直接打开 DSH 应用内对应页，不用跳浏览器。
- **配色与尺寸**：鲸鱼配色新增白/自定义；鲸鱼大小 1.0–1.5× 可调。
- **版本号**从 1.0.2 升到 1.1.0，带完整 ChangeLog 与 Release 附件。

## 功能

- **余额**：DeepSeek 账户可用余额，优先人民币，赠送金额单独标注。
- **今日**：按余额差值估算的今日消耗，按北京时间分日，跨日自动归零。
- **谷峰**：状态药丸（`平价` / `谷` / `峰`）+ 倒计时 + **下一阶段及其时长**；底部进度条按当前计费窗口计时，每小时一道刻度，前端是球形游标。
- **日月图钉**：白天太阳、夜间月亮；月亮用真实月相与亮面/地平线夹角（天文计算），贴图为真实月面照片，可锁定月相与亮面角度。
- **游动鲸鱼**：官方 DeepSeek 鲸鱼在玻璃底层自然游动；点击卡片泛起圆形水波涟漪，点鲸鱼触发小鲸鱼跃出→像素鲸→游回的一段完整动画。
- **玻璃外观**：日间通透、夜间深色，随太阳高度平滑过渡；也可强制白天/夜间，配色可选蓝 / 白 / 自定义。
- **自由摆放**：拖动到任意位置、右下角缩放；字号、进度条、内边距随尺寸联动（可选锁定）；贴边自动隐藏（四边，靠近边缘自动滑出、移开缩回）。
- **账户快捷入口**：面板内「查询用量 / 充值」直接打开 DSH 应用内对应页。
- **零运行时依赖**：不 require 任何 `@deepseek-ai/dsh-client-*` 包，纯 React 元素 + 原生 `fetch`。

## 安装

```bash
# 指向本仓库解压后的目录
plugin_manager install_bundle target=<绝对路径>/dsh-balance-sticker
```

安装后在 GUI 右上角按一次 ⟳（或重启 DSH）即可看到卡片。修改 `client.js` / `index.js` 后同样按 ⟳ 生效。

**环境**：DeepSeek Harness 桌面端 / Web GUI（`dsh.client.platform = "web"`）。已在 Windows + DSH 0.2.x 验证。

## 使用小贴士

- **拖动**：按住卡片空白处拖动即可，卡片严格跟随指针；松手时如果靠近某条边，会自动吸附并转为"贴边隐藏"模式。
- **贴边隐藏**：卡片停靠在边缘时，移开鼠标会缩回只留一条窄边；鼠标靠近那条边，它会滑出来。四条边都支持。
- **缩放**：拖右下角的小手柄，字号、进度条、内边距会跟着联动（可在面板里锁定为固定尺寸）。
- **点一下刷新**：点卡片任意处立即刷新余额；点击处会泛起涟漪。
- **点鲸鱼**：鲸鱼游到哪，点它就从哪冲出去，玩一次完整的跃出动画。
- **双击卡片**：手动触发一次飞跃动画（同样消耗 6 小时窗口的额度）。
- **设置面板**：点卡片右下角的日/月图标展开，颜色、透明度、模糊、昼夜、尺寸、纬度、月亮、贴边、配色、涟漪、鲸鱼大小都在里面。

## 数值来源

1. 已登录账号：`deepseekAccount` 服务（`getState` → `getBalance`），无需 API Key。
2. 未登录或取数失败：回退到凭据 `DEEPSEEK_API_KEY` 调开放平台 `GET https://api.deepseek.com/user/balance`。

余额 25 秒缓存并做请求去重；失败时保留上一次成功数据（卡片半透明表示数据陈旧）。点卡片任意处立即刷新。

今日消耗落在 `$DSH_HOME/balance-sticker-usage.json`（仅当 Host 侧可写时；桌面端以外壳限制为准）。

## 计费规则

| 时段 | 价格 |
| --- | --- |
| 周一至周五 09:00–12:00、14:00–18:00（北京时间） | 高峰（全价） |
| 其余时间：夜间、午休、周末、2026 年法定节假日 | 平价（半价） |

与 DeepSeek 官方[定价页](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/)一致。插件不臆造第三档费率，`低谷` 只是"空闲"这一档可切换的显示名与配色。

## 外观面板

点卡片右下角的日/月图标即可展开（面板贴在卡片侧边，不撑大卡片）：

| 项 | 范围 / 说明 |
| --- | --- |
| 高峰颜色 / 空闲颜色 | 两个强调色，取色器直接改 |
| 空闲显示为 | `平价` / `谷`——决定空闲档的徽章文字 |
| 白天透明 / 夜间透明 | 卡片底色不透明度（12–88% / 24–96%） |
| 模糊 | 背景模糊半径 0–30px（0 最省性能） |
| 面板透明 | 面板自身底色不透明度 20–100% |
| 昼夜 | 自动（跟太阳高度）/ 白天 / 夜间 |
| 尺寸 | 自适应（字号随卡片缩放）/ 固定 |
| 纬度 | 自动（按时区查表）或手动 −60…60 |
| 月亮 | 跟随真实月相 / 锁定（锁定后可调月相与亮面角度） |
| 贴边隐藏 | 开启 / 关闭（关闭后卡片不再吸附缩回） |
| 配色 | 鲸鱼颜色：蓝 / 白 / 自定义 |
| 涟漪 | 点击水波强度 0–100（按点击点到中心的距离决定扩散） |
| 鲸鱼大小 | 1.0–1.5× 缩放（不影响余额显示） |
| 飞行额度 → 重新掷点 | 清空本窗口的飞跃额度，立即可再触发 |
| 恢复默认位置与大小 | 一键回到左下角 |

所有偏好保存在 `localStorage` 的 `dsh-balance-sticker.prefs.v2`，刷新与重启都保留。

## 文件结构

| 文件 | 作用 |
| --- | --- |
| `index.js` | Host 半：`/dsh-balance-sticker/snapshot.json` 路由、余额抓取、谷峰窗口计算、今日消耗账本 |
| `client.js` | Client 半：React 卡片（body 级自建根节点、不占 shell 槽位）、鲸鱼/月相/涟漪/飞跃动效、外观面板 |
| `cordis.patch.yml` | Loader 补丁：插入 `balance-sticker` 行 |
| `locale/*.json` | 插件中心的标题与描述（中/英） |
| `icon.svg` | 插件图标 |
| `docs/screenshots/` | README 用截图（不参与运行时） |

### 实现要点

- 卡片挂在自建的 `document.body` 根节点上（`position:fixed; z-index:2147483000`），因为 `shell.overlay` 层的层叠顺序低于侧边栏与对话列，直接注册槽位会出现"透字 + 点不到"。
- Host 侧两条路由都做过 `connection.requestRejection` 校验；余额接口只走服务端，前端拿不到 Key。
- 桌面壳对 `dsh-app://` 的写请求返回 405，因此偏好以 `localStorage` 为准，Host 文件写入失败后会自动停止重试。
- 月相不是"几号就当十五"的近似：用太阳/月亮黄经算真实距角，再按观察者经纬与时角算亮面朝向；早先按朔望月均值推算会偏差最多约半天，薄月牙时看着像下弦月，现在已用真实距角替代。
- 鲸鱼是官方 SVG 拆成"身体 + 尾鳍"两组后分别变换：尾鳍绕尾柄铰接旋转，身体做缓慢侧摆与呼吸；两组用错开的裁切多边形在接缝处留重叠带，避免旋转时露缝。
- 飞跃动画的"水面"始终是卡片的上/下边缘（取决于卡片在工作区上下半区），像素鲸 sprite 与矢量小鲸鱼在交叠带内交叉淡化，读起来是一只鲸鱼"长大"，而不是换图。

## 隐私

- 不联网上报任何数据；余额只在你本机与 DeepSeek 官方接口之间流动。
- 截图与文档里的金额一律 `00.00` 占位。
- 发布包会剥离 README 截图区段：安装后没有 `docs/screenshots/`，因此包里不会出现空图链接。

## 许可与署名

- 代码：**MIT**（见 [`LICENSE`](LICENSE)）。
- 月面照片：`FullMoon2010.jpg`，作者 **Gregory H. Revera**，许可 **CC BY-SA 3.0**，来源 [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:FullMoon2010.jpg)。本插件将其缩放到 128×128、提亮后以 base64 内嵌于 `client.js`，仅用于月亮图标的纹理与相位遮罩；该照片及其衍生纹理按 CC BY-SA 3.0 分发。
- 首页像素鲸图集：来自 DeepSeek Harness 自带的 `dsh-client-ui-brand-official` 资源，仅运行时按路径引用，不随本仓库分发。

---

### English

A DeepSeek Harness plugin that pins a draggable glass sticker to the bottom-left of the web GUI, showing account balance, today's spend, and the peak/off-peak pricing window — with a sun/moon glyph that follows the real lunar phase and a small settings panel for colours, glass opacity, blur, tone, scale and observer latitude.

Since v1.1.0 it also ships a living whale that swims under the glass, click ripples that warp the text, a full breach animation (small whale → overlapping pixel-whale sprite → dive back in from the top "water line"), per-quadrant direction symmetry, a lockable moon, four-edge QQ-style auto-hide, in-app shortcuts to the usage / top-up pages, and blue / white / custom whale colouring with a 1.0–1.5× size control.

No client packages are required at runtime. Install with `plugin_manager install_bundle target=<absolute path>`. Code is MIT; the moon texture (FullMoon2010 by Gregory H. Revera) is CC BY-SA 3.0.
