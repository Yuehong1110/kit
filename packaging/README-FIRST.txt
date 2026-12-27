kit 使用说明（Windows x64 便携包）
================================

一、压缩包内容
- kit.exe：绿色便携版划词翻译 / 截图 OCR / Edge 朗读软件，无需安装。
- plugins/：随包附带的插件（.kitext 格式）：
  - plugin.com.TechDecryptor.volcengine.kitext  火山翻译（免 Key 翻译，强烈推荐）
  - plugin.com.pot-app.openai_tts.kitext        OpenAI TTS 朗读（需要自己的 API Key，可选）
- install-plugins.bat / install-plugins.ps1：一键安装插件的脚本
- LICENSE：GPL-3.0 许可证

二、运行要求
- Windows 10 / 11 64 位
- Microsoft Edge WebView2 运行时（Win11 和多数已更新的 Win10 自带；若双击没反应，请安装微软官网的 WebView2 Runtime）
- 程序未做代码签名，首次运行若提示“Windows 已保护你的电脑”，点“更多信息 → 仍要运行”。

三、首次使用
1. 解压整个文件夹后，双击 kit.exe。
2. 程序在右下角托盘区（可能藏在 ^ 里）出现白猫图标，并自动打开设置窗口；以后可左键单击托盘图标打开设置。
3. 程序首次启动会创建设置窗口，如果一个窗口都没有，请查看托盘图标。

四、安装随包插件（推荐一键安装）
方法 A（推荐）：双击 install-plugins.bat
  - 它会读取 plugins 里的 .kitext 清单并解压到：
    %APPDATA%\com.pot-app.desktop\plugins
  - 完成后启动 kit.exe，在 设置 → 服务设置 → 翻译 → 添加外部插件 里点“火山翻译”即可启用。
  - 只需要部分插件时，可先把不需要的 .kitext 移出 plugins 再运行 bat。
方法 B（手动）：设置 → 服务设置 → 添加外部插件 → 安装外部插件 → 选择 .kitext 文件。

五、可选的大体积离线插件（不在 GitHub 便携包中）
以下两个插件数据较大，没有放进 Git 仓库 / 便携 zip；需要时可把对应的 .kitext 放到 plugins 文件夹后运行 install-plugins.bat：
- ECDICT 离线英汉词典（约 216MB 压缩包，解压后约 800MB）：plugin.com.pot-app.ecdict.kitext
- Rapid OCR 离线文字识别（约 70MB）：plugin.com.pot-app.rapid.kitext

六、常用设置
- 翻译：服务设置 → 翻译 → 添加外部插件 → 火山翻译（免 Key，直接可用）。
  Google 翻译需要代理（本机有 7897/7890 等常见代理端口会自动识别）。
- 词典：ECDICT 安装后在服务设置 → 翻译 → 添加外部插件 → 选择 ECDICT。
- OCR：系统 OCR 默认可用；Rapid OCR 安装后在服务设置 → 文字识别 → 添加外部插件 → 选择 Rapid OCR。
- 朗读：内置 Edge 朗读（免 Key），默认已启用；点击原文/译文旁的喇叭即可。
- AI 文本润色：左侧菜单“AI 文本润色”，填自己的 API Key，按翻译窗口目标语言翻译并润色。

七、卸载 / 清理
- 删除 kit.exe 所在文件夹即可（绿色版）；配置和历史在 %APPDATA%\com.pot-app.desktop、缓存/WebView 在 %LOCALAPPDATA%\com.pot-app.desktop，如需彻底清除可一并删除。

八、开源与许可
- 项目主页：https://github.com/Yuehong1110/kit
- 基于 pot-app/pot-desktop 修改，遵循 GPL-3.0（见 LICENSE）。
