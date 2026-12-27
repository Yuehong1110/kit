<p align="center">
  <img src="public/icon.png" width="140" alt="kit icon" />
</p>

# kit

一个基于 [Pot](https://github.com/pot-app/pot-desktop) 的个人自维护版跨平台划词翻译与 OCR 工具。

上游 Pot 已经归档停止维护，kit 在保留原版核心体验与插件机制的基础上：

- 清理了已停服或失效的翻译/词典/朗读服务
- 内置了免 API Key 的 **Edge 朗读（TTS）**
- 新增 **AI 文本润色**：支持 OpenAI、火山引擎（豆包）、百度文心、腾讯混元、讯飞星火、DeepSeek、Gemini、通义千问、智谱 GLM、Kimi（开放平台 / Kimi Code）、OpenRouter、Ollama 与自定义接口，使用你自己的 API Key
- 前端按窗口懒加载、语种检测模型裁剪、本地代理自动探测，exe 体积约 35.5 MB
- GitHub Actions 自动构建测试与 Release 发布
- 禁用了依赖原作者的更新检查与失效链接
- 更换了名称、图标与设置页界面

> 版本：`0.1.0`　|　许可证：GPL-3.0　|　平台：Windows x64（源码保留跨平台结构）

## 文档

- **[CHANGES.md](CHANGES.md)**：相对原版 Pot 的全部改动清单、移除原因、配置迁移与已知限制
- [docs/upstream/](docs/upstream/)：上游原版 README 存档

## 主要功能

- 划词翻译、输入翻译、截图 OCR、全局快捷键、剪贴板监听、历史记录
- 翻译：内置 Google、Cambridge、DeepL、百度、阿里、腾讯云、OpenAI、Gemini、ChatGLM、Ollama 等服务；支持自有插件格式 **`.kitext`**（火山翻译免 Key 插件、ECDICT 离线词典插件；详见 [docs/plugin-format.md](docs/plugin-format.md)）
- OCR：Windows 系统 OCR、Tesseract，以及 Rapid OCR 等插件
- TTS：内置 `edge_tts`（免 Key，支持中/英/日/韩等多语言）
- AI 润色：内置 `ai_polish` 服务，自定义 API Key 与模型，支持多家主流 AI 提供商
- 生词本：Anki、欧陆词典
- 备份：本地、WebDAV

## 下载与分享

GitHub Releases 每个版本提供：

- `kit-<版本>-windows-x64.zip`：推荐给朋友的便携包，包含 `kit.exe`、使用说明、一键安装插件脚本及免 Key 火山翻译插件（`plugins/` 里）
- `kit.exe`：单文件便携版
- `kit_<版本>_x64-setup.exe`：NSIS 安装包

> 大体积离线插件 ECDICT（约 216MB 压缩包 / 800MB 数据）与 Rapid OCR（约 70MB）不适合放进 Git 仓库和 GitHub 便携包；需要时可单独获取对应 `.kitext` 放入 `plugins/` 文件夹，再运行 `install-plugins.bat` 安装。

## 构建

环境要求：Node.js 20/22、Rust（MSVC 工具链）、Visual Studio C++ 生成工具、WebView2。

```powershell
npm install
npx tauri build --bundles none   # 仅生成 src-tauri/target/release/kit.exe
npx tauri build                  # 生成 exe 与安装包（src-tauri/target/release/bundle/）
```

图标源文件为根目录 `icon-source.png`，重新生成全套图标：

```powershell
npx tauri icon icon-source.png
Copy-Item src-tauri/icons/icon.png public/icon.png
```

## 许可证

GPL-3.0，详见 [LICENSE](LICENSE)。本项目基于 [pot-app/pot-desktop](https://github.com/pot-app/pot-desktop) 修改，原版权归原作者所有。
