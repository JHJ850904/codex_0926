
import React, { useState } from 'react';
import type { Child, Gender } from '../types';
import { XMarkIcon } from './Icons';

interface AddChildModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddChild: (child: Omit<Child, 'id' | 'records'>) => void;
}

const AddChildModal: React.FC<AddChildModalProps> = ({ isOpen, onClose, onAddChild }) => {
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState<Gender>('male');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !dob) {
      setError('모든 필드를 입력해주세요.');
      return;
    }
    setError('');
    onAddChild({ name, dob, gender });
    // Reset form
    setName('');
    setDob('');
    setGender('male');
  };
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">아이 추가</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100">
            <XMarkIcon className="h-6 w-6 text-slate-500" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700">이름</label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="아이 이름"
            />
          </div>
          <div>
            <label htmlFor="dob" className="block text-sm font-medium text-slate-700">생년월일</label>
            <input
              type="date"
              id="dob"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <span className="block text-sm font-medium text-slate-700">성별</span>
            <div className="mt-2 flex space-x-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="gender"
                  value="male"
                  checked={gender === 'male'}
                  onChange={() => setGender('male')}
                  className="form-radio h-4 w-4 text-blue-600 border-slate-300 focus:ring-blue-500"
                />
                <span className="ml-2 text-slate-700">남자</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="gender"
                  value="female"
                  checked={gender === 'female'}
                  onChange={() => setGender('female')}
                  className="form-radio h-4 w-4 text-pink-600 border-slate-300 focus:ring-pink-500"
                />
                <span className="ml-2 text-slate-700">여자</span>
              </label>
            </div>
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex justify-end pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white border border-slate-300 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 mr-2"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              추가하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddChildModal;
