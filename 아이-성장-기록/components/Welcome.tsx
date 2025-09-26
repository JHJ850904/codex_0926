import React from 'react';
import { UserPlusIcon, ChartBarIcon } from './Icons';

interface WelcomeProps {
    onAddChildClick: () => void;
}

export const Welcome: React.FC<WelcomeProps> = ({ onAddChildClick }) => {
    return (
        <div className="text-center py-20 px-6">
            <div className="mx-auto h-24 w-24 flex items-center justify-center rounded-full bg-blue-100">
                <ChartBarIcon className="h-16 w-16 text-blue-500" />
            </div>
            <h2 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">
                성장 기록을 시작해보세요
            </h2>
            <p className="mt-2 text-base text-slate-500">
                아이의 키, 몸무게, 주사 기록을 간편하게 관리하고<br/>성장 과정을 한눈에 확인하세요.
            </p>
            <div className="mt-8">
                <button
                    type="button"
                    onClick={onAddChildClick}
                    className="inline-flex items-center rounded-md border border-transparent bg-blue-500 px-6 py-3 text-base font-medium text-white shadow-sm hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                    <UserPlusIcon className="-ml-1 mr-3 h-5 w-5" aria-hidden="true" />
                    첫 아이 추가하기
                </button>
            </div>
        </div>
    );
};
