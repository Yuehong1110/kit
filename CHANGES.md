# kit 相对原版 Pot 的全部改动

本文档记录 **kit**（个人自维护版）基于 [pot-app/pot-desktop](https://github.com/pot-app/pot-desktop) 所做的全部修改。
上游仓库已归档，最后一个版本为 `3.0.7`（2025-05），本项目基于其 `master` 分支最新提交 `594d32e` 修改，版本号标记为 `3.0.7-kit.1`。

- 许可证：**GPL-3.0**（沿用上游，见 `LICENSE`）
- 应用标识（bundle identifier）：仍为 `com.pot-app.desktop`，用于兼容已有配置、历史记录和本地插件
- 平台：Windows x64（代码仍保留上游跨平台结构）

---

## 1. 品牌与界面

| 项目 | 原版 | kit |
|---|---|---|
| 应用名 / 可执行文件 | Pot / `pot.exe` | kit / `kit.exe` |
| 版本号 | `3.0.7` | `3.0.7-kit.1` |
| 窗口标题（`index.html`、`daemon.html`） | Pot | kit |
| 托盘悬停提示 | `pot {version}` | `kit {version}` |
| 图标 | 原版渐变「文/A」图标 | 白猫拿着「A⇄文」气泡的新图标（全套 `.ico` / `.icns` / PNG / StoreLogo） |
| 设置窗口侧栏顶部图标 | 引用旧 `icon.svg`，60px | 改为引用 `icon.png`，放大到 100px |
| 「关于」页面 | 官网、GitHub、反馈、QQ/Telegram 群、检查更新等入口 | 精简为版本号、说明文字、查看日志目录、查看配置目录 |

图标源文件保存在仓库根目录 `icon-source.png`（1024×1024，透明背景）；需要重新生成图标时执行：

```powershell
npx tauri icon icon-source.png
Copy-Item src-tauri/icons/icon.png public/icon.png
```

---

## 2. 移除失效或无效的服务

以下服务经 2026-12-26 实测已不可用或没有实际效果，已从源码中删除（包括服务目录、注册导出、`config.rs` 内置白名单和前端默认列表）：

| 服务 | 类型 | 移除原因 |
|---|---|---|
| 腾讯交互翻译 `transmart` | 内置翻译 | 官方公告于 2026-11-24 正式停服，接口连接超时 |
| `bing` | 内置翻译 | 鉴权接口 `edge.microsoft.com/translate/auth` 返回 404 |
| `bing_dict` | 内置词典 | 接口返回 403 `Access disabled`；历史记录中 76 次全部是原文回显 |
| `yandex` | 内置翻译 | 接口返回 410 Gone |
| `lingva` | 内置翻译 | `lingva.pot-app.com` 域名无法解析 |
| `ecdict`（在线版） | 内置翻译 | `pot-app.com/api/dict` 返回 404；离线查词由 ECDICT 本地插件提供 |
| `lingva_tts` | 内置 TTS | `lingva.pot-app.com` 域名无法解析 |

其他清理：

- **Tatoeba 例句插件**（`plugin.com.pot-app.tatoeba`）：只做例句精确搜索，不翻译任意文本，命中率低，已从本机卸载，不再随附。
- **语种检测引擎 `bing` / `yandex`**：二者底层接口同样已失效（`bing` 检测失败会固定返回 `en`，导致中译英方向判断错误）。已从 `src/utils/lang_detect.js` 和设置页下拉框中移除，默认改为本地离线检测 `local`（Rust 侧 `lingua`）。

移除后保留的内置翻译服务：`google`、`cambridge_dict`、`deepl`、`alibaba`、`baidu`、`baidu_field`、`caiyun`、`chatglm`、`geminipro`、`niutrans`、`ollama`、`openai`、`tencent`、`volcengine`（API Key 版）、`youdao`。

移除后仍可用的免 Key 能力：**火山翻译插件**（`plugin.com.TechDecryptor.volcengine`，本机主力）、**Google 翻译**（配置代理后稳定可用）、**Cambridge 词典**（仅英文单词→中文）、**ECDICT 离线词典插件**、**系统 OCR**、**Tesseract**、**Edge 朗读**（新增）。

---

## 3. 新增内置 Edge 朗读（恢复 TTS）

原版免 Key 的 `lingva_tts` 失效后，朗读功能改用微软 Edge 朗读服务实现，**无需 API Key**，支持长文本自动分段。

### Rust 后端

- `src-tauri/src/edge_drm.rs`
  - 移植 edge-tts 7.x 的 `Sec-MS-GEC v2` 令牌算法（自定义 SHA-256 + CS64 摘要、Windows 文件时间 5 分钟窗口）。
  - 已与 edge-tts 7.4.2 对拍，同一时间戳生成的令牌完全一致。
- `src-tauri/src/edge_tts_backend.rs`
  - 使用 `tungstenite` 通过 WSS 连接 Edge 朗读服务，发送 `speech.config` 与 SSML，解析二进制音频帧并拼接 MP3。
  - 新增 Tauri 命令 `edge_tts(text, voice) -> base64 MP3`。
  - 长文本按约 800 字符分段（优先在空格/标点处切分）后依次合成并拼接。

### 前端服务

- 新增 `src/services/tts/edge_tts/`（`index.jsx`、`Config.jsx`、`info.ts`），在 `src/services/tts/index.jsx` 注册为内置服务 `edge_tts`。
- 语言与声音映射覆盖中文（简/繁/粤）、英语、日语、韩语、法语、西班牙语、俄语、德语、意大利语、土耳其语、葡萄牙语、越南语、印尼语、泰语、马来语、阿拉伯语、印地语、乌克兰语、挪威语、瑞典语、波兰语、荷兰语、波斯语、高棉语、蒙古语、希伯来语。
- 新增图标 `public/logo/tts.svg` 及中英文界面文案（`services.tts.edge_tts.title` / `desc`）。
- 在 TTS 设置页可添加/编辑该服务并测试朗读。

### 实测结果

- 中文 `zh-CN-XiaoxiaoNeural`：生成 13,392 字节 MP3，文件头 `FF F3 64 C4`
- 英文 `en-US-AriaNeural`：生成 17,280 字节 MP3，与官方 edge-tts 输出大小一致

---

## 4. 配置自动迁移（老用户无需手动重配）

`src-tauri/src/config.rs` 在启动时执行 `check_service_available()`，新增：

1. `translate_detect_engine` 为 `bing` 或 `yandex` 时，自动改为 `local`。
2. `tts_service_list` 中包含旧 `lingva_tts` 时，自动替换为 `edge_tts`。
3. 原有的可用性清理继续生效：已删除的内置服务和已卸载的本地插件会自动从 `translate_service_list` 中移除。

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
- `src-tauri/src/main.rs`：移除 `mod updater;` 启动时不再调用 `check_update`；`Cargo.toml` 中移除 tauri 的 `updater` feature。
- 「关于」页移除检查更新按钮和所有依赖 `pot-app.com` 的入口。
- 29 个服务配置页中的帮助/文档链接，由已下线的 `https://pot-app.com/docs/api/...html` 改为 `https://github.com/pot-app/pot-docs/blob/main/vitepress/docs/api/....md`（缺失的 gemini/ollama 指向文档目录）。
- 「查看插件列表」入口由 `http://pot-app.com/plugin.html` 改为 `https://github.com/pot-app/pot-app-plugin-list`。

---

## 6. 构建与依赖改动

- `src-tauri/tauri.conf.json`：`beforeDevCommand` / `beforeBuildCommand` 由 `pnpm` 改为 `npm run`，Windows 未全局安装 pnpm 也能构建。
- `package.json`：`name = "kit"`，`version = "3.0.7-kit.1"`。
- `src-tauri/Cargo.toml`：
  - `name = "kit"`，`version = "3.0.7"`，更新 description
  - 移除 `tauri` 的 `updater` feature
  - 新增 `rand = "0.8"`、`tungstenite = { version = "0.21", features = ["native-tls", "url"] }`
- `src-tauri/Cargo.lock` 随依赖更新。

### 构建命令

```powershell
npm install
npx tauri build --bundles none   # 仅生成 src-tauri/target/release/kit.exe
# 需要安装包时：
npx tauri build                  # 额外生成 NSIS / MSI 安装包到 src-tauri/target/release/bundle/
```

> 本机 crates.io 直连较慢，构建时临时使用过 `.cargo/config.toml` 指向 `rsproxy.cn` 镜像；该文件仅本地使用，未提交到仓库。如需镜像可自行添加：
>
> ```toml
> [source.crates-io]
> replace-with = "rsproxy-sparse"
> [source.rsproxy-sparse]
> registry = "sparse+https://rsproxy.cn/index/"
> ```

---

## 7. 文件变更清单

### 新增

- `src-tauri/src/edge_drm.rs`、`src-tauri/src/edge_tts_backend.rs`
- `src/services/tts/edge_tts/`（`index.jsx`、`Config.jsx`、`info.ts`）
- `public/logo/tts.svg`
- `icon-source.png`（1024×1024 图标源文件）
- `CHANGES.md`、`README.md`（kit 版说明）

### 删除

- `src/services/translate/{bing,bing_dict,yandex,transmart,ecdict,lingva}/`
- `src/services/tts/lingva/`

### 主要修改

- `src-tauri/tauri.conf.json`、`src-tauri/Cargo.toml`、`src-tauri/Cargo.lock`、`package.json`
- `src-tauri/src/main.rs`、`config.rs`、`tray.rs`（移除 updater / 新增 `edge_tts` 命令 / 配置迁移 / 托盘名）
- `src/services/translate/index.jsx`、`src/services/tts/index.jsx`
- `src/utils/lang_detect.js`、`src/window/Config/pages/Translate/index.jsx`
- `src/window/Config/index.jsx`、`pages/About/index.jsx`、`pages/Service/SelectPluginModal/index.jsx`、`pages/Service/Translate/index.jsx`、`pages/Service/Tts/index.jsx`
- `src/window/Translate/index.jsx`、`components/SourceArea/index.jsx`、`components/TargetArea/index.jsx`
- `src/i18n/locales/zh_CN.json`、`en_US.json`
- 29 个 `src/services/**/Config.jsx`（文档链接替换）
- `src-tauri/icons/*`、`public/icon.png`、`index.html`、`daemon.html`

---

## 8. 已知限制与说明

- **未签名**：自编译的 `kit.exe` / 安装包没有代码签名，Windows SmartScreen 可能提示未知发布者。
- **阿里云盘备份**：设置页仍保留入口，但其 token 交换仍请求 `pot-app.com/api/ali_access_token`，官方接口已不可靠；本地/WebDAV 备份不受影响。
- **OpenAI 配置页**：仍保留一个指向 `pot-app.com/ads/aihubmix.html` 的外链（仅外链，不影响功能）。
- **官方更新**：已禁用，后续更新需自行重新编译发布（如需自动更新，可把源码推到自己的 GitHub 仓库后重新配置 updater）。
- **AI 翻译/润色**：未新增；上游已内置的 OpenAI / Gemini / ChatGLM / Ollama 等服务仍保留，配置 Key 或本地模型后可用。
- **Tatoeba**：已从本机插件目录移除；源码中未内置该插件，因此仓库不再包含它。
- **旧版 pot.exe**：本机仍保留在 `D:\Program Files\pot\`，但快捷方式和开机自启已指向 `D:\Program Files\kit\kit.exe`，请勿同时启动旧版（旧版会改写新配置）。

---

## 9. 许可与致谢

- 本项目基于 [pot-app/pot-desktop](https://github.com/pot-app/pot-desktop)，感谢原作者及社区贡献者。
- 遵循 **GNU General Public License v3.0** 发布；分发本软件或其修改版时请保留 `LICENSE` 与版权声明，并提供对应源代码。
- Edge 朗读令牌算法参考 [rany2/edge-tts](https://github.com/rany2/edge-tts)（GPL-3.0）。
