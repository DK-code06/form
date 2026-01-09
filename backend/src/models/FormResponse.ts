import mongoose from 'mongoose';

const FormResponseSchema = new mongoose.Schema({
    formId: { type: mongoose.Schema.Types.ObjectId, ref: 'FormTemplate' },
    answers: Object // Stores dynamic key-value pairs
}, { timestamps: true });

export const FormResponse = mongoose.model('FormResponse', FormResponseSchema);