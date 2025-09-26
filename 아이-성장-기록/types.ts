
export type Gender = 'male' | 'female';

export type RecordType = 'growth' | 'growth_hormone' | 'puberty_injection';

interface BaseRecord {
  id: string;
  date: string; // ISO string format
}

export interface GrowthRecord extends BaseRecord {
  type: 'growth';
  height: number;
  weight: number;
}

export interface InjectionRecord extends BaseRecord {
  type: 'growth_hormone' | 'puberty_injection';
}

export type Record = GrowthRecord | InjectionRecord;

export interface Child {
  id: string;
  name: string;
  dob: string; // ISO string format
  gender: Gender;
  records: Record[];
}
