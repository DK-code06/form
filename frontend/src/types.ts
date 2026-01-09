export interface Field {
    _id?: string;
    label: string;
    name: string;
    type: 'text' | 'number' | 'email' | 'date' | 'textarea' | 'file' | 'radio' | 'select';
    options?: string[]; 
    required: boolean;
}

export interface FormTemplate {
    _id: string;
    title: string;
    subtitle?: string; // ✅ NEW FIELD
    fields: Field[];
    isDefault: boolean;
    isOpen: boolean;
    createdAt: string;      
    responseCount?: number; 
}