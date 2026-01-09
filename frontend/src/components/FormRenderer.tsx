import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle } from 'lucide-react'; 
import type { FormTemplate } from '../types';
import logoImg from '/logo.png'; 

const FormRenderer = () => {
    const { id } = useParams();
    const [form, setForm] = useState<FormTemplate | null>(null);
    const [isSuccess, setIsSuccess] = useState(false);
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

    useEffect(() => {
        axios.get(`http://localhost:5000/api/forms/${id}`)
            .then(res => setForm(res.data))
            .catch(err => console.error(err));
    }, [id]);

    // ✅ VALIDATION RULES
    const getValidationRules = (field: any) => {
        const rules: any = { required: field.required ? "This field is required" : false };
        
        if (field.name === 'personal_email' || field.name === 'college_email' || field.type === 'email') {
            rules.pattern = { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "Invalid email address" };
        }
        if (field.name === 'phone' || field.name === 'whatsapp') {
            rules.pattern = { value: /^[0-9]{10}$/, message: "Must be exactly 10 digits" };
        }
        if (field.name === 'aadhar_num') {
            rules.pattern = { value: /^[0-9]{12}$/, message: "Aadhar must be exactly 12 digits" };
        }
        if (field.name === 'age') {
            rules.min = { value: 18, message: "Must be at least 18" };
            rules.max = { value: 60, message: "Invalid age" };
        }
        return rules;
    };

    // ✅ SMART GRID LAYOUT
    const getColSpan = (field: any) => {
        // These fields will take up the full width of the card
        const fullWidthFields = [
            'full_name', 'address', 'portfolio', 'referral_name', 
            'referral_source', 'college', 'resume', 'aadhar_file', 
            'photo', 'role', 'department'
        ];
        
        if (fullWidthFields.includes(field.name) || field.type === 'textarea' || field.type === 'file') {
            return "md:col-span-2"; // Full Width
        }
        return "md:col-span-1"; // Half Width
    };

    const onSubmit = async (data: any) => {
        const formData = new FormData();
        formData.append('formId', id as string);

        Object.keys(data).forEach(key => {
            if (data[key] instanceof FileList && data[key].length > 0) {
                formData.append(key, data[key][0]);
            } else {
                formData.append(key, data[key]);
            }
        });

        try {
            await axios.post('http://localhost:5000/api/forms/submit', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setIsSuccess(true);
            window.scrollTo(0, 0);
        } catch (error: any) {
            console.error(error);
            const errorMessage = error.response?.data?.msg || 'Submission Failed.';
            alert(`❌ Error: ${errorMessage}`);
        }
    };

    if (!form) return <div className="text-center mt-10 font-bold text-gray-500 animate-pulse">Loading Application...</div>;

    // --- ⛔ CLOSED STATE ---
    if (!form.isOpen) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="max-w-lg w-full bg-white p-10 border border-red-100 rounded-2xl shadow-xl text-center">
                    <div className="bg-red-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <AlertCircle size={40} className="text-red-500" />
                    </div>
                    <h1 className="text-2xl font-black text-gray-800 mb-2">Application Closed</h1>
                    <p className="text-gray-500">The form <strong>"{form.title}"</strong> is no longer accepting responses.</p>
                </div>
            </div>
        );
    }

    // --- ✅ SUCCESS STATE ---
    if (isSuccess) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="max-w-lg w-full bg-white p-10 border border-green-100 rounded-2xl shadow-xl text-center">
                    <div className="bg-green-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle size={40} className="text-green-600" />
                    </div>
                    <h1 className="text-3xl font-black text-gray-800 mb-4">Application Sent!</h1>
                    <p className="text-gray-600 mb-8">Thank you for applying to <strong>{form.title}</strong>. Your response has been securely recorded.</p>
                    <p className="text-xs text-gray-400">You may close this tab now.</p>
                </div>
            </div>
        );
    }

    // --- 📝 FORM RENDER ---
    return (
        <div className="min-h-screen bg-gray-100 py-10 px-4">
            {/* Wider container on desktop */}
            <div className="max-w-3xl md:max-w-6xl mx-auto bg-white shadow-2xl rounded-3xl overflow-hidden border border-gray-100">
                
                {/* ✨ HEADER */}
                <div className="bg-gradient-to-br from-purple-600 to-blue-600 p-10 text-center text-white relative">
                    <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                    
                    <div className="bg-white p-3 rounded-xl inline-block mb-6 shadow-lg relative z-10">
                        <img 
                            src={logoImg} 
                            alt="Synnoviq Logo" 
                            className="h-16 w-auto object-contain"
                        />
                    </div>

                    <h2 className="text-xs font-bold tracking-[0.2em] uppercase mb-4 opacity-90 relative z-10">
                        Synnoviq Technologies Pvt Ltd
                    </h2>
                    
                    <div className="w-16 h-1 bg-white/30 mx-auto rounded-full mb-6 relative z-10"></div>

                    <h1 className="text-3xl md:text-4xl font-black mb-2 relative z-10 drop-shadow-md">{form.title}</h1>
                    
                    {/* ✅ UPDATED: Shows the Admin-defined Subtitle */}
                    <p className="text-purple-100 text-sm font-medium relative z-10 opacity-90">
                        {form.subtitle || "Official Application Form • 2026 Recruitment Drive"}
                    </p>
                </div>

                {/* FORM BODY */}
                <div className="p-8 md:p-12">
                    <p className="text-gray-400 mb-8 text-xs font-bold uppercase tracking-widest text-center border-b pb-4">
                        Please fill out all required fields accurately
                    </p>
                    
                    {/* Grid System: 1 Col on Mobile, 2 Cols on Desktop */}
                    <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                        {form.fields.map((field) => (
                            <div key={field.name} className={`flex flex-col group ${getColSpan(field)}`}>
                                <label className="font-bold text-gray-700 mb-2 text-xs uppercase tracking-wider flex justify-between">
                                    {field.label} {field.required && <span className="text-red-500 text-sm">*</span>}
                                </label>

                                {field.type === 'textarea' ? (
                                    <textarea 
                                        {...register(field.name, getValidationRules(field))} 
                                        className="border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all min-h-[120px] bg-gray-50 focus:bg-white resize-y" 
                                        placeholder={`Enter ${field.label}...`}
                                    />
                                ) : field.type === 'select' ? (
                                    <select 
                                        {...register(field.name, getValidationRules(field))} 
                                        className="border border-gray-300 p-3 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-purple-500 outline-none cursor-pointer"
                                    >
                                        <option value="">-- Select Option --</option>
                                        {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                    </select>
                                ) : field.type === 'radio' ? (
                                    <div className="flex flex-wrap gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                                        {field.options?.map(opt => (
                                            <label key={opt} className="flex items-center gap-2 cursor-pointer hover:text-purple-600 transition-colors">
                                                <input 
                                                    type="radio" 
                                                    value={opt} 
                                                    {...register(field.name, getValidationRules(field))} 
                                                    className="w-4 h-4 text-purple-600 focus:ring-purple-500"
                                                />
                                                <span className="font-medium text-sm">{opt}</span>
                                            </label>
                                        ))}
                                    </div>
                                ) : field.type === 'file' ? (
                                    <input 
                                        type="file" 
                                        {...register(field.name, getValidationRules(field))} 
                                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:uppercase file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100 border border-gray-200 rounded-xl p-1 cursor-pointer"
                                    />
                                ) : (
                                    <input 
                                        type={field.type} 
                                        {...register(field.name, getValidationRules(field))} 
                                        className="border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all bg-gray-50 focus:bg-white"
                                        placeholder={`Enter ${field.label}`}
                                    />
                                )}
                                
                                {errors[field.name] && (
                                    <span className="text-red-500 text-xs mt-1.5 font-bold flex items-center gap-1 animate-pulse">
                                        <AlertCircle size={12}/> 
                                        {errors[field.name]?.message as string}
                                    </span>
                                )}
                            </div>
                        ))}
                        
                        <div className="pt-6 md:col-span-2">
                            <button 
                                type="submit" 
                                disabled={isSubmitting}
                                className={`w-full text-white py-4 rounded-xl font-black text-lg shadow-xl shadow-purple-200 transition-all transform active:scale-[0.98] hover:shadow-2xl ${isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700'}`}
                            >
                                {isSubmitting ? 'Processing Application...' : 'SUBMIT APPLICATION'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default FormRenderer;