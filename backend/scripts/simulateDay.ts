import { createDoctor, createSlot, getDoctorSchedule } from '../src/services/doctorService';
import { createToken, cancelToken } from '../src/services/allocationService';
import { clearData, tokens } from '../src/store';

const logSchedule = (docId: string, docName: string) => {
    const schedule = getDoctorSchedule(docId);
    console.log(`\nSchedule for ${docName} (${docId}):`);
    schedule.forEach(slot => {
        const slotTokens = slot.tokens.map(tid => {
            const t = tokens.get(tid);
            return `${t?.patientName} [${t?.patientType}]`;
        });
        console.log(`  [${slot.timeRange}] (${slot.tokens.length}/${slot.maxCapacity}): ${slotTokens.join(', ')}`);
    });

    // Log Waitlist
    const waitlist = Array.from(tokens.values()).filter(t => t.status === 'WAITLISTED' && t.doctorId === docId);
    if (waitlist.length > 0) {
        console.log(`  [WAITLIST]: ${waitlist.map(t => `${t.patientName} (${t.patientType})`).join(', ')}`);
    } else {
        console.log(`  [WAITLIST]: Empty`);
    }
};

async function run() {
    clearData();
    console.log("=== STARTING OPD SIMULATION (3 Doctors) ===");

    // 1. Setup Doctors
    const doc1 = createDoctor("Dr. Strange (Neurology)");
    const doc2 = createDoctor("Dr. House (Diagnostics)");
    const doc3 = createDoctor("Dr. Grey (General Surgery)");

    console.log(`Created Doctors: ${doc1.name}, ${doc2.name}, ${doc3.name}`);

    // Create Slots (Varied capacity)
    // Dr. Strange: Low capacity, high demand
    createSlot(doc1.id, "09:00-10:00", 2);
    createSlot(doc1.id, "10:00-11:00", 2);

    // Dr. House: Medium capacity
    createSlot(doc2.id, "09:00-10:00", 3);
    createSlot(doc2.id, "10:00-11:00", 3);

    // Dr. Grey: High capacity
    createSlot(doc3.id, "09:00-10:00", 4);
    createSlot(doc3.id, "10:00-11:00", 4);

    console.log("Slots initialized for all doctors.");

    // 2. Booking Phase - Dr. Strange (Full + Displacement Test)
    console.log("\n--- Phase 1: Dr. Strange - Filling & Displacement ---");
    createToken(doc1.id, "Alice", "ONLINE_BOOKING");
    createToken(doc1.id, "Bob", "WALK_IN");
    createToken(doc1.id, "Charlie", "ONLINE_BOOKING");
    createToken(doc1.id, "Dave", "WALK_IN"); // Should fill waitlist or next slot?

    // Slots: 2+2 = 4 total capacity. 4 patients created. All should fit.
    logSchedule(doc1.id, doc1.name);

    console.log("\nAdding High Priority Patient (Emergency) for Dr. Strange...");
    // Emergency should displace a Walk-in (Bob or Dave)
    createToken(doc1.id, "URGENT_EVE", "EMERGENCY");
    logSchedule(doc1.id, doc1.name);

    // 3. Booking Phase - Dr. House (Cancellation Test)
    console.log("\n--- Phase 2: Dr. House - Cancellations & Waitlist Pull ---");
    // Fill first slot completely
    createToken(doc2.id, "Frank", "ONLINE_BOOKING");
    createToken(doc2.id, "Grace", "ONLINE_BOOKING");
    createToken(doc2.id, "Hank", "WALK_IN");

    // Add one more that goes to waitlist/next slot
    const tWait = createToken(doc2.id, "Ivy", "WALK_IN");

    logSchedule(doc2.id, doc2.name);

    // Cancel a booked patient
    console.log(`\nCancelling Frank (Online)...`);
    // Find Frank's ID
    const frankToken = Array.from(tokens.values()).find(t => t.patientName === "Frank" && t.doctorId === doc2.id);
    if (frankToken) cancelToken(frankToken.tokenId);

    // Ivy (if waitlisted or in next slot) should move up? 
    // Logic: fillSlotFromWaitlist picks from WAITLISTED. If Ivy is in Slot 2, she stays there unless we implement compacting.
    // If Ivy was WAITLISTED (because Slot 2 wasn't used? Ah logic uses all slots).
    // Let's assume Slot 2 was empty, so Ivy is in Slot 2.
    // Let's force a Waitlist scenario: Fill ALL slots.

    logSchedule(doc2.id, doc2.name);

    // 4. Booking Phase - Dr. Grey (Mixed)
    console.log("\n--- Phase 3: Dr. Grey - Routine Load ---");
    createToken(doc3.id, "Jack", "FOLLOW_UP");
    createToken(doc3.id, "Jill", "FOLLOW_UP");
    logSchedule(doc3.id, doc3.name);
}

if (require.main === module) {
    run();
}
