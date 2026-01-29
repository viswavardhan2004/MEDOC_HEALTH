import { Doctor, Slot, Token } from './types';

// In-memory storage
export const doctors = new Map<string, Doctor>();
export const slots = new Map<string, Slot>();
export const tokens = new Map<string, Token>();

// Helper to clear data (for testing/simulation reset)
export function clearData() {
    doctors.clear();
    slots.clear();
    tokens.clear();
}
