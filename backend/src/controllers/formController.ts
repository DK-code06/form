import { Request, Response } from 'express';
import { FormTemplate } from '../models/FormTemplate';
import { FormResponse } from '../models/FormResponse';

// --- 1. SEED DEFAULT FORMS (FORCE UPDATE) ---
export const seedDefaultForms = async () => {
    const defaults = ["Internship Application", "Placement Application"];
    
    const defaultFields = [
        { label: "Full Name", name: "full_name", type: "text", required: true },
        
        // 1. UPDATED: Two Email Addresses
        { label: "Personal Email ID", name: "personal_email", type: "text", required: true },
        { label: "College Email ID", name: "college_email", type: "text", required: true },

        { label: "Age", name: "age", type: "number", required: true },
        { label: "Gender", name: "gender", type: "select", options: ["Male", "Female", "Other"], required: true },
        { label: "Phone Number", name: "phone", type: "number", required: true },
        { label: "WhatsApp Number", name: "whatsapp", type: "number", required: true },
        { label: "Date of Birth", name: "dob", type: "date", required: true },
        
        // 2. UPDATED: Referral Section
        { 
            label: "How did you hear about us?", 
            name: "referral_source", 
            type: "select", 
            options: ["Friend", "Online", "College", "Other"], 
            required: true 
        },
        { label: "Referral Name / Source Detail", name: "referral_name", type: "text", required: false },

        { label: "Candidate Photo", name: "photo", type: "file", required: true }, 
        { label: "Resume / CV", name: "resume", type: "file", required: true },
        { label: "Portfolio Link / GitHub", name: "portfolio", type: "text", required: false },
        { label: "Aadhar Number", name: "aadhar_num", type: "text", required: true },
        { label: "Aadhar Card Upload", name: "aadhar_file", type: "file", required: true }, 
        { label: "Residential Address", name: "address", type: "textarea", required: true },
        { label: "College Name", name: "college", type: "text", required: true },
        { label: "Degree", name: "degree", type: "text", required: true },
        { label: "Department", name: "department", type: "text", required: true },
        { label: "Are you a Fresher?", name: "is_fresher", type: "radio", options: ["Yes", "No"], required: true },
        { 
            label: "Role Chosen", 
            name: "role", 
            type: "select", 
            options: ["Frontend Developer", "Backend Developer", "Full Stack Developer", "UI/UX Designer", "Data Analyst", "HR Intern"], 
            required: true 
        },
    ];

    for (const title of defaults) {
        await FormTemplate.findOneAndUpdate(
            { title },
            { 
                title, 
                fields: defaultFields, 
                isDefault: true,
                $setOnInsert: { isOpen: true } 
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        console.log(`✅ Synced Form: ${title}`);
    }
};

// --- 2. GET ALL FORMS ---
// ... inside backend/src/controllers/formController.ts

// --- 2. GET ALL FORMS (WITH ANALYTICS) ---
// backend/src/controllers/formController.ts

export const getAllForms = async (req: Request, res: Response) => {
    try {
        // 1. Get all forms as plain objects
        const forms = await FormTemplate.find().lean();
        
        // 2. Count responses for EACH form
        const formsWithCounts = await Promise.all(forms.map(async (form) => {
            const count = await FormResponse.countDocuments({ formId: form._id });
            return { ...form, responseCount: count }; // 👈 This adds the number you see on the card
        }));

        res.json(formsWithCounts);
    } catch(err) { res.status(500).json(err); }
};

// --- 3. GET SINGLE FORM ---
export const getFormById = async (req: Request, res: Response) => {
    try {
        const form = await FormTemplate.findById(req.params.id);
        res.json(form);
    } catch(err) { res.status(500).json(err); }
};

// --- 4. SUBMIT FORM ---
export const submitResponse = async (req: Request, res: Response) => {
    try {
        const { formId, ...textFields } = req.body;
        const files = req.files as Express.Multer.File[];

        const form = await FormTemplate.findById(formId);
        if (!form) return res.status(404).json({ msg: "Form not found" });
        if (form.isOpen === false) return res.status(403).json({ msg: "⛔ This form is currently closed." });

        const answers: any = { ...textFields };
        if (files) {
            files.forEach(file => {
                answers[file.fieldname] = file.path;
            });
        }

        // 🔍 CHECK DUPLICATE (Using Personal Email)
        if (answers.personal_email) {
            const existing = await FormResponse.findOne({ 
                formId, 
                "answers.personal_email": answers.personal_email 
            });
            if (existing) return res.status(400).json({ msg: "⚠️ You have already submitted this form with this Personal Email ID." });
        }

        const response = await FormResponse.create({ formId, answers });
        res.json({ msg: "Success", response });
    } catch(err) {
        console.error(err);
        res.status(500).json(err);
    }
};

// --- 5. CREATE OR UPDATE FORM ---
// --- 5. CREATE OR UPDATE FORM ---
export const saveForm = async (req: Request, res: Response) => {
    try {
        const { _id, title, subtitle, fields } = req.body; // 👈 Get subtitle from frontend

        if (_id) {
            // Update existing
            const updatedForm = await FormTemplate.findByIdAndUpdate(
                _id, 
                { title, subtitle, fields }, // 👈 Save it here
                { new: true }
            );
            return res.json(updatedForm);
        } else {
            // Create new
            const newForm = await FormTemplate.create({ 
                title, 
                subtitle: subtitle || "Official Recruitment Form", // 👈 Default if empty
                fields 
            });
            return res.json(newForm);
        }
    } catch(err) { res.status(500).json(err); }
};

// --- 6. GET RESPONSES ---
export const getFormResponses = async (req: Request, res: Response) => {
    try {
        const { formId } = req.params;
        const responses = await FormResponse.find({ formId }).sort({ createdAt: -1 });
        res.json(responses);
    } catch(err) { res.status(500).json(err); }
};

// --- 7. TOGGLE STATUS ---
export const toggleFormStatus = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const form = await FormTemplate.findById(id);
        if (!form) return res.status(404).json({ msg: "Form not found" });
        form.isOpen = !form.isOpen;
        await form.save();
        res.json({ msg: "Status updated", isOpen: form.isOpen });
    } catch (err) { res.status(500).json(err); }
};
// --- 8. DELETE SINGLE RESPONSE ---
export const deleteResponse = async (req: Request, res: Response) => {
    try {
        const { responseId } = req.params;
        await FormResponse.findByIdAndDelete(responseId);
        res.json({ msg: "Response deleted successfully" });
    } catch (err) { res.status(500).json(err); }
};

// --- 9. DELETE ALL RESPONSES FOR A FORM ---
export const deleteAllResponses = async (req: Request, res: Response) => {
    try {
        const { formId } = req.params;
        await FormResponse.deleteMany({ formId });
        res.json({ msg: "All responses deleted successfully" });
    } catch (err) { res.status(500).json(err); }
};