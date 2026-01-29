import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3001;

import routes from './routes';

app.get('/health', (req, res) => {
    res.json({ status: 'OK' });
});

app.use('/api', routes);

import { createDoctor, createSlot } from './services/doctorService';

export const startServer = () => {
    // Initialize Data
    console.log("Initializing default data...");
    const doc1 = createDoctor("Dr. Strange (Neurology)");
    createSlot(doc1.id, "09:00-10:00", 2);
    createSlot(doc1.id, "10:00-11:00", 2);

    const doc2 = createDoctor("Dr. House (Diagnostics)");
    createSlot(doc2.id, "09:00-10:00", 3);
    createSlot(doc2.id, "10:00-11:00", 3);

    const doc3 = createDoctor("Dr. Grey (General Surgery)");
    createSlot(doc3.id, "09:00-10:00", 4);
    createSlot(doc3.id, "10:00-11:00", 4);

    app.listen(PORT, () => {
        console.log(`Backend running on http://localhost:${PORT}`);
    });
};

if (require.main === module) {
    startServer();
}

export default app;
