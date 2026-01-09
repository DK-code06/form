import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';

const AdminLogin = () => {
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    // ✅ NEW: Auto-redirect if already logged in
    useEffect(() => {
        const isAdmin = localStorage.getItem('isAdmin');
        if (isAdmin === 'true') {
            navigate('/admin/dashboard');
        }
    }, [navigate]);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        // Simple hardcoded check (You can change 'admin123' to whatever you want)
        if (password === 'admin123') {
            localStorage.setItem('isAdmin', 'true'); // Save login state
            navigate('/admin/dashboard');
        } else {
            alert('❌ Incorrect Password');
            setPassword(''); // Clear input on failure
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
            <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md text-center">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Lock size={32} className="text-blue-600" />
                </div>
                <h1 className="text-2xl font-black text-gray-800 mb-2">Admin Access</h1>
                <p className="text-gray-500 mb-6">Enter the master password to manage forms.</p>

                <form onSubmit={handleLogin} className="space-y-4">
                    <input 
                        type="password" 
                        placeholder="Enter Password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full border p-4 rounded-xl text-center text-lg tracking-widest focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                    <button type="submit" className="w-full bg-black text-white py-4 rounded-xl font-bold hover:bg-gray-800 transition transform active:scale-95">
                        Unlock Dashboard
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AdminLogin;