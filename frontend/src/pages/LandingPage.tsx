import { Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-purple-50 flex flex-col items-center justify-center p-6 relative overflow-hidden">
            
            {/* Background Decorative Blobs */}
            <div className="absolute top-0 left-0 w-64 h-64 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>

            <div className="z-10 bg-white/80 backdrop-blur-xl p-10 rounded-3xl shadow-2xl max-w-2xl w-full text-center border border-white/50">
                
                {/* 🏢 COMPANY LOGO */}
                <img 
                    src="/logo.png" 
                    alt="Synnoviq Logo" 
                    className="h-24 mx-auto mb-6 object-contain hover:scale-105 transition-transform duration-300"
                />

                {/* 🏢 COMPANY NAME */}
                <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-2 tracking-tight">
                    SYNNOVIQ TECHNOLOGIES
                </h1>
                <p className="text-sm font-bold text-purple-600 tracking-[0.2em] uppercase mb-8">
                    PRIVATE LIMITED
                </p>

                <div className="w-16 h-1 bg-gradient-to-r from-purple-500 to-blue-500 mx-auto rounded-full mb-8"></div>

                <div className="bg-blue-50 border border-blue-100 p-6 rounded-2xl mb-8 text-left relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                    <h3 className="text-blue-900 font-bold text-lg mb-2 flex items-center gap-2">
                        👋 Candidate Instructions
                    </h3>
                    <p className="text-blue-800/80 text-sm leading-relaxed">
                        Welcome to our official recruitment portal. To maintain security, this page does not list public forms. 
                        Please use the <strong>Unique Application Link</strong> sent to your email or WhatsApp by our HR team.
                    </p>
                </div>

                <div className="flex justify-center gap-4 text-xs text-gray-400 font-medium">
                    <span>© 2026 Synnoviq Technologies</span>
                    <span>•</span>
                    <span className="flex items-center gap-1 cursor-pointer hover:text-purple-600 transition" onClick={() => navigate('/admin')}>
                        <Lock size={10} /> Admin Access
                    </span>
                </div>
            </div>
        </div>
    );
};

export default LandingPage;