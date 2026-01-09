import express from 'express';
import { upload } from '../utils/upload';
import { 
    getAllForms, 
    getFormById, 
    saveForm, 
    submitResponse, 
    getFormResponses, 
    toggleFormStatus,    // 👈 1. Make sure this is imported
    deleteResponse, 
    deleteAllResponses 
} from '../controllers/formController';

const router = express.Router();

// --- PUBLIC ROUTES ---
router.get('/', getAllForms);
router.get('/:id', getFormById);
router.post('/submit', upload.any(), submitResponse);

// --- ADMIN ROUTES ---
router.post('/', saveForm);
router.put('/', saveForm);

// 🔥 FIX: THIS LINE WAS MISSING
router.put('/:id/toggle', toggleFormStatus); 

router.get('/:formId/responses', getFormResponses);
router.delete('/response/:responseId', deleteResponse);
router.delete('/:formId/responses', deleteAllResponses);

export default router;