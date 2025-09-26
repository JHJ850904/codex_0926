import React, { useState, useRef } from 'react';
import type { Record } from '../types';
import { extractGrowthDataFromImage } from '../services/geminiService';
// Fix: Removed unused ArrowUpOnSquareIcon import which was not exported from Icons.
import { XMarkIcon, CameraIcon } from './Icons';

interface AddRecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddRecord: (record: Omit<Record, 'id'>) => void;
}

type ModalTabType = 'growth' | 'injection';

const AddRecordModal: React.FC<AddRecordModalProps> = ({ isOpen, onClose, onAddRecord }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [activeTab, setActiveTab] = useState<ModalTabType>('growth');
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setDate(new Date().toISOString().split('T')[0]);
    setHeight('');
    setWeight('');
    setActiveTab('growth');
    setIsProcessing(false);
    setError(null);
  }

  const handleClose = () => {
    resetForm();
    onClose();
  }

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsProcessing(true);
      setError(null);
      try {
        const data = await extractGrowthDataFromImage(file);
        if (data.height) setHeight(data.height.toString());
        if (data.weight) setWeight(data.weight.toString());
        if (!data.height && !data.weight) {
          setError('이미지에서 키와 몸무게를 찾을 수 없습니다.');
        }
      } catch (err: any) {
        setError(err.message || '이미지 처리 중 오류가 발생했습니다.');
      } finally {
        setIsProcessing(false);
      }
    }
  };
  
  const handleAddGrowthRecord = () => {
    const h = parseFloat(height);
    const w = parseFloat(weight);
    if (!date || isNaN(h) || isNaN(w) || h <= 0 || w <= 0) {
        setError('유효한 날짜, 키, 몸무게를 입력해주세요.');
        return;
    }
    onAddRecord({ type: 'growth', date, height: h, weight: w });
    handleClose();
  };

  const handleAddInjectionRecord = (type: 'growth_hormone' | 'puberty_injection') => {
    if(!date) {
        setError('유효한 날짜를 입력해주세요.');
        return;
    }
    onAddRecord({ type, date });
    handleClose();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={handleClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">기록 추가</h2>
            <button onClick={handleClose} className="p-1 rounded-full hover:bg-slate-100">
              <XMarkIcon className="h-6 w-6 text-slate-500" />
            </button>
          </div>
          <div className="border-b border-slate-200">
            <nav className="-mb-px flex space-x-4" aria-label="Tabs">
              <button onClick={() => setActiveTab('growth')} className={`${activeTab === 'growth' ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>성장 기록</button>
              <button onClick={() => setActiveTab('injection')} className={`${activeTab === 'injection' ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'} whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}>주사 기록</button>
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-slate-700">날짜</label>
              <input type="date" id="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
            </div>

            {activeTab === 'growth' && (
              <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                          <label htmlFor="height" className="block text-sm font-medium text-slate-700">키 (cm)</label>
                          <input type="number" id="height" value={height} onChange={(e) => setHeight(e.target.value)} placeholder="예: 120.5" className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
                      </div>
                      <div>
                          <label htmlFor="weight" className="block text-sm font-medium text-slate-700">몸무게 (kg)</label>
                          <input type="number" id="weight" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="예: 23.4" className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
                      </div>
                  </div>
                  <div className="relative">
                      <div className="absolute inset-0 flex items-center" aria-hidden="true"><div className="w-full border-t border-slate-300" /></div>
                      <div className="relative flex justify-center"><span className="px-2 bg-white text-sm text-slate-500">또는</span></div>
                  </div>
                  <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />
                  <button type="button" onClick={() => fileInputRef.current?.click()} disabled={isProcessing} className="w-full flex justify-center items-center px-4 py-2 border border-slate-300 rounded-md shadow-sm text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 disabled:bg-slate-100 disabled:cursor-not-allowed">
                      {isProcessing ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-slate-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                          <span>분석 중...</span>
                        </>
                      ) : (
                        <>
                          <CameraIcon className="h-5 w-5 mr-2 text-slate-500" />
                          사진으로 자동 입력
                        </>
                      )}
                  </button>
              </div>
            )}
            
            {activeTab === 'injection' && (
                <div className="space-y-3 pt-2">
                    <button onClick={() => handleAddInjectionRecord('growth_hormone')} className="w-full flex items-center justify-center px-4 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-purple-500 hover:bg-purple-600">성장호르몬 주사 기록</button>
                    <button onClick={() => handleAddInjectionRecord('puberty_injection')} className="w-full flex items-center justify-center px-4 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-orange-500 hover:bg-orange-600">성조숙증 주사 기록</button>
                </div>
            )}

            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 flex justify-end">
            <button type="button" onClick={handleClose} className="px-4 py-2 bg-white border border-slate-300 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50 mr-2">취소</button>
            {activeTab === 'growth' && <button onClick={handleAddGrowthRecord} className="px-4 py-2 bg-blue-500 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-600">저장하기</button>}
        </div>
      </div>
    </div>
  );
};

export default AddRecordModal;
