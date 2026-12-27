import { Button, Card, CardBody, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger, Input, Textarea } from '@nextui-org/react';
import { useTranslation } from 'react-i18next';
import toast, { Toaster } from 'react-hot-toast';
import React, { useEffect, useRef, useState } from 'react';

import { DEFAULT_PROVIDER, PROVIDERS } from '../../../../services/translate/ai_polish/providers';
import { translate } from '../../../../services/translate/ai_polish';
import { getServiceName, INSTANCE_NAME_CONFIG_KEY } from '../../../../utils/service_instance';
import { useConfig, useToastStyle } from '../../../../hooks';
import { store } from '../../../../utils/store';

// 固定实例键：AI 文本润色只有一份全局配置
export const AI_POLISH_INSTANCE_KEY = 'ai_polish@kit';

function makeDefaultConfig() {
    const preset = PROVIDERS[DEFAULT_PROVIDER];
    return {
        [INSTANCE_NAME_CONFIG_KEY]: '',
        provider: DEFAULT_PROVIDER,
        requestPath: preset.endpoint,
        model: preset.model,
        apiKey: '',
        instruction: '',
    };
}

function normalizeConfig(cfg) {
    if (!cfg || !PROVIDERS[cfg.provider]) {
        return {
            ...makeDefaultConfig(),
            apiKey: cfg?.apiKey || '',
            instruction: cfg?.instruction || '',
            [INSTANCE_NAME_CONFIG_KEY]: cfg?.[INSTANCE_NAME_CONFIG_KEY] || '',
        };
    }
    return cfg;
}

