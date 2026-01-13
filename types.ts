export type Driver = {
  "id": number;
  "fullname": string;
  "full_name": string;
  "pin": string;
  "phone": string;
  "code": string;
  "status": number;
  // "schedule": Object;
  "all_tanks": boolean;
  "tanks": [];
  "all_vehicles": boolean;
  "vehicles": [];
  "self": string;
  "created": Date;
  "updated": Date;
  // "limits": null;
  // "accumulated": null;
  custom_data_field: { id: number; label: string; value: string }[];
  // "access_groups": []  
};

export type Product = {
  "id": number,
  "name": string,
  "type": string
};

export type Site = {
  id: number;
  name: string;
  resource_uri: string;
  type: string;
  code: string | null;
  address: string;
  city: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
  zip: string;
  utc_offset: string;
  tank: { id: number; name: string }[];
  hardwares: { id: number; name: string; hardware_type: string }[];
  pump: {
    [key: string]: {
      device_id: number;
      label: string;
      serial: string;
      port: number;
      unit: number;
      pulse_rate: number;
    };
  };
  custom_data_field: { id: number; label: string | null; value: string | null }[];
};

export type Tank = {
  id: number;
  name: string;
  code: string | null;
  resource_uri: string;
  tank_shape: string;
  tank_capacity: number;
  current_inventory: number;
  low_level: number;
  critical_low_level: number;
  high_level: number;
  critical_high_level: number;
  tank_product: number;
  product: {
    id: number;
    product_name: string;
    product_category: string;
  };
  inventory_level: string;
  price_per_unit: number;
  variance_tolerance: number;
  fuel_temp: number | null;
  status: number;
  inventory_unit: string;
  barcode_1: string | null;
  barcode_2: string | null;
  barcode_3: string | null;
  site: {
    id: number;
    name: string;
    resource_uri: string;
    address: string;
    city: string;
    state: string;
    country: string;
    latitude: number;
    longitude: number;
    zip: string;
  };
  pump: {
    [key: string]: {
      device_id: number;
      label: string;
      serial: string;
      port: number;
      unit: number;
      pulse_rate: number;
    };
  };
  custom_data_field: { id: number; label: string | null; value: string | null }[];
  access_groups: any[];
};

export type Timezone = {
  "name": string,
  "code": string,
  "offset": string
};

export type Transaction = {
  id: number;
  label: string;
  self: string;
  transaction_id: string;
  transaction_type: number;
  tank_id: number;
  tank_name: string;
  start_date: string;
  end_date: string;
  site_id: number;
  site_name: string;
  product_id: number;
  product: {
    id: number;
    product_name: string;
    product_category: string;
  };
  inventory: number;
  volume: string;
  unit: string;
  percent: string;
  price: number;
  cost: number;
  starting_inches: number;
  ending_inches: number;
  driver_id: number | null;
  user_id: number;
  vehicle_id: number | null;
  vehicle_name: string | null;
  secondary_tank_id: number | null;
  secondary_tank_name: string;
  pin: string | null;
  driver_type: string;
  taxed: string;
  wnm_tax_rate_per_unit: number | null;
  wnm_tax_total: number | null;
  transaction_time_utc: string;
  created: number;
  created_utc: string;
  updated_at: string;
  utc_offset: number;
  status: string;
  payment_account_number: string | null;
  pump_name: string | null;
  bol_number: string | null;
  additional_questions: any[];
  vehicle_fields: { id: number; label: string | null; value: string | null }[];
  driver_fields: { id: number; label: string | null; value: string | null }[];
  currency: string;
  shift_id: number | null;
  edited_time_utc: string;
  edited_user_id: number;
};

export type Vehicle = {
  id: number;
  resource_uri: string;
  name: string;
  code: string;
  status: number;
  taxable: string;
  created: Date;
  updated: Date;
  tank_capacity: number;
  product_type: string;
  products: { id: number; name: string }[];
  barcode_1?: string;
  barcode_2?: string;
  barcode_3?: string;
  custom_data_field: { id: number; label: string; value: string }[];
};
