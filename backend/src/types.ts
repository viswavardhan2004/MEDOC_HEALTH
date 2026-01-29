export type PatientType = 'EMERGENCY' | 'PAID_PRIORITY' | 'FOLLOW_UP' | 'ONLINE_BOOKING' | 'WALK_IN';

export const PRIORITY_ORDER: Record<PatientType, number> = {
    EMERGENCY: 1,
    PAID_PRIORITY: 2,
    FOLLOW_UP: 3,
    ONLINE_BOOKING: 4,
    WALK_IN: 5,
};

export type TokenStatus = 'BOOKED' | 'CANCELLED' | 'NO_SHOW' | 'WAITLISTED';

export interface Token {
    tokenId: string;
    patientName: string; // Added for realism
    patientType: PatientType;
    priority: number;
    status: TokenStatus;
    assignedSlotId?: string;
    doctorId: string;
}

export interface Slot {
    id: string; // unique id
    doctorId: string;
    timeRange: string; // "09:00-10:00"
    maxCapacity: number;
    tokens: string[]; // tokenIds
}

export interface Doctor {
    id: string;
    name: string;
    dailySlots: string[]; // slotIds
}
