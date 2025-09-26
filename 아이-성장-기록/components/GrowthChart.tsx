import React, { useState, useMemo } from 'react';
import { ResponsiveContainer, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Line, ReferenceDot } from 'recharts';
import type { Child, GrowthRecord } from '../types';
import { calculateAge } from '../services/growthDataUtils';
import { KCDC_HEIGHT_FOR_AGE_BOYS, KCDC_HEIGHT_FOR_AGE_GIRLS, KCDC_WEIGHT_FOR_AGE_BOYS, KCDC_WEIGHT_FOR_AGE_GIRLS } from '../constants/growthData';

interface GrowthChartProps {
    child: Child;
}

const CustomTooltip: React.FC<any> = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const { ageYears, ageMonths } = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-slate-200 rounded-lg shadow-sm">
          <p className="font-bold mb-2">{`${ageYears}세 ${ageMonths}개월`}</p>
          {payload.map((p: any) => (
            <p key={p.dataKey} style={{ color: p.color }}>
              {`${p.name}: ${p.value.toFixed(1)} ${p.dataKey === 'height' ? 'cm' : 'kg'}`}
            </p>
          ))}
        </div>
      );
    }
  
    return null;
  };
  

const GrowthChart: React.FC<GrowthChartProps> = ({ child }) => {
    const { gender, dob, records } = child;
    const [selectedYear, setSelectedYear] = useState<string>('all');

    const availableYears = useMemo(() => {
        const years = new Set(
            records
                .filter(r => r.type === 'growth')
                .map(r => new Date(r.date).getFullYear().toString())
        );
        // FIX: Explicitly type sort arguments as strings to resolve TypeScript inference issue.
        return ['all', ...Array.from(years).sort((a: string, b: string) => parseInt(b) - parseInt(a))];
    }, [records]);


    const chartData = useMemo(() => {
        const data = records
            .filter((r): r is GrowthRecord => r.type === 'growth')
            .filter(r => selectedYear === 'all' || new Date(r.date).getFullYear().toString() === selectedYear)
            .map(record => {
                const date = new Date(record.date);
                const { years, months, totalMonths } = calculateAge(dob, record.date);
                return {
                    date: date,
                    age: totalMonths,
                    month: date.getMonth() + 1,
                    ageYears: years,
                    ageMonths: months,
                    height: record.height,
                    weight: record.weight,
                };
            });
        return data.sort((a, b) => a.date.getTime() - b.date.getTime());
    }, [records, dob, selectedYear]);

    const heightPercentileData = gender === 'male' ? KCDC_HEIGHT_FOR_AGE_BOYS : KCDC_HEIGHT_FOR_AGE_GIRLS;
    const weightPercentileData = gender === 'male' ? KCDC_WEIGHT_FOR_AGE_BOYS : KCDC_WEIGHT_FOR_AGE_GIRLS;
    
    const injectionPoints = records
      .filter(r => r.type !== 'growth')
      .map(r => ({
        ...r,
        age: calculateAge(dob, r.date).totalMonths
      }));

    if (chartData.length < 1) {
        return <div className="flex items-center justify-center h-full text-slate-500">성장 기록을 추가하여 차트를 확인하세요.</div>
    }

    return (
        <>
        <div className="flex justify-end mb-2 -mt-4">
            <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="block text-sm bg-white border border-slate-300 rounded-md py-1.5 px-2 shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                aria-label="연도별 보기"
            >
                {availableYears.map(year => (
                    <option key={year} value={year}>
                        {year === 'all' ? '전체 기간' : `${year}년`}
                    </option>
                ))}
            </select>
        </div>
        <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis 
                    dataKey={selectedYear === 'all' ? 'age' : 'month'} 
                    type="number" 
                    domain={selectedYear === 'all' ? ['dataMin', 'dataMax'] : [1, 12]}
                    ticks={selectedYear !== 'all' ? [1,2,3,4,5,6,7,8,9,10,11,12] : undefined}
                    tickFormatter={(tick) => {
                        if (selectedYear === 'all') {
                            return `${Math.floor(tick / 12)}세`;
                        }
                        return `${tick}월`;
                    }}
                    label={{ value: selectedYear === 'all' ? '나이' : `${selectedYear}년`, position: 'insideBottom', offset: -15 }}
                    interval={selectedYear === 'all' ? 'preserveStartEnd' : 0}
                    padding={{ left: 20, right: 20 }}
                />
                <YAxis 
                    yAxisId="left" 
                    stroke="#3b82f6" 
                    label={{ value: '키 (cm)', angle: -90, position: 'insideLeft' }}
                />
                <YAxis 
                    yAxisId="right" 
                    orientation="right" 
                    stroke="#10b981" 
                    label={{ value: '몸무게 (kg)', angle: -90, position: 'insideRight' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ paddingTop: '25px' }}/>

                {selectedYear === 'all' && (
                    <>
                    {/* Height Percentiles */}
                    <Line type="monotone" data={heightPercentileData} dataKey="p50" stroke="#a5b4fc" strokeWidth={1} name="키 50%" dot={false} yAxisId="left" />
                    <Line type="monotone" data={heightPercentileData} dataKey="p97" stroke="#e9d5ff" strokeDasharray="5 5" strokeWidth={1} name="키 97%" dot={false} yAxisId="left" />
                    
                    {/* Weight Percentiles */}
                    <Line type="monotone" data={weightPercentileData} dataKey="p50" stroke="#6ee7b7" strokeWidth={1} name="몸무게 50%" dot={false} yAxisId="right" />
                    <Line type="monotone" data={weightPercentileData} dataKey="p97" stroke="#d1fae5" strokeDasharray="5 5" strokeWidth={1} name="몸무게 97%" dot={false} yAxisId="right" />
                    </>
                )}

                {/* Child Data */}
                <Line yAxisId="left" type="monotone" dataKey="height" stroke="#3b82f6" strokeWidth={2} name="우리 아이 키" dot={{ r: 3 }} activeDot={{ r: 6 }} />
                <Line yAxisId="right" type="monotone" dataKey="weight" stroke="#10b981" strokeWidth={2} name="우리 아이 몸무게" dot={{ r: 3 }} activeDot={{ r: 6 }} />

                 {selectedYear === 'all' && injectionPoints.map(p => (
                   <ReferenceDot 
                        key={p.id}
                        x={p.age}
                        y={chartData.find(d => d.age >= p.age)?.height || chartData[chartData.length-1]?.height} // Approximate Y position
                        yAxisId="left"
                        r={5}
                        fill={p.type === 'growth_hormone' ? '#8b5cf6' : '#f97316'}
                        stroke="white"
                    />
                ))}
            </LineChart>
        </ResponsiveContainer>
        </>
    );
};

export default GrowthChart;