import { useNavigate } from 'react-router-dom';
import { LogOut, User } from 'lucide-react';

const Header = () => {
    const navigate = useNavigate();
    const user = localStorage.getItem('user') || 'User';

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    return (
        <div className='flex flex-row w-full bg-slate-50 justify-between items-center px-6 py-3 shadow-sm border-b border-gray-200'>
            <div className="font-bold text-[#0097DA]">
                BINUS | <span className="text-gray-600 font-medium text-sm">Smart Locker Management System</span>
            </div>
            
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-full">
                    <User size={14} className="text-gray-500" />
                    <span className="text-xs font-semibold text-gray-700">{user}</span>
                </div>
                
                <button 
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-xs font-bold text-red-500 hover:text-red-700 transition-colors"
                >
                    <LogOut size={16} />
                    LOGOUT
                </button>
            </div>
        </div>
    )
}

export default Header