export default function AIPolish() {
    const { t } = useTranslation();
    const toastStyle = useToastStyle();
    const [serviceList, setServiceList] = useConfig('translate_service_list', ['deepl', 'google', 'cambridge_dict']);
    const [config, setConfig] = useConfig(AI_POLISH_INSTANCE_KEY, makeDefaultConfig(), { sync: false });
    const [busy, setBusy] = useState(null);
    const migrated = useRef(false);

    // 把旧版本在"服务设置"里创建的 ai_polish@xxx 实例自动迁移到固定键
    useEffect(() => {
        if (migrated.current || !Array.isArray(serviceList) || config === null) return;
        migrated.current = true;
        const legacyKey = serviceList.find((k) => getServiceName(k) === 'ai_polish' && k !== AI_POLISH_INSTANCE_KEY);
        if (!legacyKey) return;
        store.get(legacyKey).then((oldConfig) => {
            if (oldConfig) {
                setConfig(normalizeConfig(oldConfig), true);
            }
            const nextList = Array.from(new Set(serviceList.map((k) => (k === legacyKey ? AI_POLISH_INSTANCE_KEY : k))));
            setServiceList(nextList, true);
        });
    }, [serviceList, config]);

    const effective = normalizeConfig(config || makeDefaultConfig());
    const provider = PROVIDERS[effective.provider] || PROVIDERS[DEFAULT_PROVIDER];
    const enabled = Array.isArray(serviceList) && serviceList.some((k) => getServiceName(k) === 'ai_polish');

    const update = (patch) => {
        setConfig({ ...effective, ...patch });
    };

    const testConnection = async () => {
        setBusy('test');
        try {
            const out = await translate(t('config.ai.sample'), 'auto', 'zh_cn', { config: effective });
            toast.success(`${t('config.ai.test_ok')} ${String(out).slice(0, 80)}`, { style: toastStyle });
        } catch (e) {
            toast.error(`${t('config.service.test_failed')}${e?.toString?.() ?? String(e)}`, {
                style: toastStyle,
                duration: 6000,
            });
        } finally {
            setBusy(null);
        }
    };

    const saveAndEnable = async () => {
        setBusy('save');
        try {
            const next = normalizeConfig(effective);
            // 保存前发一次真实请求，确认 Key / 模型 / 地址可用
            await translate(t('config.ai.sample'), 'auto', 'zh_cn', { config: next });
            setConfig(next, true);
            const current = Array.isArray(serviceList) ? serviceList : [];
            const cleaned = current.filter((k) => getServiceName(k) !== 'ai_polish');
            setServiceList([...cleaned, AI_POLISH_INSTANCE_KEY], true);
            toast.success(t('config.ai.save_ok'), { style: toastStyle });
        } catch (e) {
            toast.error(`${t('config.service.test_failed')}${e?.toString?.() ?? String(e)}`, {
                style: toastStyle,
                duration: 6000,
            });
        } finally {
            setBusy(null);
        }
    };

    const disable = () => {
        const cleaned = (Array.isArray(serviceList) ? serviceList : []).filter((k) => getServiceName(k) !== 'ai_polish');
        setServiceList(cleaned, true);
        toast.success(t('config.ai.disabled_ok'), { style: toastStyle });
    };

    return (
        <>
            <Toaster />
            <Card className='mb-[10px]'>
                <CardBody>
                    <div className='flex items-start justify-between mb-3 gap-3'>
                        <p className='text-sm text-default-500 my-auto'>{t('config.ai.desc')}</p>
                        <span
                            className={`shrink-0 rounded-full px-3 py-1 text-xs ${
                                enabled ? 'bg-success/20 text-success' : 'bg-default/40 text-default-500'
                            }`}
                        >
                            {enabled ? t('config.ai.enabled') : t('config.ai.disabled')}
                        </span>
                    </div>

                    <div className='config-item'>
                        <h3 className='my-auto'>{t('services.translate.ai_polish.provider')}</h3>
                        <Dropdown>
                            <DropdownTrigger>
                                <Button
                                    variant='bordered'
                                    isDisabled={busy !== null}
                                >
                                    {provider.label}
                                </Button>
                            </DropdownTrigger>
                            <DropdownMenu
                                aria-label='provider'
                                className='max-h-[50vh] overflow-y-auto'
                                onAction={(key) => {
                                    const next = PROVIDERS[key] || PROVIDERS.custom;
                                    update({
                                        provider: key,
                                        requestPath: next.endpoint,
                                        model: next.model,
                                    });
                                }}
                            >
                                {Object.keys(PROVIDERS).map((key) => (
                                    <DropdownItem key={key}>{PROVIDERS[key].label}</DropdownItem>
                                ))}
                            </DropdownMenu>
                        </Dropdown>
                    </div>

                    <div className='config-item'>
                        <h3 className='my-auto'>{t('services.translate.ai_polish.endpoint')}</h3>
                        <Input
                            value={effective.requestPath ?? ''}
                            variant='bordered'
                            className='max-w-[55%]'
                            placeholder={provider.endpoint || 'https://api.example.com/v1/chat/completions'}
                            onValueChange={(value) => update({ requestPath: value })}
                        />
                    </div>

                    <div className='config-item'>
                        <h3 className='my-auto'>{t('services.translate.ai_polish.api_key')}</h3>
                        <Input
                            value={effective.apiKey ?? ''}
                            type='password'
                            variant='bordered'
                            className='max-w-[55%]'
                            placeholder={provider.needsKey ? 'sk-...' : t('services.translate.ai_polish.no_key_required')}
                            onValueChange={(value) => update({ apiKey: value })}
                        />
                    </div>

                    <div className='config-item'>
                        <h3 className='my-auto'>{t('services.translate.ai_polish.model')}</h3>
                        <Input
                            value={effective.model ?? ''}
                            variant='bordered'
                            className='max-w-[55%]'
                            placeholder={provider.model || 'model-name'}
                            onValueChange={(value) => update({ model: value })}
                        />
                    </div>

                    <div className='config-item items-start'>
                        <h3 className='my-auto'>{t('services.translate.ai_polish.instruction')}</h3>
                        <Textarea
                            value={effective.instruction ?? ''}
                            variant='bordered'
                            className='max-w-[55%]'
                            minRows={2}
                            maxRows={4}
                            placeholder={t('services.translate.ai_polish.instruction_placeholder')}
                            onValueChange={(value) => update({ instruction: value })}
                        />
                    </div>

                    <p className='text-sm text-default-500 my-3'>{t('services.translate.ai_polish.tip')}</p>

                    <div className='flex flex-wrap gap-2'>
                        <Button
                            variant='flat'
                            isLoading={busy === 'test'}
                            isDisabled={busy !== null}
                            onPress={testConnection}
                        >
                            {t('config.ai.test')}
                        </Button>
                        <Button
                            color='primary'
                            isLoading={busy === 'save'}
                            isDisabled={busy !== null}
                            onPress={saveAndEnable}
                        >
                            {enabled ? t('config.ai.save_changes') : t('config.ai.save_enable')}
                        </Button>
                        {enabled && (
                            <Button
                                color='danger'
                                variant='flat'
                                isDisabled={busy !== null}
                                onPress={disable}
                            >
                                {t('config.ai.disable')}
                            </Button>
                        )}
                    </div>
                </CardBody>
            </Card>
        </>
    );
}
