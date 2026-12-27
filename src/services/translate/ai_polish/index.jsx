import { fetch, Body } from '@tauri-apps/api/http';

import { DEFAULT_PROVIDER, PROVIDERS } from './providers';

const SYSTEM_PROMPT =
    'You are a professional text editor and writing assistant. Polish the following text to improve its grammar, clarity, fluency and naturalness, while preserving the original meaning, tone and language. Do not translate it into another language. Reply with ONLY the polished text, without explanations, comments, quotation marks or markdown code fences.';

const LANGUAGE_NAMES = {
    zh_cn: 'Simplified Chinese (简体中文)',
    zh_tw: 'Traditional Chinese (繁體中文)',
    yue: 'Cantonese (粵語)',
    en: 'English',
    ja: 'Japanese (日本語)',
    ko: 'Korean (한국어)',
    fr: 'French (Français)',
    es: 'Spanish (Español)',
    ru: 'Russian (Русский)',
    de: 'German (Deutsch)',
    it: 'Italian (Italiano)',
    tr: 'Turkish (Türkçe)',
    pt_pt: 'Portuguese (Português)',
    pt_br: 'Brazilian Portuguese (Português do Brasil)',
    vi: 'Vietnamese (Tiếng Việt)',
    id: 'Indonesian (Bahasa Indonesia)',
    th: 'Thai (ไทย)',
    ms: 'Malay (Bahasa Melayu)',
    ar: 'Arabic (العربية)',
    hi: 'Hindi (हिन्दी)',
    mn_cy: 'Mongolian (Монгол)',
    km: 'Khmer (ខ្មែរ)',
    nb_no: 'Norwegian Bokmål',
    nn_no: 'Norwegian Nynorsk',
    fa: 'Persian (فارسی)',
    sv: 'Swedish (Svenska)',
    pl: 'Polish (Polski)',
    nl: 'Dutch (Nederlands)',
    uk: 'Ukrainian (Українська)',
    he: 'Hebrew (עברית)',
};

function buildSystemPrompt(instruction, from, to) {
    const extra = (instruction || '').trim();
    const extraLine = extra ? `\nAdditional requirement from the user: ${extra}` : '';
    const toName = LANGUAGE_NAMES[to];
    // 目标语言未指定、或源语言与目标语言明确相同：只润色，不翻译
    if (!toName || to === 'auto' || (from && from !== 'auto' && from === to)) {
        return SYSTEM_PROMPT + extraLine;
    }
    return (
        `You are a professional translator and editor. Translate the user's text into ${toName}, then polish the translation so that it reads naturally, fluently, accurately and idiomatically in ${toName}. Preserve the original meaning and tone. Reply with ONLY the final translated and polished text in ${toName}, without explanations, comments, quotation marks or markdown code fences.` +
        extraLine
    );
}

function cleanOutput(text) {
    let out = String(text ?? '').trim();
    // 去掉部分模型习惯性输出的 markdown 代码块包裹
    const fence = out.match(/^```[a-zA-Z]*\s*\n?([\s\S]*?)\n?```$/);
    if (fence) {
        out = fence[1].trim();
    }
    return out.trim();
}

function httpError(res) {
    let detail = '';
    try {
        detail = JSON.stringify(res.data);
    } catch {
        detail = String(res.data ?? '');
    }
    if (detail.length > 600) {
        detail = detail.slice(0, 600) + '...';
    }
    return `Http Request Error\nHttp Status: ${res.status}\n${detail}`;
}

// 兼容用户只填 Base URL（如 https://api.moonshot.cn/v1 或 https://api.kimi.com/coding/v1）与完整 Chat Completions 地址两种情况
function normalizeOpenAIEndpoint(endpoint) {
    const trimmed = endpoint.trim();
    const q = trimmed.indexOf('?');
    const base = (q === -1 ? trimmed : trimmed.slice(0, q)).replace(/\/+$/, '');
    const query = q === -1 ? '' : trimmed.slice(q);
    const path = /\/chat\/completions$/i.test(base) ? base : `${base}/chat/completions`;
    return path + query;
}

function extractOpenAIContent(message) {
    const content = message?.content;
    if (typeof content === 'string') {
        return content;
    }
    if (Array.isArray(content)) {
        return content
            .map((part) => (typeof part === 'string' ? part : part?.text ?? ''))
            .join('');
    }
    return '';
}

async function requestOpenAI(endpoint, apiKey, model, system, text) {
    const url = normalizeOpenAIEndpoint(endpoint);
    const headers = { 'Content-Type': 'application/json' };
    if (apiKey) {
        headers['Authorization'] = `Bearer ${apiKey}`;
    }
    const res = await fetch(url, {
        method: 'POST',
        headers,
        body: Body.json({
            model,
            messages: [
                { role: 'system', content: system },
                { role: 'user', content: text },
            ],
            stream: false,
        }),
    });
    if (!res.ok) {
        throw httpError(res);
    }
    const content = extractOpenAIContent(res.data?.choices?.[0]?.message);
    if (!content) {
        throw JSON.stringify(res.data);
    }
    return content;
}

async function requestGemini(endpoint, apiKey, model, system, text) {
    let base = endpoint.replace(/\/+$/, '');
    let url;
    if (base.includes(':generateContent')) {
        url = base;
    } else {
        url = `${base}/${encodeURIComponent(model)}:generateContent`;
    }
    url += `${url.includes('?') ? '&' : '?'}key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: Body.json({
            systemInstruction: { parts: [{ text: system }] },
            contents: [{ role: 'user', parts: [{ text }] }],
            generationConfig: { maxOutputTokens: 2048 },
        }),
    });
    if (!res.ok) {
        throw httpError(res);
    }
    const parts = res.data?.candidates?.[0]?.content?.parts;
    if (!Array.isArray(parts)) {
        throw JSON.stringify(res.data);
    }
    // Gemini 思考模型会返回 thought=true 的思考片段，只取正式回答
    return parts
        .filter((p) => p && p.thought !== true && typeof p.text === 'string')
        .map((p) => p.text)
        .join('');
}

export async function translate(text, from, to, options) {
    const { config = {} } = options || {};
    const provider = config.provider || DEFAULT_PROVIDER;
    const preset = PROVIDERS[provider] || PROVIDERS.custom;

    const endpoint = (config.requestPath || preset.endpoint || '').trim();
    const model = (config.model || preset.model || '').trim();
    const apiKey = (config.apiKey || '').trim();

    if (!text || !text.trim()) {
        throw '文本为空，无需润色';
    }
    if (!endpoint) {
        throw '请先在服务设置中填写 API 请求地址';
    }
    if (!/^https?:\/\/.+/i.test(endpoint)) {
        throw 'API 请求地址需要以 http:// 或 https:// 开头';
    }
    if (!model) {
        throw '请先在服务设置中填写模型名称';
    }
    if (preset.needsKey && !apiKey) {
        throw `请先在服务设置中填写 ${preset.label} 的 API Key`;
    }

    const system = buildSystemPrompt(config.instruction, from, to);
    let raw;
    if (preset.protocol === 'gemini') {
        raw = await requestGemini(endpoint, apiKey, model, system, text);
    } else {
        raw = await requestOpenAI(endpoint, apiKey, model, system, text);
    }
    const result = cleanOutput(raw);
    if (!result) {
        throw 'AI 返回内容为空';
    }
    return result;
}

export * from './Config';
export * from './info';
