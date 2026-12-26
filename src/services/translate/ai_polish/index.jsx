import { fetch, Body } from '@tauri-apps/api/http';

import { DEFAULT_PROVIDER, PROVIDERS } from './providers';

const SYSTEM_PROMPT =
    'You are a professional text editor and writing assistant. Polish the following text to improve its grammar, clarity, fluency and naturalness, while preserving the original meaning, tone and language. Do not translate it into another language. Reply with ONLY the polished text, without explanations, comments, quotation marks or markdown code fences.';

function buildSystemPrompt(instruction) {
    const extra = (instruction || '').trim();
    return extra ? `${SYSTEM_PROMPT}\nAdditional requirement from the user: ${extra}` : SYSTEM_PROMPT;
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

async function requestOpenAI(endpoint, apiKey, model, system, text) {
    const headers = { 'Content-Type': 'application/json' };
    if (apiKey) {
        headers['Authorization'] = `Bearer ${apiKey}`;
    }
    const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: Body.json({
            model,
            messages: [
                { role: 'system', content: system },
                { role: 'user', content: text },
            ],
            temperature: 0.3,
            stream: false,
        }),
    });
    if (!res.ok) {
        throw httpError(res);
    }
    const content = res.data?.choices?.[0]?.message?.content;
    if (!content) {
        throw JSON.stringify(res.data);
    }
    return content;
}

async function requestAnthropic(endpoint, apiKey, model, system, text) {
    const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
        },
        body: Body.json({
            model,
            max_tokens: 2048,
            temperature: 0.3,
            system,
            messages: [{ role: 'user', content: text }],
        }),
    });
    if (!res.ok) {
        throw httpError(res);
    }
    const blocks = res.data?.content;
    if (!Array.isArray(blocks)) {
        throw JSON.stringify(res.data);
    }
    return blocks
        .filter((b) => b?.type === 'text')
        .map((b) => b.text)
        .join('');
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
            generationConfig: { temperature: 0.3, maxOutputTokens: 2048 },
        }),
    });
    if (!res.ok) {
        throw httpError(res);
    }
    const parts = res.data?.candidates?.[0]?.content?.parts;
    if (!Array.isArray(parts)) {
        throw JSON.stringify(res.data);
    }
    return parts.map((p) => p?.text ?? '').join('');
}

export async function translate(text, _from, _to, options) {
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

    const system = buildSystemPrompt(config.instruction);
    let raw;
    if (preset.protocol === 'anthropic') {
        raw = await requestAnthropic(endpoint, apiKey, model, system, text);
    } else if (preset.protocol === 'gemini') {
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
