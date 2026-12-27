#!/usr/bin/env python3
"""kit .kitext 插件打包/校验/解包工具（仅用 Python 标准库）。

用法:
  python tools/kit-plugin.py validate <插件目录>
  python tools/kit-plugin.py pack <插件目录> [输出.kitext]
  python tools/kit-plugin.py unpack <文件.kitext> <目标目录>
"""
import json
import os
import sys
import zipfile

MANIFEST = "kit-plugin.json"
TYPES = {"translate", "recognize", "tts", "collection"}


def fail(msg):
    print("ERROR:", msg, file=sys.stderr)
    sys.exit(1)


def validate_dir(d):
    manifest_path = os.path.join(d, MANIFEST)
    if not os.path.isfile(manifest_path):
        fail(f"缺少 {MANIFEST}")
    try:
        with open(manifest_path, encoding="utf-8") as f:
            m = json.load(f)
    except Exception as e:
        fail(f"{MANIFEST} 不是合法 JSON: {e}")
    if m.get("specVersion") != 2:
        fail("specVersion 必须为 2")
    pid = m.get("id")
    if not isinstance(pid, str) or not pid.startswith("plugin"):
        fail("id 必须是以 plugin 开头的字符串")
    if os.path.basename(os.path.abspath(d)) != pid:
        fail(f"目录名必须等于 id（{pid}）")
    if m.get("plugin_type") not in TYPES:
        fail("plugin_type 必须是 translate/recognize/tts/collection 之一")
    if not isinstance(m.get("display"), str) or not m["display"].strip():
        fail("缺少 display")
    if not os.path.isfile(os.path.join(d, "main.js")):
        fail("缺少 main.js")
    icon = m.get("icon")
    if icon and not os.path.isfile(os.path.join(d, icon)):
        fail(f"清单中的图标文件不存在: {icon}")
    return m


def pack(src, out=None):
    src = os.path.abspath(src)
    m = validate_dir(src)
    out = os.path.abspath(out or (m["id"] + ".kitext"))
    if os.path.exists(out):
        os.remove(out)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for dp, dn, fn in os.walk(src):
            for f in fn:
                full = os.path.join(dp, f)
                z.write(full, os.path.relpath(full, src))
    print("packed:", out)
    return out


def unpack(src, dst):
    with zipfile.ZipFile(src) as z:
        names = z.namelist()
        if MANIFEST not in names:
            fail(f"压缩包根目录缺少 {MANIFEST}")
        if "main.js" not in names:
            fail("压缩包根目录缺少 main.js")
        z.extractall(dst)
    m = validate_dir(dst)
    print("unpacked:", dst, "id:", m["id"], "type:", m["plugin_type"])


def main():
    args = sys.argv[1:]
    if len(args) < 2:
        fail("用法: validate <dir> | pack <dir> [out] | unpack <file> <dir>")
    cmd = args[0]
    if cmd == "validate":
        m = validate_dir(args[1])
        print("OK:", m["id"], m["plugin_type"], m.get("version", "1.0.0"))
    elif cmd == "pack":
        pack(args[1], args[2] if len(args) > 2 else None)
    elif cmd == "unpack":
        if len(args) < 3:
            fail("需要目标目录")
        unpack(args[1], args[2])
    else:
        fail("未知命令")


if __name__ == "__main__":
    main()
