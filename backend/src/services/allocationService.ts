import { doctors, slots, tokens } from '../store';
import { Token, Slot, PRIORITY_ORDER, PatientType, TokenStatus } from '../types';
import { v4 as uuidv4 } from 'uuid';

export const createToken = (doctorId: string, patientName: string, patientType: PatientType, requestSlotId?: string): Token => {
    const tokenId = uuidv4();
    const token: Token = {
        tokenId,
        patientName,
        patientType,
        priority: PRIORITY_ORDER[patientType],
        status: 'WAITLISTED', // Default, will try to book immediately
        doctorId,
    };
    tokens.set(tokenId, token);

    // Try to allocate
    allocateToken(currToken(tokenId), doctorId, requestSlotId);

    return tokens.get(tokenId)!;
};

// Helper to get latest token state
const currToken = (id: string) => tokens.get(id)!;

export const allocateToken = (token: Token, doctorId: string, preferredSlotId?: string) => {
    const doctor = doctors.get(doctorId);
    if (!doctor) throw new Error("Doctor not found");

    let targetSlots = doctor.dailySlots.map(id => slots.get(id)!);

    // If preferred slot is given, try that first. Then try subsequent slots.
    // If preferred slot is not given (e.g. emergency?), try from first slot?
    // Usually emergency -> First available/First slot.

    let startIndex = 0;
    if (preferredSlotId) {
        const idx = targetSlots.findIndex(s => s.id === preferredSlotId);
        if (idx !== -1) startIndex = idx;
    }

    // Attempt to fit in slots starting from startIndex
    for (let i = startIndex; i < targetSlots.length; i++) {
        const slot = targetSlots[i];

        if (slot.tokens.length < slot.maxCapacity) {
            // Found space
            assignToSlot(token, slot);
            return;
        }
    }

    // If all full, try to displace lower priority from preferred slot onwards
    for (let i = startIndex; i < targetSlots.length; i++) {
        const slot = targetSlots[i];
        // Check for lower priority tokens (Higher number value)
        // Find the lowest priority token in this slot
        let lowestPriorityTokenId: string | null = null;
        let lowestPriorityVal = -1;

        for (const tid of slot.tokens) {
            const t = tokens.get(tid)!;
            if (t.priority > token.priority) { // Strictly lower priority
                if (t.priority > lowestPriorityVal) {
                    lowestPriorityVal = t.priority;
                    lowestPriorityTokenId = tid;
                }
            }
        }

        if (lowestPriorityTokenId) {
            // Displace this token
            const displacedToken = tokens.get(lowestPriorityTokenId)!;
            removeFromSlot(displacedToken, slot);
            assignToSlot(token, slot);

            // Reallocate displaced token
            // Try next slots for the displaced one
            allocateToken(displacedToken, doctorId, slot.id); // Will naturally search next slots because we iterate
            // Note: This is recursive but depth is limited by slots.
            return;
        }
    }

    // If no space and no displacement possible:
    token.status = 'WAITLISTED';
    token.assignedSlotId = undefined;
    tokens.set(token.tokenId, token);
};

const assignToSlot = (token: Token, slot: Slot) => {
    token.status = 'BOOKED';
    token.assignedSlotId = slot.id;
    tokens.set(token.tokenId, token);

    slot.tokens.push(token.tokenId);
    slots.set(slot.id, slot);
    console.log(`Assigned ${token.patientType} (${token.tokenId}) to ${slot.timeRange}`);
};

const removeFromSlot = (token: Token, slot: Slot) => {
    slot.tokens = slot.tokens.filter(id => id !== token.tokenId);
    slots.set(slot.id, slot);
    token.assignedSlotId = undefined;
    tokens.set(token.tokenId, token);
    console.log(`Removed ${token.patientType} (${token.tokenId}) from ${slot.timeRange}`);
};

export const cancelToken = (tokenId: string) => {
    const token = tokens.get(tokenId);
    if (!token) return;

    if (token.assignedSlotId) {
        const slot = slots.get(token.assignedSlotId);
        if (slot) {
            removeFromSlot(token, slot);
            // Reallocation opportunity: Pull from waitlist?
            // Simple logic: Check waitlisted tokens for this doctor and try to alloc highest priority
            // For now, simpler: Just leave empty or implementing the "Pull forward" logic is too risky without explicit "Waitlist Queue" per doctor.
            // But we can scan ALL waitlisted tokens.
            fillSlotFromWaitlist(slot);
        }
    }
    token.status = 'CANCELLED';
    tokens.set(tokenId, token);
};

const fillSlotFromWaitlist = (slot: Slot) => {
    // Find highest priority waitlisted token for this doctor
    const candidates = Array.from(tokens.values())
        .filter(t => t.status === 'WAITLISTED' && t.doctorId === slot.doctorId);

    if (candidates.length === 0) return;

    candidates.sort((a, b) => a.priority - b.priority);
    const bestCandidate = candidates[0];

    assignToSlot(bestCandidate, slot);
};
