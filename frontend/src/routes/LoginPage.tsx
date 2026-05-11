import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Logika login statis
        if (username === 'admin' && password === 'admin') {
            setError('');
            localStorage.setItem('role', 'Admin');
            localStorage.setItem('user', 'Administrator');
            navigate('/dosen'); // Berpindah ke halaman dosen
        } else if (username === 'staff' && password === 'staff') {
            setError('');
            localStorage.setItem('role', 'Building Management');
            localStorage.setItem('user', 'Staff Loker');
            navigate('/dosen');
        } else {
            setError('Username atau Password salah!');
            alert('Username atau Password salah!');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-[#38b6ff] p-4 font-sans">
            {/* Login Card */}
            <div className="bg-white w-full max-w-[380px] rounded-xl shadow-2xl p-10 flex flex-col items-center">
                
                {/* Logo Section */}
                <div className="mb-10 w-full flex justify-center">
                    <img 
                        src="https://upload.wikimedia.org/wikipedia/id/thumb/a/ad/Binus_University_logo.svg/1200px-Binus_University_logo.svg.png" 
                        alt="BINUS University Logo" 
                        className="h-24 object-contain"
                    />
                </div>

                {/* Form Section */}
                <form onSubmit={handleLogin} className="w-full space-y-4">
                    
                    {/* Username Input */}
                    <div className="relative group">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 group-focus-within:text-[#38b6ff] transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                            </svg>
                        </span>
                        <input
                            type="text"
                            placeholder="Username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-[#f2f2f2] border-none rounded-lg focus:ring-2 focus:ring-[#38b6ff] focus:bg-white text-gray-700 placeholder-gray-400 transition-all outline-none"
                            required
                        />
                    </div>

                    {/* Password Input */}
                    <div className="relative group">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 group-focus-within:text-[#38b6ff] transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                            </svg>
                        </span>
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-[#f2f2f2] border-none rounded-lg focus:ring-2 focus:ring-[#38b6ff] focus:bg-white text-gray-700 placeholder-gray-400 transition-all outline-none"
                            required
                        />
                    </div>

                    {/* Error Message */}
                    {error && (
                        <p className="text-red-500 text-xs text-center font-medium animate-pulse">
                            {error}
                        </p>
                    )}

                    {/* Login Button */}
                    <button
                        type="submit"
                        className="w-full py-3 mt-4 bg-[#38b6ff] text-white rounded-lg font-bold text-lg hover:bg-[#2da3e8] shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
                    >
                        Login
                    </button>
                </form>

                {/* Optional: Footer Text */}
                <div className="mt-8 text-center">
                    <p className="text-gray-300 text-[10px] uppercase tracking-widest font-bold">
                        Smart Locker Access
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;