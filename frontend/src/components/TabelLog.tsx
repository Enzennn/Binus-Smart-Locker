import React, { useState, useEffect } from 'react';
import type { Log } from '../types/log';
import ModalConfirmExport from './ModalConfirmExport';

interface TabelLogProps {
    logList: Log[];
    filters: {
        searchQuery: string;
        startDate: string;
        endDate: string;
        selectedFloor: string;
        sortOrder: string;
    };
}

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const TabelLog: React.FC<TabelLogProps> = ({ logList, filters }) => {
    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 15;

    // Export Modal State
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);

    // Reset ke halaman pertama jika list berubah (misal saat searching)
    useEffect(() => {
        setCurrentPage(1);
    }, [logList]);

    const totalPages = Math.ceil(logList.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = logList.slice(indexOfFirstItem, indexOfLastItem);

    const handleExport = () => {
        setIsExportModalOpen(true);
    };

    const confirmExport = () => {
        const { searchQuery, startDate, endDate, selectedFloor, sortOrder } = filters;
        
        // Build query string based on backend expectations
        const params = new URLSearchParams();
        if (searchQuery) params.append('search', searchQuery);
        if (selectedFloor) params.append('floor', selectedFloor);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        params.append('sort', sortOrder);

        // Redirect to the export endpoint
        window.location.href = `${BASE_URL}/LogAkses/export?${params.toString()}`;
    };

    // Helper to get dates for display in modal
    const getModalDates = () => {
        let start = filters.startDate;
        let end = filters.endDate;

        // If no filters, use the first and last items from the current logList
        if (!start && logList.length > 0) {
            const sortedDates = [...logList].sort((a, b) => new Date(a.accessAt).getTime() - new Date(b.accessAt).getTime());
            start = sortedDates[0].accessAt.split('T')[0];
        }
        
        if (!end && logList.length > 0) {
            const sortedDates = [...logList].sort((a, b) => new Date(a.accessAt).getTime() - new Date(b.accessAt).getTime());
            end = sortedDates[sortedDates.length - 1].accessAt.split('T')[0];
        }

        return { start, end };
    };

    const { start: modalStart, end: modalEnd } = getModalDates();

    return (
        <>
            <div className="bg-white border border-gray-300 rounded shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-[#38b6ff]">
                            <th className="px-6 py-2 text-white font-semibold text-xs border-r border-white/20">Lantai</th>
                            <th className="px-6 py-2 text-white font-semibold text-xs border-r border-white/20">Loker</th>
                            <th className="px-6 py-2 text-white font-semibold text-xs border-r border-white/20">Kode Dosen</th>
                            <th className="px-6 py-2 text-white font-semibold text-xs border-r border-white/20">Nama Dosen</th>
                            <th className="px-6 py-2 text-white font-semibold text-xs border-r border-white/20">UID</th>
                            <th className="px-6 py-2 text-white font-semibold text-xs border-r border-white/20">Status</th>
                            <th className="px-6 py-2 text-white font-semibold text-xs">Access at</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentItems.length > 0 ? (
                            currentItems.map((log, index) => (
                                <tr key={log.id} className={`${index % 2 === 1 ? 'bg-[#f2f2f2]' : 'bg-white'} border-b border-gray-200 text-xs text-gray-700`}>
                                    <td className="px-6 py-1.5 border-r border-gray-100">{log.lantai}</td>
                                    <td className="px-6 py-1.5 border-r border-gray-100">{log.loker}</td>
                                    <td className="px-6 py-1.5 border-r border-gray-100">{log.kodeDosen}</td>
                                    <td className="px-6 py-1.5 border-r border-gray-100">{log.namaDosen}</td>
                                    <td className="px-6 py-1.5 border-r border-gray-100">{log.uid}</td>
                                    <td className="px-6 py-1.5 border-r border-gray-100">
                                        <span className={`px-2 py-0.5 rounded-full font-semibold text-[10px] uppercase ${
                                            log.status === 'granted' 
                                            ? 'bg-green-100 text-green-700 border border-green-200' 
                                            : 'bg-red-100 text-red-700 border border-red-200'
                                        }`}>
                                            {log.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-1.5">{new Date(log.accessAt).toLocaleString()}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={7} className="px-6 py-8 text-center text-gray-400 italic text-xs">Data tidak tersedia</td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {/* Footer Tabel (Pagination) */}
                <div className="px-4 py-4 flex justify-between items-center bg-white border-t border-gray-200">
                    {/* Tombol Export */}
                    <button 
                        onClick={handleExport}
                        className="bg-[#38b6ff] hover:bg-[#2da1e5] text-white text-xs font-bold py-2 px-6 rounded-sm transition-colors shadow-sm active:scale-95"
                    >
                        Export to CSV
                    </button>

                    <div className="flex items-center gap-6">
                        <div className="text-gray-400 text-xs font-medium">
                            Showing {logList.length > 0 ? indexOfFirstItem + 1 : 0} to {Math.min(indexOfLastItem, logList.length)} of {logList.length} entries
                        </div>
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className={`px-2 py-0.5 bg-gray-100 border border-gray-300 rounded text-gray-500 hover:bg-gray-200 transition-colors text-xs ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                &lt;
                            </button>

                            {[...Array(totalPages)].map((_, i) => (
                                <button
                                    key={i + 1}
                                    onClick={() => setCurrentPage(i + 1)}
                                    className={`px-2 py-0.5 border rounded font-bold transition-all text-xs ${
                                        currentPage === i + 1
                                        ? 'bg-[#38b6ff] border-[#38b6ff] text-white shadow-sm'
                                        : 'bg-gray-100 border-gray-300 text-gray-500 hover:bg-gray-200'
                                    }`}
                                >
                                    {i + 1}
                                </button>
                            ))}

                            <button
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages || totalPages === 0}
                                className={`px-2 py-0.5 bg-gray-100 border border-gray-300 rounded text-gray-500 hover:bg-gray-200 transition-colors text-xs ${currentPage === totalPages || totalPages === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                &gt;
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <ModalConfirmExport 
                isOpen={isExportModalOpen}
                onClose={() => setIsExportModalOpen(false)}
                onConfirm={confirmExport}
                startDate={modalStart}
                endDate={modalEnd}
                floor={filters.selectedFloor}
            />
        </>
    );
};

export default TabelLog;
