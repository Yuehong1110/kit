import { Button, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger, Input, Textarea } from '@nextui-org/react';
import toast, { Toaster } from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';

import { useConfig } from '../../../hooks/useConfig';
import { useToastStyle } from '../../../hooks';
import { INSTANCE_NAME_CONFIG_KEY } from '../../../utils/service_instance';
import { DEFAULT_PROVIDER, PROVIDERS } from './providers';
import { translate } from './index';

export function Config(props) {
    const { instanceKey, updateServiceList, onClose } = props;
    const { t } = useTranslation();
    const toastStyle = useToastStyle();
    const defaultPreset = PROVIDERS[DEFAULT_PROVIDER];

    const [config, setConfig] = useConfig(
        instanceKey,
        {
            [INSTANCE_NAME_CONFIG_KEY]: t('services.translate.ai_polish.title'),
            provider: DEFAULT_PROVIDER,
            requestPath: defaultPreset.endpoint,
            model: defaultPreset.model,
            apiKey: '',
            instruction: '',
        },
        { sync: false }
    );
    const [isLoading, setIsLoading] = useState(false);

    const provider = config?.provider || DEFAULT_PROVIDER;
    const preset = PROVIDERS[provider] || PROVIDERS.custom;

    return (
        config !== null && (
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    setIsLoading(true);
                    translate('这是一段需要润色的文字，请让它更通顺自然。', 'auto', 'zh_cn', { config }).then(
                        () => {
                            setIsLoading(false);
                            setConfig(config, true);
                            updateServiceList(instanceKey);
                            onClose();
                        },
                        (e) => {
                            setIsLoading(false);
                            const msg = e?.toString ? e.toString() : String(e);
                            toast.error(t('config.service.test_failed') + msg, { style: toastStyle, duration: 6000 });
                        }
                    );
                }}
            >
                <Toaster />
                <div className='config-item'>
                    <Input
                        label={t('services.instance_name')}
                        labelPlacement='outside-left'
                        value={config[INSTANCE_NAME_CONFIG_KEY]}
                        variant='bordered'
                        classNames={{
                            base: 'justify-between',
                            label: 'text-[length:--nextui-font-size-medium]',
                            mainWrapper: 'max-w-[50%]',
                        }}
                        onValueChange={(value) => {
                            setConfig({ ...config, [INSTANCE_NAME_CONFIG_KEY]: value });
                        }}
                    />
                </div>
                <div className='config-item'>
                    <h3 className='my-auto'>{t('services.translate.ai_polish.provider')}</h3>
                    <Dropdown>
                        <DropdownTrigger>
                            <Button variant='bordered'>{preset.label}</Button>
                        </DropdownTrigger>
                        <DropdownMenu
                            aria-label='provider'
                            className='max-h-[50vh] overflow-y-auto'
                            onAction={(key) => {
                                const next = PROVIDERS[key] || PROVIDERS.custom;
                                setConfig({
                                    ...config,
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
                        value={config.requestPath ?? ''}
                        variant='bordered'
                        className='max-w-[55%]'
                        placeholder={preset.endpoint || 'https://api.example.com/v1/chat/completions'}
                        onValueChange={(value) => {
                            setConfig({ ...config, requestPath: value });
                        }}
                    />
                </div>
                <div className='config-item'>
                    <h3 className='my-auto'>{t('services.translate.ai_polish.api_key')}</h3>
                    <Input
                        value={config.apiKey ?? ''}
                        type='password'
                        variant='bordered'
                        className='max-w-[55%]'
                        placeholder={preset.needsKey ? 'sk-...' : t('services.translate.ai_polish.no_key_required')}
                        onValueChange={(value) => {
                            setConfig({ ...config, apiKey: value });
                        }}
                    />
                </div>
                <div className='config-item'>
                    <h3 className='my-auto'>{t('services.translate.ai_polish.model')}</h3>
                    <Input
                        value={config.model ?? ''}
                        variant='bordered'
                        className='max-w-[55%]'
                        placeholder={preset.model || 'model-name'}
                        onValueChange={(value) => {
                            setConfig({ ...config, model: value });
                        }}
                    />
                </div>
                <div className='config-item items-start'>
                    <h3 className='my-auto'>{t('services.translate.ai_polish.instruction')}</h3>
                    <Textarea
                        value={config.instruction ?? ''}
                        variant='bordered'
                        className='max-w-[55%]'
                        minRows={2}
                        maxRows={4}
                        placeholder={t('services.translate.ai_polish.instruction_placeholder')}
                        onValueChange={(value) => {
                            setConfig({ ...config, instruction: value });
                        }}
                    />
                </div>
                <p className='text-sm text-default-500 mb-3'>{t('services.translate.ai_polish.tip')}</p>
                <div>
                    <Button
                        type='submit'
                        isLoading={isLoading}
                        fullWidth
                        color='primary'
                    >
                        {t('common.save')}
                    </Button>
                </div>
            </form>
        )
    );
}
