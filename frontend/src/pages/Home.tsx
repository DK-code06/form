import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { 
    Users, FileText, Plus, Eye, Edit, Lock, Unlock, BarChart3, Share2, Check 
} from 'lucide-react'; 
import type { FormTemplate } from '../types';

const Home = () => {
    const [forms, setForms] = useState<any[]>([]);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    // ✅ DYNAMIC API URL (Works for Local AND Cloud)
    // If we are on Vercel, it uses the Environment Variable. If local, it uses localhost.
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    useEffect(() => {
        fetchForms();
    }, []);

    const fetchForms = () => {
        // ✅ Use the dynamic API_URL
        axios.get(`${API_URL}/forms`)
            .then(res => setForms(res.data))
            .catch(err => console.error(err));
    };

    // ✅ COPY LINK LOGIC
    // This is already perfect for hosting! 
    // "window.location.origin" automatically detects if you are on localhost or vercel.app
    const copyLink = (id: string) => {
        const url = `${window.location.origin}/form/${id}`;
        navigator.clipboard.writeText(url).then(() => {
            setCopiedId(id);
            setTimeout(() => setCopiedId(null), 2000);
        });
    };

    const toggleStatus = async (id: string) => {
        try {
            // ✅ Use the dynamic API_URL
            await axios.put(`${API_URL}/forms/${id}/toggle`);
            fetchForms(); 
        } catch (error) {
            alert("Failed to update status");
        }
    };

    // 📊 ANALYTICS
    const totalApplications = forms.reduce((acc, form) => acc + (form.responseCount || 0), 0);
    const activeForms = forms.filter(f => f.isOpen).length;

    return (
        <div className="min-h-screen bg-gray-50 p-8 font-sans">
            <div className="max-w-7xl mx-auto">
                
                {/* --- HEADER --- */}
                <h1 className="text-3xl font-black text-gray-900 mb-6 tracking-tight">Recruitment Overview</h1>
                
                {/* --- ANALYTICS CARDS --- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-5">
                        <div className="bg-blue-50 text-blue-600 p-4 rounded-xl"><Users size={28} /></div>
                        <div>
                            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Total Candidates</p>
                            <h2 className="text-4xl font-black text-gray-800">{totalApplications}</h2>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-5">
                        <div className="bg-purple-50 text-purple-600 p-4 rounded-xl"><FileText size={28} /></div>
                        <div>
                            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Active Forms</p>
                            <h2 className="text-4xl font-black text-gray-800">{activeForms}</h2>
                        </div>
                    </div>

                    <Link to="/admin/create" className="bg-[#1e293b] hover:bg-black transition-colors p-6 rounded-2xl shadow-lg flex items-center justify-between text-white group cursor-pointer">
                        <div>
                            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Quick Action</p>
                            <h2 className="text-xl font-bold">Create New Form</h2>
                        </div>
                        <div className="bg-white/10 group-hover:bg-white/20 p-3 rounded-full transition-colors"><Plus size={24} /></div>
                    </Link>
                </div>

                {/* --- FORMS LIST --- */}
                <div className="flex items-center gap-2 mb-6">
                    <BarChart3 className="text-gray-400" size={20} />
                    <h2 className="text-xl font-bold text-gray-800">Your Application Forms</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {forms.map(form => (
                        <div key={form._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all p-6 flex flex-col relative overflow-hidden">
                            
                            {/* Status Badge */}
                            <div className={`absolute top-5 right-5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${form.isOpen ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                                {form.isOpen ? 'Active' : 'Closed'}
                            </div>

                            {/* Title */}
                            <div className="mb-6 pr-20">
                                <div className="flex items-center gap-2 mb-1">
                                    <h3 className="text-lg font-bold text-gray-900 leading-tight truncate">{form.title}</h3>
                                    <button onClick={() => copyLink(form._id)} className="text-gray-400 hover:text-blue-600 transition-colors" title="Copy Link">
                                        {copiedId === form._id ? <Check size={14} className="text-green-600"/> : <Share2 size={14}/>}
                                    </button>
                                </div>
                                <p className="text-xs text-gray-400 font-medium">Created on {new Date(form.createdAt).toLocaleDateString()}</p>
                            </div>

                            {/* Stats */}
                            <div className="bg-gray-50 rounded-xl px-4 py-3 flex justify-between items-center mb-6 border border-gray-100">
                                <span className="text-xs font-bold text-gray-500">Responses Received</span>
                                <span className="text-lg font-black text-blue-600">{form.responseCount || 0}</span>
                            </div>

                            {/* Actions */}
                            <Link to={`/admin/responses/${form._id}`} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors mb-3 shadow-blue-200 shadow-lg">
                                <Eye size={16} /> View Data
                            </Link>

                            <div className="grid grid-cols-2 gap-3">
                                <Link to={`/admin/edit/${form._id}`} className="bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors">
                                    <Edit size={14} /> Edit
                                </Link>
                                <button 
                                    onClick={() => toggleStatus(form._id)} 
                                    className={`py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors ${form.isOpen ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}
                                >
                                    {form.isOpen ? <Lock size={14} /> : <Unlock size={14} />}
                                    {form.isOpen ? 'Close' : 'Open'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Home;