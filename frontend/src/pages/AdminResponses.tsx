import { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download, FileText, Trash2, AlertTriangle, Search, X, Filter, PieChart } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const AdminResponses = () => {
    const { id } = useParams();
    const [responses, setResponses] = useState<any[]>([]);
    const [formTitle, setFormTitle] = useState('');
    const [formFields, setFormFields] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedRole, setSelectedRole] = useState('');

    useEffect(() => {
        axios.get(`http://localhost:5000/api/forms/${id}`).then(res => {
            setFormTitle(res.data.title);
            setFormFields(res.data.fields);
        });
        axios.get(`http://localhost:5000/api/forms/${id}/responses`).then(res => setResponses(res.data));
    }, [id]);

    // 📊 ANALYTICS: Calculate Role Counts
    const roleStats = responses.reduce((acc: any, curr) => {
        const role = curr.answers.role || 'Unspecified';
        acc[role] = (acc[role] || 0) + 1;
        return acc;
    }, {});

    const isFile = (value: any) => {
        if (typeof value !== 'string') return false;
        return value.startsWith('uploads\\') || value.startsWith('uploads/');
    };

    const getRoleOptions = () => {
        const roleField = formFields.find(f => f.name === 'role');
        return roleField && roleField.options ? roleField.options : Array.from(new Set(responses.map(r => r.answers.role))).filter(Boolean).sort();
    };

    const roleOptions = getRoleOptions();

    // 🔍 FILTER LOGIC
    const filteredResponses = responses.filter((res) => {
        const searchLower = searchTerm.toLowerCase();
        const roleMatch = selectedRole === '' || res.answers.role === selectedRole;
        const inAnswers = Object.values(res.answers).some((val: any) => String(val).toLowerCase().includes(searchLower));
        const inDate = new Date(res.createdAt).toLocaleString().toLowerCase().includes(searchLower);
        return roleMatch && (inAnswers || inDate);
    });

    const deleteOne = async (responseId: string) => {
        if (window.confirm("Are you sure?")) {
            await axios.delete(`http://localhost:5000/api/forms/response/${responseId}`);
            setResponses(responses.filter(r => r._id !== responseId));
        }
    };

    const deleteAll = async () => {
        if (window.confirm("Delete ALL data?")) {
            await axios.delete(`http://localhost:5000/api/forms/${id}/responses`);
            setResponses([]);
        }
    };

    const downloadCSV = () => {
        if (filteredResponses.length === 0) return alert("No data");
        const headers = ["Submitted At", ...Object.keys(responses[0].answers)];
        const csvRows = [
            headers.join(','),
            ...filteredResponses.map(row => {
                const values = headers.map(header => {
                    if (header === "Submitted At") return `"${new Date(row.createdAt).toLocaleString()}"`;
                    let val = row.answers[header] || "";
                    if (isFile(val)) val = `http://localhost:5000/${val.replace('\\', '/')}`;
                    return `"${String(val).replace(/"/g, '""')}"`;
                });
                return values.join(',');
            })
        ];
        const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${formTitle}_Data.csv`;
        a.click();
    };

    const downloadPDF = () => {
        if (filteredResponses.length === 0) return alert("No data");
        const doc = new jsPDF({ orientation: 'landscape' });
        const img = new Image(); img.src = '/logo.png';
        doc.addImage(img, 'PNG', 14, 10, 25, 25);
        doc.setFontSize(18); doc.text("SYNNOVIQ TECHNOLOGIES", 45, 20);
        doc.setFontSize(12); doc.text(`Report: ${formTitle}`, 45, 28);

        const rawHeaders = ["#", "Date", "Name", "Email", "Phone", "Role", ...Object.keys(responses[0].answers).slice(5)];
        const tableRows = filteredResponses.map((res, index) => [
            index + 1,
            new Date(res.createdAt).toLocaleDateString(),
            ...Object.values(res.answers).map((val: any) => isFile(val) ? "[FILE]" : String(val).substring(0, 20))
        ]);

        autoTable(doc, {
            head: [rawHeaders], body: tableRows, startY: 45, styles: { fontSize: 7 }
        });
        doc.save(`${formTitle}.pdf`);
    };

    return (
        <div className="p-8 max-w-[95%] mx-auto min-h-screen bg-gray-50">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <Link to="/admin/dashboard" className="bg-white p-2 rounded-full shadow hover:bg-gray-100 transition">
                    <ArrowLeft size={20} />
                </Link>
                <div>
                    <h1 className="text-3xl font-black text-gray-800">{formTitle}</h1>
                    <p className="text-gray-500 text-sm">Analytics & Responses</p>
                </div>
            </div>

            {/* 📊 ROLE ANALYTICS SECTION */}
            {Object.keys(roleStats).length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
                    {Object.entries(roleStats).map(([role, count]: any) => (
                        <div key={role} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between group hover:border-purple-200 transition-all">
                            <div>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Role</p>
                                <h3 className="font-bold text-gray-800 text-sm md:text-base">{role}</h3>
                            </div>
                            <div className="bg-purple-50 text-purple-700 w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg group-hover:bg-purple-600 group-hover:text-white transition-colors">
                                {count}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Toolbar */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex gap-4 w-full md:w-auto">
                    {/* Role Filter */}
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Filter size={16} className="text-gray-400" />
                        </div>
                        <select
                            value={selectedRole}
                            onChange={(e) => setSelectedRole(e.target.value)}
                            className="pl-10 pr-8 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 outline-none cursor-pointer"
                        >
                            <option value="">All Roles</option>
                            {roleOptions.map((role: string) => <option key={role} value={role}>{role}</option>)}
                        </select>
                    </div>

                    {/* Search */}
                    <div className="relative w-full md:w-64">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search size={16} className="text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search data..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-8 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                        />
                        {searchTerm && <button onClick={() => setSearchTerm('')} className="absolute inset-y-0 right-3 flex items-center"><X size={14}/></button>}
                    </div>
                </div>

                <div className="flex gap-2">
                    <button onClick={downloadCSV} className="bg-green-600 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-green-700 transition">CSV</button>
                    <button onClick={downloadPDF} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-blue-700 transition">PDF</button>
                    {responses.length > 0 && <button onClick={deleteAll} className="bg-red-100 text-red-600 px-4 py-2 rounded-lg font-bold text-sm hover:bg-red-200 transition">Wipe Data</button>}
                </div>
            </div>
            
            {/* Table */}
            <div className="overflow-x-auto bg-white shadow-xl rounded-xl border border-gray-100">
                <table className="w-full text-left border-collapse whitespace-nowrap">
                    <thead className="bg-gray-800 text-white">
                        <tr>
                            <th className="p-4 w-12 text-center">#</th>
                            <th className="p-4 w-12 text-center">Action</th>
                            {Object.keys(responses[0]?.answers || {}).map((key) => (
                                <th key={key} className={`p-4 border-r border-gray-700 capitalize text-sm tracking-wider ${key === 'role' ? 'bg-purple-900' : ''}`}>
                                    {key.replace(/_/g, ' ')}
                                </th>
                            ))}
                            <th className="p-4 w-40">Submitted At</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {filteredResponses.length === 0 ? (
                            <tr><td colSpan={100} className="p-8 text-center text-gray-400 font-bold">No records found.</td></tr>
                        ) : filteredResponses.map((res, index) => (
                            <tr key={res._id} className="hover:bg-purple-50 transition-colors">
                                <td className="p-4 font-bold text-gray-500 text-center">{index + 1}</td>
                                <td className="p-4 text-center">
                                    <button onClick={() => deleteOne(res._id)} className="text-gray-400 hover:text-red-600"><Trash2 size={18} /></button>
                                </td>
                                {Object.entries(res.answers).map(([key, value]: any) => (
                                    <td key={key} className={`p-4 border-r text-sm text-gray-700 ${key === 'role' ? 'font-bold text-purple-700 bg-purple-50/30' : ''}`}>
                                        {isFile(value) ? (
                                            <a href={`http://localhost:5000/${value.replace('\\', '/')}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 font-bold hover:underline">View File</a>
                                        ) : (
                                            <span className="block max-w-xs truncate" title={value}>{value}</span>
                                        )}
                                    </td>
                                ))}
                                <td className="p-4 text-xs font-mono text-gray-500">{new Date(res.createdAt).toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminResponses;