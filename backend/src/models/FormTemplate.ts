import mongoose from 'mongoose';

const FieldSchema = new mongoose.Schema({
    label: String,
    name: String, 
    type: { 
        type: String, 
        enum: ['text', 'number', 'email', 'date', 'textarea', 'file', 'radio', 'select'] 
    },
    options: [String], 
    required: Boolean
});

const FormTemplateSchema = new mongoose.Schema({
    title: { type: String, required: true },
    
    // ✅ NEW FIELD: Stores the custom subtitle
    subtitle: { type: String, default: "Official Application Form" }, 
    
    isDefault: { type: Boolean, default: false },
    isOpen: { type: Boolean, default: true },
    fields: [FieldSchema]
}, { timestamps: true });

export const FormTemplate = mongoose.model('FormTemplate', FormTemplateSchema);