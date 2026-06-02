export interface CounterItem {
  id: string;
  _type: string[];
  area: {
    id: string;
  };
  is_automatic: boolean | null;
  communication: string | null;
  description: string | null;
  serial_number: string;
  installation_date: string | null;
  brand_name: string | null;
  model_name: string | null;
  initial_values: number[];
}

export interface CountersResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: CounterItem[];
}

export interface AddressItem {
  id: string;
  number: string;
  str_number: string;
  str_number_full: string;
  house: {
    address: string;
    id: string;
    fias_addrobjs: string[];
  };
}

export interface AddressResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: AddressItem[];
}

export type CounterElement = CountersResponse['results'][number];
