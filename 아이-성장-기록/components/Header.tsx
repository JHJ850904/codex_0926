
import React from 'react';
import { UserPlusIcon, ChartBarIcon } from './Icons';

interface HeaderProps {
  onAddChildClick: () => void;
  hasChildren: boolean;
}

const Header: React.FC<HeaderProps> = ({ onAddChildClick, hasChildren }) => {
  return (
    <header className="bg-white shadow-sm sticky top-0 z-40">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <ChartBarIcon className="h-8 w-8 text-blue-500" />
          <h1 className="text-xl font-bold text-slate-800">아이 성장 기록</h1>
        </div>
        {hasChildren && (
            <button
            onClick={onAddChildClick}
            className="p-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            aria-label="아이 추가"
            >
            <UserPlusIcon className="h-6 w-6" />
            </button>
        )}
      </div>
    </header>
  );
};

export default Header;
