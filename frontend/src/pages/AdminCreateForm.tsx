import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2, Save, ArrowLeft, GripVertical, Settings } from 'lucide-react';
import type { FormTemplate } from '../types';

interface NewField {
    label: string;
    name: string;
    type: string;
    options: string;
    required: boolean;
}

const AdminCreateForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [title, setTitle] = useState('');
    const [subtitle, setSubtitle] = useState(''); // ✅ NEW STATE
    const [fields, setFields] = useState<NewField[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (id) {
            setLoading(true);
            axios.get(`http://localhost:5000/api/forms/${id}`)
                .then(res => {
                    const data: FormTemplate = res.data;
                    setTitle(data.title);
                    setSubtitle(data.subtitle || ''); // ✅ Load existing subtitle
                    setFields(data.fields.map(f => ({
                        ...f,
                        options: f.options ? f.options.join(', ') : '',
                        type: f.type
                    })));
                    setLoading(false);
                })
                .catch(err => console.error(err));
        }
    }, [id]);

    const addField = () => {
        setFields([...fields, { label: 'New Question', name: '', type: 'text', options: '', required: false }]);
    };

    const updateField = (index: number, key: keyof NewField, value: any) => {
        const newFields = [...fields];
        newFields[index] = { ...newFields[index], [key]: value };
        if (key === 'label' && !newFields[index].name) {
            newFields[index].name = value.toLowerCase().replace(/[^a-z0-9]/g, '_');
        }
        setFields(newFields);
    };

    const removeField = (index: number) => {
        if (fields.length > 1 && window.confirm("Delete this field?")) {
            setFields(fields.filter((_, i) => i !== index));
        } else {
            alert("You need at least one field.");
        }
    };

    const handleSave = async () => {
        if (!title.trim()) return alert("Please enter a Form Title");

        const formattedFields = fields.map(f => ({
            ...f,
            options: f.options ? f.options.split(',').map(s => s.trim()).filter(s => s !== '') : []
        }));

        try {
            await axios.post('http://localhost:5000/api/forms', { 
                _id: id, 
                title, 
                subtitle, // ✅ Send subtitle to backend
                fields: formattedFields 
            });
            alert("✅ Form Saved Successfully!");
            navigate('/admin/dashboard');
        } catch (error) {
            console.error(error);
            alert("Failed to save form");
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500 font-bold">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-8 font-sans pb-32">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <button onClick={() => navigate('/admin/dashboard')} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors font-medium">
                        <ArrowLeft size={20} /> Back to Dashboard
                    </button>
                    <div className="text-sm text-gray-400 font-medium">{id ? 'Editing Mode' : 'Creation Mode'}</div>
                </div>

                <h1 className="text-3xl font-black text-gray-900 mb-8">{id ? 'Edit Application Form' : 'Build New Form'}</h1>
                
                {/* --- TITLE & SUBTITLE CARD --- */}
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 mb-8 space-y-6">
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Form Title</label>
                        <input 
                            type="text" 
                            value={title} 
                            onChange={e => setTitle(e.target.value)} 
                            className="w-full border-b-2 border-gray-200 p-2 text-2xl font-bold text-gray-800 focus:border-purple-600 outline-none transition-colors placeholder-gray-300" 
                            placeholder="e.g. Internship Application"
                        />
                    </div>
                    {/* ✅ NEW SUBTITLE INPUT */}
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Form Subtitle (Optional)</label>
                        <input 
                            type="text" 
                            value={subtitle} 
                            onChange={e => setSubtitle(e.target.value)} 
                            className="w-full border-b-2 border-gray-200 p-2 text-lg text-gray-600 focus:border-purple-600 outline-none transition-colors placeholder-gray-300" 
                            placeholder="e.g. Official Application Form • 2026 Recruitment Drive"
                        />
                    </div>
                </div>

                {/* --- FIELDS --- */}
                <div className="space-y-6">
                    {fields.map((field, index) => (
                        <div key={index} className="group bg-white p-6 rounded-2xl shadow-sm border border-gray-200 hover:border-purple-300 hover:shadow-md transition-all relative">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 cursor-grab opacity-0 group-hover:opacity-100 transition-opacity">
                                <GripVertical size={20} />
                            </div>
                            <div className="pl-8">
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-4">
                                    <div className="md:col-span-8">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">Question / Label</label>
                                        <input type="text" value={field.label} onChange={e => updateField(index, 'label', e.target.value)} className="w-full bg-gray-50 border border-gray-200 p-3 rounded-lg font-medium text-gray-800 focus:ring-2 focus:ring-purple-500 outline-none" />
                                    </div>
                                    <div className="md:col-span-4">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 block">Answer Type</label>
                                        <div className="relative">
                                            <select value={field.type} onChange={e => updateField(index, 'type', e.target.value)} className="w-full bg-white border border-gray-200 p-3 rounded-lg text-sm font-medium focus:ring-2 focus:ring-purple-500 outline-none appearance-none cursor-pointer">
                                                <option value="text">Short Text</option>
                                                <option value="textarea">Long Paragraph</option>
                                                <option value="number">Number</option>
                                                <option value="email">Email Address</option>
                                                <option value="date">Date Picker</option>
                                                <option value="file">File Upload</option>
                                                <option value="select">Dropdown</option>
                                                <option value="radio">Radio Buttons</option>
                                            </select>
                                            <Settings size={16} className="absolute right-3 top-3.5 text-gray-400 pointer-events-none" />
                                        </div>
                                    </div>
                                </div>
                                {(field.type === 'select' || field.type === 'radio') && (
                                    <div className="mb-4 bg-yellow-50 p-4 rounded-xl border border-yellow-100">
                                        <label className="text-[10px] font-bold text-yellow-600 uppercase tracking-wider mb-1 block">Options (Comma Separated)</label>
                                        <input type="text" value={field.options} onChange={e => updateField(index, 'options', e.target.value)} className="w-full bg-white border border-yellow-200 p-2 rounded-lg text-sm focus:ring-2 focus:ring-yellow-400 outline-none" />
                                    </div>
                                )}
                                <div className="flex justify-between items-center border-t border-gray-100 pt-4">
                                    <label className="flex items-center gap-2 text-sm font-medium text-gray-600 cursor-pointer select-none hover:text-purple-600 transition-colors">
                                        <input type="checkbox" checked={field.required} onChange={e => updateField(index, 'required', e.target.checked)} className="w-4 h-4 text-purple-600 rounded border-gray-300 focus:ring-purple-500" /> Required Field
                                    </label>
                                    <button onClick={() => removeField(index)} className="text-gray-400 hover:text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-all flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                                        <Trash2 size={14} /> Remove
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="fixed bottom-8 left-0 w-full px-4 pointer-events-none">
                    <div className="max-w-4xl mx-auto flex gap-4 pointer-events-auto bg-white/80 backdrop-blur-md p-2 rounded-2xl shadow-xl border border-gray-200/50">
                        <button onClick={addField} className="flex-1 bg-gray-100 text-gray-700 px-6 py-4 rounded-xl font-bold hover:bg-gray-200 transition-colors flex justify-center items-center gap-2"><Plus size={20} /> Add Question</button>
                        <button onClick={handleSave} className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-4 rounded-xl font-bold hover:shadow-lg hover:scale-[1.02] transition-all flex justify-center items-center gap-2"><Save size={20} /> Save Form</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminCreateForm;