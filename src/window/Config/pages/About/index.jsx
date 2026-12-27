import { Divider, Button } from '@nextui-org/react';
import { appLogDir, appConfigDir } from '@tauri-apps/api/path';
import { useTranslation } from 'react-i18next';
import { open } from '@tauri-apps/api/shell';
import React from 'react';

import { appVersion } from '../../../../utils/env';

const GITHUB_URL = 'https://github.com/Yuehong1110/kit';

export default function About() {
    const { t } = useTranslation();

    return (
        <div className='h-full w-full py-[80px] px-[100px]'>
            <img
                src='icon.png'
                className='mx-auto h-[100px] mb-[5px]'
                draggable={false}
            />
            <div className='content-center'>
                <h1 className='font-bold text-2xl text-center'>kit</h1>
                <p className='text-center text-sm text-gray-500 mb-[5px]'>{appVersion}</p>
                <p className='text-center text-xs text-gray-400 mb-[5px]'>个人自维护版本 · 基于 pot-desktop (GPL-3.0)</p>
                <Divider />
                <div className='content-center px-[40px]'>
                    <div className='flex justify-between'>
                        <Button
                            variant='light'
                            className='my-[5px]'
                            size='sm'
                            onPress={async () => {
                                const dir = await appLogDir();
                                open(dir);
                            }}
                        >
                            {t('config.about.view_log')}
                        </Button>
                        <Button
                            variant='light'
                            className='my-[5px]'
                            size='sm'
                            onPress={async () => {
                                const dir = await appConfigDir();
                                open(dir);
                            }}
                        >
                            {t('config.about.view_config')}
                        </Button>
                        <Button
                            variant='light'
                            className='my-[5px]'
                            size='sm'
                            onPress={() => {
                                open(GITHUB_URL);
                            }}
                        >
                            {t('config.about.github')}
                        </Button>
                    </div>
                    <p className='text-center text-xs text-default-500 mt-2'>
                        <button
                            type='button'
                            className='hover:underline cursor-pointer'
                            onClick={() => {
                                open(GITHUB_URL);
                            }}
                        >
                            {GITHUB_URL}
                        </button>
                    </p>
                    <Divider />
                </div>
            </div>
        </div>
    );
}
