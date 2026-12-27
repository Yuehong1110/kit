# kit 相对原版 Pot 的全部改动

本文档记录 **kit**（个人自维护版）基于 [pot-app/pot-desktop](https://github.com/pot-app/pot-desktop) 所做的全部修改。
上游仓库已归档，最后一个版本为 `3.0.7`（2025-05），本项目基于其 `master` 分支提交 `594d32e` 修改，当前版本 **`0.1.0`**。

> 版本号说明：过渡构建期曾沿用上游版本号 `3.0.7-kit.N`；从本项目自有发布起改用 kit 自己的版本号，从 **`0.1.0`** 开始。

- 许可证：**GPL-3.0**（沿用上游，见 `LICENSE`）
- 应用标识（bundle identifier）：仍为 `com.pot-app.desktop`，兼容已有配置、历史记录和本地插件
- 平台：Windows x64（代码仍保留上游跨平台结构）

---

## 1. 品牌与界面

| 项目 | 原版 | kit |
|---|---|---|
| 应用名 / 可执行文件 | Pot / `pot.exe` | kit / `kit.exe` |
| 版本号 | `3.0.7` | **`0.1.0`**（kit 自有版本号，从 0.1.0 开始） |
| 窗口标题（`index.html`、`daemon.html`） | Pot | kit |
| 托盘悬停提示 | `pot {version}` | `kit {version}` |
| 图标 | 原版渐变「文/A」图标 | 白猫拿着「A⇄文」气泡的新图标（`.ico` / `.icns` / PNG / StoreLogo） |
| 设置窗口侧栏顶部图标 | 引用旧 `icon.svg`，60px | 引用 `icon.png`，100px |
| 「关于」页面 | 官网、GitHub、反馈、QQ/Telegram 群、检查更新等入口 | 精简为版本号、说明文字、查看日志目录、查看配置目录、GitHub 按钮与项目网址 `https://github.com/Yuehong1110/kit` |

图标源文件为根目录 `icon-source.png`（1024×1024，透明背景）；重新生成图标：

```powershell
npx tauri icon icon-source.png
Copy-Item src-tauri/icons/icon.png public/icon.png
```

---

## 2. 移除失效或无效的服务

以下服务经 2026-12-26 实测不可用或无效，已从源码删除（服务目录、注册导出、`config.rs` 白名单、前端默认列表）：

| 服务 | 类型 | 移除原因 |
|---|---|---|
| 腾讯交互翻译 `transmart` | 内置翻译 | 官方公告 2026-11-24 停服，接口超时 |
| `bing` | 内置翻译 | 鉴权接口 `edge.microsoft.com/translate/auth` 返回 404 |
| `bing_dict` | 内置词典 | 接口 403 `Access disabled`；历史 76 次全部原文回显 |
| `yandex` | 内置翻译 | 接口 410 Gone |
| `lingva` | 内置翻译 | `lingva.pot-app.com` 域名无法解析 |
| `ecdict`（在线版） | 内置翻译 | `pot-app.com/api/dict` 返回 404；离线查词由 ECDICT 插件提供 |
| `lingva_tts` | 内置 TTS | `lingva.pot-app.com` 域名无法解析 |

其他清理：

- **Tatoeba 例句插件**：只做例句精确搜索、不翻译任意文本，命中率低，已从本机卸载，不随附。
- **语种检测引擎 `bing` / `yandex`**：底层接口已失效（`bing` 失败会固定返回 `en`，导致中译英方向判断错误）。已从 `src/utils/lang_detect.js` 和设置页移除，默认改为本地离线检测 `local`（Rust `lingua`）。

保留的内置翻译服务：`google`、`cambridge_dict`、`deepl`、`alibaba`、`baidu`、`baidu_field`、`caiyun`、`chatglm`、`geminipro`、`niutrans`、`ollama`、`openai`、`tencent`、`volcengine`（API Key 版）、`youdao`，以及新增的 `ai_polish`。

移除后仍可用的免 Key 能力：**火山翻译插件**（主力）、**Google 翻译**（配置代理后稳定）、**Cambridge 词典**（仅英文单词→中文）、**ECDICT 离线词典插件**、**系统 OCR**、**Tesseract**、**Edge 朗读**。

---

## 3. 新增内置 Edge 朗读（恢复 TTS）

原免 Key 的 `lingva_tts` 失效后，朗读改用微软 Edge 朗读服务，**无需 API Key**，支持长文本自动分段。

- `src-tauri/src/edge_drm.rs`：移植 edge-tts 7.x 的 `Sec-MS-GEC v2` 令牌算法（自定义 SHA-256 + CS64 摘要、Windows 文件时间 5 分钟窗口）。已与 edge-tts 7.4.2 对拍一致，并带已知向量单元测试。
- `src-tauri/src/edge_tts_backend.rs`：用 `tungstenite` 通过 WSS 连接 Edge 朗读服务，发送 `speech.config` 与 SSML，解析二进制音频帧并拼接 MP3；新增 Tauri 命令 `edge_tts(text, voice)`。长文本按约 800 字符分段合成。
- 前端 `src/services/tts/edge_tts/`（`index.jsx`、`Config.jsx`、`info.ts`），注册为内置服务 `edge_tts`，图标 `public/logo/tts.svg`，中英文文案。
- 语言与声音覆盖：中文（简/繁/粤）、英语、日语、韩语、法语、西班牙语、俄语、德语、意大利语、土耳其语、葡萄牙语、越南语、印尼语、泰语、马来语、阿拉伯语、印地语、乌克兰语、挪威语、瑞典语、波兰语、荷兰语、波斯语、高棉语、蒙古语、希伯来语。
- 实测：`zh-CN-XiaoxiaoNeural` 生成 13,392 字节 MP3；`en-US-AriaNeural` 生成 17,280 字节 MP3，与官方 edge-tts 大小一致。

---

## 3.5 新增 AI 文本润色（自带 API Key，多提供商）

新增内置翻译服务 `ai_polish`（显示名「AI 文本润色」），位于 `src/services/translate/ai_polish/`。
它按翻译窗口选定的**目标语言**翻译并润色输入文本（例如输入中文、目标语言英语 → 输出润色后的英文；源语言与目标语言相同时只做润色），调用使用者自己的 AI API，结果直接显示在翻译窗口对应的结果栏中，并照常写入历史记录。

- 支持提供商（API Key / 模型 / 地址均可修改）：
  - OpenAI
  - 火山引擎（豆包）
  - 百度文心（千帆）
  - 腾讯混元
  - 讯飞星火
  - DeepSeek
  - Google Gemini
  - 通义千问（阿里云百炼，OpenAI 兼容模式）
  - 智谱 GLM
  - 月之暗面 Kimi（开放平台）
  - Kimi Code（编程套餐，API Key 来自 Kimi Code 控制台，接口 `https://api.kimi.com/coding/v1/chat/completions`）
  - OpenRouter
  - Ollama（本地，无需 Key）
  - 自定义（任意 OpenAI 兼容接口）
- 两种请求协议：OpenAI Chat Completions、Google Gemini generateContent。已移除 Anthropic Claude 提供商及协议代码。
- 请求体不发送 `temperature` 参数，交给你所选模型/服务端的默认值（Kimi Code 等线路的服务端会锁定温度，传自定义值会报错；其余提供商使用官方默认也更稳妥）。
- 默认地址与模型按 2026-12-27 官方文档核对更新：火山方舟 `doubao-seed-1-6-251015`、百度千帆 `ernie-5.1`（旧 `ernie-4.0-turbo-8k` 已退役）、腾讯 TokenHub `https://tokenhub.tencentmaas.com/v1/chat/completions` + `hy4-flash`、Google `gemini-3.5-flash-lite`、智谱 `glm-4.7-flash`、Kimi 开放平台 `kimi-k3`、Kimi Code `kimi-for-coding`；Gemini 返回会过滤 `thought` 思考片段，OpenAI 兼容响应兼容 content 为数组的形式。界面与文档仍可自行修改模型名。
- 可填写「附加润色要求」（例如：更正式、更简洁、保留专业术语）；默认 Prompt 要求翻译到目标语言后润色并只输出最终译文。
- 自动清理部分模型返回的 markdown 代码块包裹；错误信息截断显示 HTTP 状态与返回内容。
- 新增图标 `public/logo/ai_polish.svg`、中英文界面文案、`config.rs` 内置白名单注册。
- 使用方式（独立顶层设置页）：设置窗口左侧菜单 → **AI 文本润色**，选择提供商并填写自己的 API Key / 模型 / 地址，点击「保存并启用」（保存时会发一次真实请求测试）；之后在翻译窗口勾选该服务即可润色任意原文。
- 已从「服务设置 → 翻译 → 添加内置服务」列表中移除，避免多层嵌套；旧的 `ai_polish@xxx` 实例配置会在打开页面时自动迁移到固定键 `ai_polish@kit`。
- 页面支持「测试连接」「保存并启用 / 保存修改」「停用」，并显示当前是否启用。

---

## 3.6 自有插件格式 `.kitext`（替换 `.potext` / `info.json`）

原版 Pot 的 `.potext` 和 `info.json` 已完全停用，改成 kit 自己的插件格式：

- 扩展名：**`.kitext`**（ZIP 包）；安装插件对话框只筛选 `.kitext`。
- 清单文件：**`kit-plugin.json`**（替代 `info.json`），要求 `specVersion: 2`，并校验：
  - `id` 存在且与压缩包文件名（去掉 `.kitext`）一致、以 `plugin` 开头
  - `plugin_type` 只能是 `translate` / `recognize` / `tts` / `collection`
  - `display` 非空；包内必须有 `main.js`
- Rust `install_plugin`（`src-tauri/src/cmd.rs`）遇到旧 `.potext` 会直接返回错误「旧版 .potext 插件格式已停用，请使用 .kitext（清单文件 kit-plugin.json）」。
- 前端读取插件元信息的位置全部由 `info.json` 改为 `kit-plugin.json`（服务设置/翻译窗口/识别窗口/历史记录等）。
- 本机已安装的 4 个插件（火山翻译、ECDICT 词典、Rapid OCR、OpenAI TTS）已迁移为 `kit-plugin.json` 并校验通过。
- 新增文档与工具：`docs/plugin-format.md`、`docs/kit-plugin.schema.json`、`tools/kit-plugin.py`（`validate` / `pack` / `unpack`）。

> 说明：插件格式名、包扩展名和清单文件都是 kit 自己的；部分社区插件 ID（如 `plugin.com.pot-app.ecdict`）为兼容配置实例键仍保留原有字符串，但不再使用 `.potext` 文件格式。`kit-plugin.json` 的 `permissions` 字段已预留，沙箱/签名尚未强制生效，只安装可信来源插件。

---

## 4. 配置自动迁移（老用户无需手动重配）

`src-tauri/src/config.rs` 的 `check_service_available()` 在启动时：

1. `translate_detect_engine` 为 `bing` 或 `yandex` 时，自动改为 `local`。
2. `tts_service_list` 中包含旧 `lingva_tts` 时，自动替换为 `edge_tts`。
3. 原有的可用性清理继续生效：已删除的内置服务和已卸载的本地插件会自动从 `translate_service_list` 移除。

本机迁移后的实际结果：

```text
tts_service_list        = ['edge_tts']
translate_service_list  = ['google', 'cambridge_dict',
                           'plugin.com.TechDecryptor.volcengine@...', 'plugin.com.TechDecryptor.volcengine@...',
                           'plugin.com.pot-app.ecdict@...']
recognize_service_list  = ['system', 'tesseract']
translate_detect_engine = local
```

---

## 5. 禁用官方更新与修复失效链接

- `src-tauri/tauri.conf.json`：`updater.active = false`，清空官方 updater endpoints。
- `src-tauri/src/main.rs`：移除 `mod updater;` 与启动时 `check_update` 调用；`Cargo.toml` 移除 tauri 的 `updater` feature。
- 「关于」页移除检查更新按钮和所有依赖 `pot-app.com` 的入口。
- 29 个服务配置页的文档链接由 `https://pot-app.com/docs/api/...html` 改为 `https://github.com/pot-app/pot-docs/blob/main/vitepress/docs/api/....md`（缺失的 gemini/ollama 指向文档目录）。
- 「查看插件列表」入口由 `http://pot-app.com/plugin.html` 改为 `https://github.com/pot-app/pot-app-plugin-list`。

---

## 6. 构建与依赖改动

- `src-tauri/tauri.conf.json`：`beforeDevCommand` / `beforeBuildCommand` 由 `pnpm` 改为 `npm run`，Windows 未全局安装 pnpm 也能构建。
- `package.json`：`name = "kit"`，`version = "0.1.0"`（自有版本号从 0.1.0 开始），移除 `updater` / `updater:fixRuntime` 脚本。
- `src-tauri/Cargo.toml`：
  - `name = "kit"`，`version = "0.1.0"`，更新 description
  - 移除 `tauri` 的 `updater` feature
  - 新增 `rand = "0.8"`、`tungstenite = { version = "0.21", features = ["native-tls", "url"] }`
  - `lingua` features 从 22 种语言裁剪为 10 种：`chinese`、`japanese`、`english`、`korean`、`french`、`spanish`、`german`、`russian`、`italian`、`portuguese`
- `src-tauri/Cargo.lock` 随依赖更新。

### 构建命令

```powershell
npm install
npx tauri build --bundles none   # 仅生成 src-tauri/target/release/kit.exe
npx tauri build                  # 生成 exe 与安装包到 src-tauri/target/release/bundle/
```

> 本机 crates.io 直连较慢，构建时本地使用过 `.cargo/config.toml` 指向 `rsproxy.cn` 镜像；该文件未提交到仓库。如需镜像可自行添加：
>
> ```toml
> [source.crates-io]
> replace-with = "rsproxy-sparse"
> [source.rsproxy-sparse]
> registry = "sparse+https://rsproxy.cn/index/"
> ```

---

## 6.5 工程化与性能优化（kit.2）

### P0：自动构建与发布

- 新增 GitHub Actions 工作流 `.github/workflows/build.yml`：push / PR 到 `main` 或推送 `v*` 标签时，在 `windows-latest` 上自动执行 Rust 测试、`pnpm tauri build --bundles nsis`，上传 `kit.exe` 与 NSIS 安装包；打 `v*` 标签时自动创建 GitHub Release 并附上产物。
- 删除上游旧的 `.github/workflows/package.yml`。
- `src-tauri/src/edge_drm.rs` 增加已知向量单元测试 `sec_ms_gec_v2_known_vector`，CI 中自动运行。
- 说明：代码签名、Tauri 自带自动更新（需要签名密钥与发布密钥管理）暂未启用；发布目前走 GitHub Releases。

### P0：清理死代码

- 删除旧更新器：`src/window/Updater/`、`src-tauri/src/updater.rs`、`updater/` 脚本目录、`updater` / `updater:fixRuntime` 脚本命令、托盘与设置中的「检查更新」入口、`updater_window` 命令与窗口函数。
- 删除失效的阿里云盘备份：`Backup/AliyunModal/`、`Backup/utils/aliyun.jsx`、Rust `aliyun` 命令与 `backup.rs` 中的实现；备份仅保留 WebDAV 与本地。
- 删除未使用的旧 logo（`bing.svg`、`ecdict.svg`、`lingva.svg`、`transmart.svg`、`yandex.svg`、`paddle.png`）与旧 `public/icon.svg`。
- 清理 OpenAI 配置页中指向已失效 `pot-app.com` 的推荐卡片（失效链接与推广链接）。
- 清理 Rust 编译警告（未使用导入、未使用常量等）。

### P1：性能与体验

- **前端按窗口懒加载**：`src/App.jsx` 用 `React.lazy` + `Suspense` 按窗口（translate / screenshot / recognize / config）拆分代码。主包由单文件约 2.1 MB 拆为约 757 KB 入口 + 按需加载的分块（翻译窗口约 383 KB、设置窗口约 756 KB 等），各窗口不再加载无关界面代码。
- **裁剪并延迟加载语种检测模型**：`lingua` 语言数从 22 裁到 10，并改为首次检测时通过 `OnceCell` 初始化，不再在应用启动时预加载；`kit.exe` 体积由约 50.4 MB 降到约 35.5 MB。
- **本地代理自动探测**：未手动开启代理时，启动时自动探测本机常见代理端口（7897 / 7890 / 7891 / 10809 / 10808 / 1080），探测成功则为进程设置 `http_proxy` / `https_proxy` / `all_proxy`（可通过配置 `auto_proxy: false` 关闭；手动开启的代理配置优先）。
- 说明：Tauri v1 → v2 升级、翻译接口自动 fallback、TTS 连接复用等属于后续较大改造，本次未实施。

---

## 6.6 便携包与插件分发（0.1.0）

- 新增 `plugins/` 目录：随仓库/Release 分发免 Key 火山翻译插件与 OpenAI TTS 插件（`.kitext`，共几 KB）。
- 新增 `packaging/`：`README-FIRST.txt` 使用说明、`install-plugins.ps1` / `.bat` 一键安装 `plugins/*.kitext` 到 `%APPDATA%\com.pot-app.desktop\plugins`。
- GitHub Actions 新增「Package portable zip」步骤：自动把 `kit.exe` + 说明 + 安装脚本 + `plugins/*.kitext` 打成 `kit-<version>-windows-x64.zip`，随 GitHub Release 发布。
- 大体积离线插件 ECDICT（约 216MB 压缩包）与 Rapid OCR（约 70MB）不放入 Git 仓库或 Release 便携包；需要时单独获取 `.kitext` 后放入 `plugins/` 安装。
- 本地另生成含全部四个插件（加 ECDICT、Rapid OCR）的完整分享 zip：`D:\opencode_file\kit-package\dist\kit-0.1.0-windows-x64-full.zip`（约 303MB）与精简版 `kit-0.1.0-windows-x64-lite.zip`（约 20.5MB）。

---

## 7. 文件变更清单

### 新增

- `src-tauri/src/edge_drm.rs`、`src-tauri/src/edge_tts_backend.rs`
- `src/services/tts/edge_tts/`（`index.jsx`、`Config.jsx`、`info.ts`）
- `src/services/translate/ai_polish/`（`index.jsx`、`Config.jsx`、`info.ts`、`providers.js`）
- `public/logo/tts.svg`、`public/logo/ai_polish.svg`
- `docs/plugin-format.md`、`docs/kit-plugin.schema.json`、`tools/kit-plugin.py`（`.kitext` 插件格式与打包校验工具）
- `.github/workflows/build.yml`
- `icon-source.png`（1024×1024 图标源文件）
- `CHANGES.md`、`README.md`（kit 版说明）

### 删除

- `src/services/translate/{bing,bing_dict,yandex,transmart,ecdict,lingva}/`
- `src/services/tts/lingva/`
- `src/window/Updater/`、`src-tauri/src/updater.rs`、`updater/`
- `src/window/Config/pages/Backup/AliyunModal/`、`src/window/Config/pages/Backup/utils/aliyun.jsx`
- 旧 logo 与 `public/icon.svg`

### 主要修改

- `src-tauri/tauri.conf.json`、`src-tauri/Cargo.toml`、`src-tauri/Cargo.lock`、`package.json`
- `src-tauri/src/main.rs`、`config.rs`、`cmd.rs`、`tray.rs`、`window.rs`、`backup.rs`、`lang_detect.rs`
- `src/services/translate/index.jsx`、`src/services/tts/index.jsx`
- `src/utils/lang_detect.js`、`src/window/Config/pages/Translate/index.jsx`
- `src/window/Config/index.jsx`、`pages/About/index.jsx`、`pages/Backup/index.jsx`、`pages/Service/SelectPluginModal/index.jsx`、`pages/Service/Translate/index.jsx`、`pages/Service/Tts/index.jsx`
- `src/window/Translate/index.jsx`、`components/SourceArea/index.jsx`、`components/TargetArea/index.jsx`
- `src/i18n/locales/zh_CN.json`、`en_US.json`
- `src/App.jsx`（按窗口懒加载）
- 29 个 `src/services/**/Config.jsx`（文档链接替换）
- `src-tauri/icons/*`、`public/icon.png`、`index.html`、`daemon.html`

---

## 8. 已知限制与说明

- **未签名**：自编译的 `kit.exe` / 安装包没有代码签名，Windows SmartScreen 可能提示未知发布者。
- **备份**：仅支持 WebDAV 与本地；依赖 pot-app.com 接口的阿里云盘备份已移除。
- **官方更新**：已禁用，后续更新走 GitHub Releases；如需应用内自动更新，需要配置自己的 Tauri 签名密钥与更新源。
- **AI 文本润色**：需要使用者自行提供对应提供商的 API Key；不同提供商模型名称可能随官方更新变化，可在服务设置中直接修改模型名。
- **AI 翻译**：本次未新增；上游已内置的 OpenAI / Gemini / ChatGLM / Ollama 等服务仍保留，配置 Key 或本地模型后可用于翻译。
- **Tatoeba**：已从本机插件目录移除；源码中未内置该插件，因此仓库不再包含它。
- **旧插件格式**：`.potext` 与 `info.json` 不再被接受；已有插件需转换为 `.kitext` + `kit-plugin.json`（可用 `tools/kit-plugin.py pack` 打包）。
- **旧版 pot.exe**：本机仍保留在 `D:\Program Files\pot\`，但快捷方式和开机自启已指向 `D:\Program Files\kit\kit.exe`，请勿同时启动旧版（旧版会改写新配置）。
- **性能优化范围**：已做按窗口懒加载、语种模型裁剪与延迟初始化、自动代理探测；Tauri v2 升级与接口 fallback 尚未实施。

---

## 9. 许可与致谢

- 本项目基于 [pot-app/pot-desktop](https://github.com/pot-app/pot-desktop)，感谢原作者及社区贡献者。
- 遵循 **GNU General Public License v3.0** 发布；分发本软件或其修改版时请保留 `LICENSE` 与版权声明，并提供对应源代码。
- Edge 朗读令牌算法参考 [rany2/edge-tts](https://github.com/rany2/edge-tts)（GPL-3.0）。
