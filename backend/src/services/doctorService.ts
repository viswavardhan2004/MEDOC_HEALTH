import { doctors, slots } from '../store';
import { Doctor, Slot } from '../types';
import { v4 as uuidv4 } from 'uuid';

export const createDoctor = (name: string): Doctor => {
    const id = uuidv4();
    const doctor: Doctor = { id, name, dailySlots: [] };
    doctors.set(id, doctor);
    return doctor;
};

export const createSlot = (doctorId: string, timeRange: string, maxCapacity: number): Slot => {
    const id = uuidv4();
    const slot: Slot = {
        id,
        doctorId,
        timeRange,
        maxCapacity,
        tokens: []
    };
    slots.set(id, slot);

    const doctor = doctors.get(doctorId);
    if (doctor) {
        doctor.dailySlots.push(id);
        doctors.set(doctorId, doctor);
    }
    return slot;
};

export const getDoctorSchedule = (doctorId: string) => {
    const doctor = doctors.get(doctorId);
    if (!doctor) throw new Error("Doctor not found");
    return doctor.dailySlots.map(sid => slots.get(sid)!);
};

export const getAllDoctors = () => {
    return Array.from(doctors.values());
};
