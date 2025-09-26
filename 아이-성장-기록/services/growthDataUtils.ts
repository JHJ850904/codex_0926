import type { Gender } from '../types';
import { KCDC_HEIGHT_FOR_AGE_BOYS, KCDC_HEIGHT_FOR_AGE_GIRLS, KCDC_WEIGHT_FOR_AGE_BOYS, KCDC_WEIGHT_FOR_AGE_GIRLS } from '../constants/growthData';

export const calculateAge = (dob: string, targetDate: string): { years: number, months: number, totalMonths: number } => {
  const birthDate = new Date(dob);
  const onDate = new Date(targetDate);
  let years = onDate.getFullYear() - birthDate.getFullYear();
  let months = onDate.getMonth() - birthDate.getMonth();
  
  if (months < 0 || (months === 0 && onDate.getDate() < birthDate.getDate())) {
    years--;
    months += 12;
  }
  
  const totalMonths = years * 12 + months;

  return { years, months, totalMonths };
};


const findPercentile = (measurement: number, data: { ageMonths: number; p3: number; p5: number; p10: number; p25: number; p50: number; p75: number; p90: number; p95: number; p97: number }[] | undefined, ageMonths: number): string => {
  if (!data) return 'N/A';
  
  const ageData = data.find(d => d.ageMonths === Math.round(ageMonths));
  if (!ageData) return 'N/A';

  const percentiles: { p: number, value: number }[] = [
    { p: 3, value: ageData.p3 }, { p: 5, value: ageData.p5 },
    { p: 10, value: ageData.p10 }, { p: 25, value: ageData.p25 },
    { p: 50, value: ageData.p50 }, { p: 75, value: ageData.p75 },
    { p: 90, value: ageData.p90 }, { p: 95, value: ageData.p95 },
    { p: 97, value: ageData.p97 },
  ];

  if (measurement <= percentiles[0].value) return `<${percentiles[0].p}th`;
  if (measurement >= percentiles[percentiles.length - 1].value) return `>${percentiles[percentiles.length - 1].p}th`;

  for (let i = 0; i < percentiles.length - 1; i++) {
    if (measurement > percentiles[i].value && measurement <= percentiles[i + 1].value) {
      return `${percentiles[i].p}-${percentiles[i + 1].p}th`;
    }
  }

  return '50th'; // Fallback
};

export const getHeightPercentile = (gender: Gender, ageMonths: number, height: number): string => {
  const data = gender === 'male' ? KCDC_HEIGHT_FOR_AGE_BOYS : KCDC_HEIGHT_FOR_AGE_GIRLS;
  return findPercentile(height, data, ageMonths);
};

export const getWeightPercentile = (gender: Gender, ageMonths: number, weight: number): string => {
  const data = gender === 'male' ? KCDC_WEIGHT_FOR_AGE_BOYS : KCDC_WEIGHT_FOR_AGE_GIRLS;
  return findPercentile(weight, data, ageMonths);
};
