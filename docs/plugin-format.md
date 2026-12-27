# kit 插件格式 `.kitext`（v2）

kit 使用自己的插件格式 **`.kitext`**，不再使用原版 Pot 的 `.potext` 扩展名和 `info.json` 清单。

`.kitext` 是一个 ZIP 压缩包（扩展名为 `.kitext`），安装后解压到：

```text
%APPDATA%\com.pot-app.desktop\plugins\<类型>\<插件id>\
```

## 目录结构

```text
plugin.com.example.foo.kitext    (ZIP)
├── kit-plugin.json              # 必需：插件清单（specVersion = 2）
├── main.js                      # 必需：插件入口
├── icon.svg / icon.png          # 可选：清单 icon 字段引用的图标
└── ...                          # 插件自带的其他资源（数据库、模型等）
```

- 压缩包文件名（去掉 `.kitext`）必须等于清单里的 `id`，且以 `plugin` 开头。
- 清单文件固定为 `kit-plugin.json`，必须是 UTF-8 JSON。
- 新安装只接受 `.kitext`，旧 `.potext` 会被拒绝。

## 清单 `kit-plugin.json`

```json
{
  "specVersion": 2,
  "id": "plugin.com.example.foo",
  "plugin_type": "translate",
  "version": "1.0.0",
  "display": "示例翻译",
  "icon": "icon.svg",
  "homepage": "https://github.com/example/foo",
  "needs": [
    { "key": "apiKey", "display": "API Key", "type": "input" }
  ],
  "language": { "auto": "auto", "zh_cn": "zh", "en": "en" }
}
```

| 字段 | 必需 | 说明 |
|---|---|---|
| `specVersion` | 是 | 固定为 `2`，与 `.kitext` 格式版本对应 |
| `id` | 是 | 插件唯一 ID，须与文件名一致，以 `plugin` 开头 |
| `plugin_type` | 是 | `translate` / `recognize` / `tts` / `collection` |
| `display` | 是 | 界面显示名称 |
| `version` | 否 | 插件版本号，默认 `1.0.0` |
| `icon` | 否 | 图标文件名（相对插件目录） |
| `homepage` | 否 | 插件主页 |
| `needs` | 否 | 配置表单项（`key` / `display` / `type` / `options` 等，同原版） |
| `language` | 否 | 支持的语言映射（同原版） |

## 入口 `main.js`

沿用 Pot 3.x JS 插件 API，由宿主注入 `options.utils`（`tauriFetch`、`http`、`Database`、`run`、`CryptoJS`、`cacheDir`、`pluginDir`、`osType`、`readTextFile`、`readBinaryFile`）：

- translate：`async function translate(text, from, to, options)`
- recognize：`async function recognize(base64, lang, options)`
- tts：`async function tts(text, lang, options)`
- collection：对应收藏函数

`options.utils.tauriFetch` 即可发 HTTP 请求；具体写法可参考项目内置服务与现有插件。

## 工具

```powershell
python tools/kit-plugin.py validate <插件目录>
python tools/kit-plugin.py pack <插件目录> [输出.kitext]
python tools/kit-plugin.py unpack <文件.kitext> <目标目录>
```

`pack` 会先校验清单与必需文件，再把目录内容打包为 `.kitext`（清单位于压缩包根目录）。

## 安全说明（当前阶段）

- 本格式 v2 统一了扩展名、清单文件名与字段校验，但 JS 执行目前仍沿用原版加载方式（`main.js` 在 WebView 内运行并注入宿主能力）。
- **只安装可信来源的 `.kitext`**。
- 后续如需能力沙箱（权限声明、网络域名白名单、超时限制、签名校验），会在 `kit-plugin.json` 中向后兼容地增加字段（如 `permissions`、`signature`），不改变 `.kitext` 打包结构。

JSON Schema 见 [`docs/kit-plugin.schema.json`](kit-plugin.schema.json)。
