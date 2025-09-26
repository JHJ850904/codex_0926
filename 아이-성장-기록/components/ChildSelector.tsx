
import React from 'react';
import type { Child } from '../types';
import { ChevronDownIcon } from './Icons';

interface ChildSelectorProps {
  children: Child[];
  selectedChildId: string | null;
  onSelectChild: (id: string) => void;
}

const ChildSelector: React.FC<ChildSelectorProps> = ({ children, selectedChildId, onSelectChild }) => {
  const selectedChild = children.find(c => c.id === selectedChildId);

  return (
    <div className="mb-6">
      <label htmlFor="child-select" className="sr-only">아이 선택</label>
      <div className="relative">
        <select
          id="child-select"
          value={selectedChildId || ''}
          onChange={(e) => onSelectChild(e.target.value)}
          className="w-full pl-4 pr-10 py-3 text-lg font-semibold bg-white border border-slate-300 rounded-lg shadow-sm appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          {selectedChild ? (
            <option value={selectedChild.id}>{selectedChild.name}</option>
          ) : (
            <option value="" disabled>아이를 선택하세요</option>
          )}
          {children.filter(c => c.id !== selectedChildId).map(child => (
            <option key={child.id} value={child.id}>
              {child.name}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-700">
          <ChevronDownIcon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
};

export default ChildSelector;
