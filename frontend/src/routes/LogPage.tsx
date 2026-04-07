import { useState } from 'react';
import { Search, ChevronDown, ArrowUpDown } from 'lucide-react';
import type { Log } from '../types/log';
import TabelLog from '../components/TabelLog';

const LogPage = () => {
    // Dummy Data
    const [logList] = useState<Log[]>([
        { id: 1, lantai: 'Lantai 1', loker: 'L001', kodeDosen: 'D001', namaDosen: 'Budi Santoso', accessAt: '2024-04-01 10:00:00' },
        { id: 2, lantai: 'Lantai 2', loker: 'L005', kodeDosen: 'D002', namaDosen: 'Siti Aminah', accessAt: '2024-04-01 10:15:00' },
        { id: 3, lantai: 'Lantai 1', loker: 'L002', kodeDosen: 'D003', namaDosen: 'Agus Pratama', accessAt: '2024-04-01 11:30:00' },
        { id: 4, lantai: 'Lantai 3', loker: 'L010', kodeDosen: 'D004', namaDosen: 'Dr. Ahmad Fauzi', accessAt: '2024-04-01 13:45:00' },
        { id: 5, lantai: 'Lantai 2', loker: 'L008', kodeDosen: 'D005', namaDosen: 'Lia Permata', accessAt: '2024-04-01 14:00:00' },
        { id: 6, lantai: 'Lantai 1', loker: 'L003', kodeDosen: 'D006', namaDosen: 'Rudi Hermawan', accessAt: '2024-04-01 15:20:00' },
        { id: 7, lantai: 'Lantai 3', loker: 'L012', kodeDosen: 'D007', namaDosen: 'Dewi Lestari', accessAt: '2024-04-01 16:10:00' },
        { id: 8, lantai: 'Lantai 1', loker: 'L004', kodeDosen: 'D008', namaDosen: 'Hendra Wijaya', accessAt: '2024-04-01 17:05:00' },
        { id: 9, lantai: 'Lantai 2', loker: 'L007', kodeDosen: 'D009', namaDosen: 'Anita Sari', accessAt: '2024-04-02 08:30:00' },
        { id: 10, lantai: 'Lantai 3', loker: 'L015', kodeDosen: 'D010', namaDosen: 'Bambang Subianto', accessAt: '2024-04-02 09:15:00' },
        { id: 11, lantai: 'Lantai 1', loker: 'L006', kodeDosen: 'D011', namaDosen: 'Eka Putri', accessAt: '2024-04-02 10:00:00' },
        { id: 12, lantai: 'Lantai 2', loker: 'L009', kodeDosen: 'D012', namaDosen: 'Fajar Ramadhan', accessAt: '2024-04-02 11:20:00' },
        { id: 13, lantai: 'Lantai 3', loker: 'L011', kodeDosen: 'D013', namaDosen: 'Gita Gutawa', accessAt: '2024-04-02 12:45:00' },
        { id: 14, lantai: 'Lantai 1', loker: 'L007', kodeDosen: 'D014', namaDosen: 'Hany Handayani', accessAt: '2024-04-02 14:30:00' },
        { id: 15, lantai: 'Lantai 2', loker: 'L014', kodeDosen: 'D015', namaDosen: 'Iwan Fals', accessAt: '2024-04-02 16:00:00' },
        { id: 16, lantai: 'Lantai 3', loker: 'L018', kodeDosen: 'D001', namaDosen: 'Budi Santoso', accessAt: '2024-04-03 09:00:00' },
    ]);

    const [searchQuery, setSearchQuery] = useState('');

    // Filter Logic
    const filteredLogs = logList.filter((log) =>
        log.namaDosen.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="flex flex-col w-full h-full min-h-screen bg-[#f8f9fa]">
            {/* Header Utama */}
            <div className="w-full bg-white border-b border-gray-300 px-8 py-3">
                <h1 className="text-black font-bold text-xl">Riwayat akses Loker</h1>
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
