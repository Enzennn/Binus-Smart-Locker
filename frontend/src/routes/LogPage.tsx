import { useState, useEffect } from 'react';
import { Search, ChevronDown, ArrowUpDown } from 'lucide-react';
import type { Log } from '../types/log';
import TabelLog from '../components/TabelLog';

const BASE_URL = 'http://localhost:5122/api';

const LogPage = () => {
    // State Management
    const [logList, setLogList] = useState<Log[]>([]);
    const [searchQuery, setSearchQuery] = useState('');

    // Fetch Data
    const fetchLogs = async () => {
        try {
            const response = await fetch(`${BASE_URL}/LogAkses`);
            if (response.ok) {
                const data = await response.json();
                setLogList(data);
            }
        } catch (error) {
            console.error('Error fetching logs:', error);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    // Filter Logic
    const filteredLogs = logList.filter((log) =>
        log.namaDosen.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="flex flex-col w-full h-full min-h-screen bg-[#f8f9fa]">
            {/* Header Utama */}
            <div className="w-full bg-white border-b border-gray-300 px-8 py-3">
                <h1 className="text-black font-bold text-xl">Riwayat Akses Loker</h1>
            </div>

            {/* Konten Utama */}
            <div className="px-8 py-4 space-y-2">
                {/* Filter Bar */}
                <div className="flex flex-row items-center gap-3">
                    {/* Search Bar */}
                    <div className="relative flex-1 max-w-4xl">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                            </svg>
                        </span>
                        <input
                            type="text"
                            placeholder="Cari Nama Dosen"
                            className="w-full pl-10 pr-4 py-1.5 bg-white border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-[#38b6ff] focus:border-[#38b6ff] transition-all"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="flex flex-row items-center gap-3">
                        {/* Date Filters */}
                        <div className="relative">
                            <div className="flex items-center justify-between px-3 py-1.5 bg-white border border-gray-300 rounded text-sm text-gray-400 min-w-[130px] cursor-pointer">
                                <span>Start Date</span>
                                <ChevronDown size={16} />
                            </div>
                        </div>

                        <div className="relative">
                            <div className="flex items-center justify-between px-3 py-1.5 bg-white border border-gray-300 rounded text-sm text-gray-400 min-w-[130px] cursor-pointer">
                                <span>End Date</span>
                                <ChevronDown size={16} />
                            </div>
                        </div>

                        {/* Floor Filter */}
                        <div className="relative">
                            <div className="flex items-center justify-between px-3 py-1.5 bg-white border border-gray-300 rounded text-sm text-gray-400 min-w-[100px] cursor-pointer">
                                <span>Floor</span>
                                <ChevronDown size={16} />
                            </div>
                        </div>

                        {/* Sort Filter */}
                        <div className="relative ">
                            <div className="flex items-center justify-between px-3 py-1.5 bg-white border border-gray-300 rounded text-sm text-gray-400 min-w-[130px] cursor-pointer">
                                <div className="flex items-center gap-2">
                                    <ArrowUpDown size={14} />
                                    <span>Newest</span>
                                </div>
                                <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                                    <ChevronDown size={16} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabel Kontainer */}
                <TabelLog logList={filteredLogs} />
            </div>
        </div>
    );
};

export default LogPage;
