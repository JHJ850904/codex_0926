import React, { useState, useMemo } from 'react';
import type { Child, GrowthRecord, Record } from '../types';
import GrowthChart from './GrowthChart';
import { calculateAge, getHeightPercentile, getWeightPercentile } from '../services/growthDataUtils';
import { PlusIcon, ChartBarIcon, ScaleIcon, CalendarDaysIcon, SyringeIcon, ExclamationTriangleIcon } from './Icons';

interface DashboardProps {
  child: Child;
  onAddRecordClick: () => void;
}

const LatestRecord: React.FC<{ child: Child }> = ({ child }) => {
  const latestGrowthRecord = [...child.records]
    .reverse()
    .find(r => r.type === 'growth') as GrowthRecord | undefined;

  if (!latestGrowthRecord) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-md text-center">
        <p className="text-slate-500">기록이 없습니다. 첫 기록을 추가해주세요.</p>
      </div>
    );
  }

  const { totalMonths } = calculateAge(child.dob, latestGrowthRecord.date);
  const heightPercentile = getHeightPercentile(child.gender, totalMonths, latestGrowthRecord.height);
  const weightPercentile = getWeightPercentile(child.gender, totalMonths, latestGrowthRecord.weight);

  return (
    <div className="bg-white p-6 rounded-xl shadow-md grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
      <div className="flex flex-col items-center">
        <p className="text-sm text-slate-500">최근 키</p>
        <p className="text-2xl font-bold text-blue-600">{latestGrowthRecord.height.toFixed(1)} cm</p>
        <p className="text-sm font-semibold text-blue-500">{heightPercentile}</p>
      </div>
      <div className="flex flex-col items-center">
        <p className="text-sm text-slate-500">최근 몸무게</p>
        <p className="text-2xl font-bold text-emerald-600">{latestGrowthRecord.weight.toFixed(1)} kg</p>
        <p className="text-sm font-semibold text-emerald-500">{weightPercentile}</p>
      </div>
       <div className="flex flex-col items-center col-span-2 md:col-span-1 border-t pt-4 md:border-t-0 md:pt-0 md:border-l md:pl-4">
        <p className="text-sm text-slate-500">최근 기록일</p>
        <p className="text-xl font-bold text-slate-700">{new Date(latestGrowthRecord.date).toLocaleDateString('ko-KR')}</p>
      </div>
       <div className="flex flex-col items-center border-t pt-4 md:border-t-0 md:pt-0 md:border-l md:pl-4">
        <p className="text-sm text-slate-500">나이</p>
        <p className="text-xl font-bold text-slate-700">{calculateAge(child.dob, latestGrowthRecord.date).years}세 {calculateAge(child.dob, latestGrowthRecord.date).months}개월</p>
      </div>
    </div>
  );
};

const RecordHistory: React.FC<{ records: Record[] }> = ({ records }) => {
    const [filter, setFilter] = useState<Record['type'] | 'all'>('all');

    if (records.length === 0) return null;

    const filteredRecords = useMemo(() => {
        if (filter === 'all') return records;
        return records.filter(r => r.type === filter);
    }, [records, filter]);

    const tabs: {key: Record['type'] | 'all', label: string}[] = [
        { key: 'all', label: '전체' },
        { key: 'growth', label: '성장기록' },
        { key: 'growth_hormone', label: '성장 주사' },
        { key: 'puberty_injection', label: '성조숙증 주사' }
    ];

    const getRecordIcon = (type: Record['type']) => {
        switch(type) {
            case 'growth': return <div className="flex items-center space-x-2"><ChartBarIcon className="h-5 w-5 text-blue-500"/><ScaleIcon className="h-5 w-5 text-emerald-500"/></div>;
            case 'growth_hormone': return <div className="flex items-center space-x-2"><SyringeIcon className="h-5 w-5 text-purple-500"/><span className="text-sm font-medium text-purple-600">성장 주사</span></div>;
            case 'puberty_injection': return <div className="flex items-center space-x-2"><ExclamationTriangleIcon className="h-5 w-5 text-orange-500"/><span className="text-sm font-medium text-orange-600">성조숙증 주사</span></div>;
            default: return null;
        }
    }
    
    return (
        <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-lg font-bold mb-4">전체 기록</h3>
             <div className="border-b border-slate-200">
                <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                    {tabs.map(tab => (
                         <button
                            key={tab.key}
                            onClick={() => setFilter(tab.key as any)}
                            className={`${filter === tab.key
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                            } whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm focus:outline-none`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>
            <div className="space-y-3 max-h-80 overflow-y-auto mt-4">
                {filteredRecords.length > 0 ? (
                    [...filteredRecords].reverse().map(record => (
                        <div key={record.id} className="grid grid-cols-3 items-center p-3 bg-slate-50 rounded-lg">
                            <div className="flex items-center space-x-2 text-slate-600">
                               <CalendarDaysIcon className="h-5 w-5"/> 
                               <span>{new Date(record.date).toLocaleDateString('ko-KR')}</span>
                            </div>
                            <div className="col-span-2 flex items-center justify-end space-x-4">
                                {getRecordIcon(record.type)}
                                {record.type === 'growth' && (
                                    <>
                                    <p className="text-slate-800 font-semibold">{record.height.toFixed(1)} cm</p>
                                    <p className="text-slate-800 font-semibold">{record.weight.toFixed(1)} kg</p>
                                    </>
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="text-center text-slate-500 py-8">해당 종류의 기록이 없습니다.</p>
                )}
            </div>
        </div>
    )
}

const Dashboard: React.FC<DashboardProps> = ({ child, onAddRecordClick }) => {
  return (
    <div className="space-y-6">
      <LatestRecord child={child} />
      <div className="bg-white p-4 sm:p-6 rounded-xl shadow-md">
        <h3 className="text-lg font-bold mb-4">성장 곡선</h3>
        <div className="h-80">
          <GrowthChart child={child} />
        </div>
      </div>
      <RecordHistory records={child.records}/>
      <button
        onClick={onAddRecordClick}
        className="fixed bottom-6 right-6 bg-blue-500 hover:bg-blue-600 text-white rounded-full p-4 shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-transform hover:scale-105"
        aria-label="기록 추가"
      >
        <PlusIcon className="h-8 w-8" />
      </button>
    </div>
  );
};

export default Dashboard;