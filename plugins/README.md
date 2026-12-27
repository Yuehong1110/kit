# 随包插件（.kitext）

这里存放随 GitHub 源码 / 便携包一起分发的小体积插件包：

- `plugin.com.TechDecryptor.volcengine.kitext`：火山翻译（免 API Key）
- `plugin.com.pot-app.openai_tts.kitext`：OpenAI TTS 朗读（需要填自己的 API Key，可选）

大体积离线插件（ECDICT 离线词典约 216MB、Rapid OCR 约 70MB）超出 Git 仓库适宜体积，未放在本目录：
需要时可在本地重新打包后放进 `plugins/`，或联系维护者获取 `.kitext` 文件。

## 使用

- 直接运行便携包里的 `install-plugins.bat`（会把 `plugins/*.kitext` 安装到 `%APPDATA%\com.pot-app.desktop\plugins`）。
- 或在 kit 中打开 设置 → 服务设置 → 添加外部插件 → 安装外部插件，选择 `.kitext` 文件。

## 自行打包

插件目录需要包含 `kit-plugin.json`（`specVersion: 2`）与 `main.js`，目录名等于插件 `id`：

```powershell
python tools/kit-plugin.py validate <插件目录>
python tools/kit-plugin.py pack <插件目录> plugins/<插件id>.kitext
```
