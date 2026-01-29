import express from 'express';
import * as doctorService from './services/doctorService';
import * as allocationService from './services/allocationService';
import { tokens, slots } from './store';

const router = express.Router();

// -- DOCTORS --
router.post('/doctors', (req, res) => {
    const { name } = req.body;
    const doctor = doctorService.createDoctor(name);
    res.json(doctor);
});

router.get('/doctors', (req, res) => {
    const docs = doctorService.getAllDoctors();
    res.json(docs);
});

router.post('/doctors/:id/slots', (req, res) => {
    const { id } = req.params;
    const { timeRange, maxCapacity } = req.body;
    const slot = doctorService.createSlot(id, timeRange, maxCapacity);
    res.json(slot);
});

router.get('/doctors/:id/schedule', (req, res) => {
    try {
        const schedule = doctorService.getDoctorSchedule(req.params.id);
        res.json(schedule);
    } catch (e: any) {
        res.status(404).json({ error: e.message });
    }
});

// -- TOKENS --
router.post('/tokens/book', (req, res) => {
    const { doctorId, patientName, patientType, requestSlotId } = req.body;
    try {
        const token = allocationService.createToken(doctorId, patientName, patientType, requestSlotId);
        res.json(token);
    } catch (e: any) {
        res.status(400).json({ error: e.message });
    }
});

router.post('/tokens/cancel', (req, res) => {
    const { tokenId } = req.body;
    allocationService.cancelToken(tokenId);
    res.json({ status: 'Cancelled', tokenId });
});

router.post('/tokens/emergency', (req, res) => {
    // Specifically an alias for checking emergency priority
    const { doctorId, patientName } = req.body;
    try {
        const token = allocationService.createToken(doctorId, patientName, 'EMERGENCY');
        res.json(token);
    } catch (e: any) {
        res.status(400).json({ error: e.message });
    }
});

router.get('/slots/:doctorId/:timeRange', (req, res) => {
    // Helper to find specific slot by range
    // NOTE: In real app, we'd query by DB. Here we scan.
    const { doctorId, timeRange } = req.params;
    try {
        const schedule = doctorService.getDoctorSchedule(doctorId);
        const slot = schedule.find(s => s.timeRange === timeRange);

        if (!slot) return res.status(404).json({ error: "Slot not found" });

        // Resolve token details
        const populatedTokens = slot.tokens.map(tid => tokens.get(tid));
        res.json({ ...slot, tokens: populatedTokens });
    } catch (e: any) {
        res.status(404).json({ error: e.message });
    }
});

export default router;
