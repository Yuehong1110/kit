import { invoke } from '@tauri-apps/api';

function base64ToUint8Array(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
}

// 使用 Rust 后端通过 Edge 朗读服务（edge-tts 协议）合成 MP3，无需 API Key。
export async function tts(text, voice, _options = {}) {
    if (!text || !text.trim()) {
        throw '文本为空，无法朗读';
    }
    const base64 = await invoke('edge_tts', {
        text: text.trim(),
        voice: voice,
    });
    const bytes = base64ToUint8Array(base64);
    return bytes.buffer;
}

export * from './Config';
export * from './info';
