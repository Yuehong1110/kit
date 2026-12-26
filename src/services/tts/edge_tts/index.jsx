import { invoke } from '@tauri-apps/api';

function base64ToUint8Array(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
}

// ?? Rust ???? Edge ?????edge-tts ????? MP3??? API Key?
export async function tts(text, voice, _options = {}) {
    if (!text || !text.trim()) {
        throw '?????????';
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
