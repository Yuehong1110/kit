// AI 文本润色：主流提供商的预设配置
// protocol: openai / gemini
export const PROVIDERS = {
    openai: {
        label: 'OpenAI',
        protocol: 'openai',
        endpoint: 'https://api.openai.com/v1/chat/completions',
        model: 'gpt-4o-mini',
        needsKey: true,
    },
    volcengine: {
        label: '火山引擎（豆包）',
        protocol: 'openai',
        endpoint: 'https://ark.cn-beijing.volces.com/api/v3/chat/completions',
        model: 'doubao-seed-1-6-250615',
        needsKey: true,
    },
    baidu: {
        label: '百度文心（千帆）',
        protocol: 'openai',
        endpoint: 'https://qianfan.baidubce.com/v2/chat/completions',
        model: 'ernie-4.0-turbo-8k',
        needsKey: true,
    },
    tencent: {
        label: '腾讯混元',
        protocol: 'openai',
        endpoint: 'https://api.hunyuan.cloud.tencent.com/v1/chat/completions',
        model: 'hy4-flash',
        needsKey: true,
    },
    spark: {
        label: '讯飞星火',
        protocol: 'openai',
        endpoint: 'https://spark-api-open.xf-yun.com/v1/chat/completions',
        model: '4.0Ultra',
        needsKey: true,
    },
    deepseek: {
        label: 'DeepSeek',
        protocol: 'openai',
        endpoint: 'https://api.deepseek.com/chat/completions',
        model: 'deepseek-chat',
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
    kimicode: {
        label: 'Kimi Code（编程套餐）',
        protocol: 'openai',
        endpoint: 'https://api.kimi.com/coding/v1/chat/completions',
        model: 'kimi-for-coding',
        needsKey: true,
    },
    moonshot: {
        label: '月之暗面 Kimi（开放平台）',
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
