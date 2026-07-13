import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import logoBinus from '../assets/logo_binus.png';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        
        try {
            const { data, error: authError } = await supabase.auth.signInWithPassword({
                email: email,
                password: password,
            });

            if (authError) {
                setError('Email atau Password salah!');
            } else if (data.user) {
                // Simpan info user minimal ke localStorage jika dibutuhkan komponen lain
                localStorage.setItem('user', data.user.email || '');
                localStorage.setItem('role', 'User'); // Bisa disesuaikan nanti dengan metadata
                navigate('/dosen');
            }
        } catch (err) {
            console.error('Login error:', err);
            setError('Terjadi kesalahan saat login.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-[#38b6ff] p-4 font-sans">
            {/* Login Card */}
            <div className="bg-white w-full max-w-[380px] rounded-xl shadow-2xl p-10 flex flex-col items-center">
                
                {/* Logo Section */}
                <div className="mb-10 w-full flex justify-center">
                    <img 
                        src={logoBinus} 
                        alt="BINUS University Logo" 
                        className="h-24 object-contain"
                    />
                </div>

                {/* Form Section */}
                <form onSubmit={handleLogin} className="w-full space-y-4">
                    
                    {/* Email Input */}
                    <div className="relative group">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 group-focus-within:text-[#38b6ff] transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                                <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                            </svg>
                        </span>
                        <input
                            type="email"
                            placeholder="Email Address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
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
                        disabled={isLoading}
                        className={`w-full py-3 mt-4 bg-[#38b6ff] text-white rounded-lg font-bold text-lg hover:bg-[#2da3e8] shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                        {isLoading ? (
                            <>
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <span>Logging in...</span>
                            </>
                        ) : 'Login'}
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