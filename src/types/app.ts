// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface Employees {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    name?: string;
    role?: string;
    color?: string;
  };
}

export interface Shifts {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    employee_id?: string;
    date?: string; // Format: YYYY-MM-DD oder ISO String
    shift_type?: string;
    start_time?: string;
    end_time?: string;
  };
}

export const APP_IDS = {
  EMPLOYEES: '69847b6cac23aa41bd5dde93',
  SHIFTS: '69847b6d7426a89a9f0ccbf0',
} as const;

// Helper Types for creating new records
export type CreateEmployees = Employees['fields'];
export type CreateShifts = Shifts['fields'];