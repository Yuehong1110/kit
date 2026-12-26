// AI 文本润色：主流提供商的预设配置
// protocol: openai / anthropic / gemini
export const PROVIDERS = {
    openai: {
        label: 'OpenAI',
        protocol: 'openai',
        endpoint: 'https://api.openai.com/v1/chat/completions',
        model: 'gpt-4o-mini',
        needsKey: true,
    },
    deepseek: {
        label: 'DeepSeek',
        protocol: 'openai',
        endpoint: 'https://api.deepseek.com/chat/completions',
        model: 'deepseek-chat',
        needsKey: true,
    },
    anthropic: {
        label: 'Anthropic Claude',
        protocol: 'anthropic',
        endpoint: 'https://api.anthropic.com/v1/messages',
        model: 'claude-3-5-haiku-latest',
        needsKey: true,
    },
    gemini: {
        label: 'Google Gemini',
        protocol: 'gemini',
        endpoint: 'https://generativelanguage.googleapis.com/v1beta/models',
        model: 'gemini-2.5-flash',
        needsKey: true,
    },
    qwen: {
        label: '通义千问（阿里云百炼）',
        protocol: 'openai',
        endpoint: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
        model: 'qwen-plus',
        needsKey: true,
    },
    glm: {
        label: '智谱 GLM',
        protocol: 'openai',
        endpoint: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
        model: 'glm-4-flash',
        needsKey: true,
    },
    moonshot: {
        label: '月之暗面 Kimi',
        protocol: 'openai',
        endpoint: 'https://api.moonshot.cn/v1/chat/completions',
        model: 'moonshot-v1-8k',
        needsKey: true,
    },
    openrouter: {
        label: 'OpenRouter',
        protocol: 'openai',
        endpoint: 'https://openrouter.ai/api/v1/chat/completions',
        model: 'openai/gpt-4o-mini',
        needsKey: true,
    },
    ollama: {
        label: 'Ollama（本地）',
        protocol: 'openai',
        endpoint: 'http://localhost:11434/v1/chat/completions',
        model: 'llama3.1',
        needsKey: false,
    },
    custom: {
        label: '自定义（OpenAI 兼容）',
        protocol: 'openai',
        endpoint: '',
        model: '',
        needsKey: false,
    },
};

export const DEFAULT_PROVIDER = 'openai';
