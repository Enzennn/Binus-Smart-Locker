import React, { useState, useEffect } from 'react';
import type { Loker } from '../types/loker';

interface TabelLokerProps {
    lokerList: Loker[];
    onDelete: (id: number) => void;
    onEdit: (loker: Loker) => void;
}

const TabelLoker: React.FC<TabelLokerProps> = ({ lokerList, onDelete, onEdit }) => {
    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 15;

    // Reset ke halaman pertama jika list berubah (misal saat searching)
    useEffect(() => {
        setCurrentPage(1);
    }, [lokerList]);

    const totalPages = Math.ceil(lokerList.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = lokerList.slice(indexOfFirstItem, indexOfLastItem);

    return (
        <div className="bg-white border border-gray-300 rounded shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-[#38b6ff]">
                        <th className="px-6 py-2 text-white font-semibold text-xs border-r border-white/20">Floor</th>
                        <th className="px-6 py-2 text-white font-semibold text-xs border-r border-white/20">Kode Loker</th>
                        <th className="px-6 py-2 text-white font-semibold text-xs border-r border-white/20">Status</th>
                        <th className="px-6 py-2 text-white font-semibold text-xs border-r border-white/20">Created at</th>
                        <th className="px-6 py-2 text-white font-semibold text-xs text-center">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {currentItems.length > 0 ? (
                        currentItems.map((loker, index) => (
                            <tr key={loker.id} className={`${index % 2 === 1 ? 'bg-[#f2f2f2]' : 'bg-white'} border-b border-gray-200 text-xs text-gray-700`}>
                                <td className="px-6 py-1.5 border-r border-gray-100">{loker.lantai}</td>
                                <td className="px-6 py-1.5 border-r border-gray-100">{loker.loker}</td>
                                <td className="px-6 py-1.5 border-r border-gray-100">
                                    <span className={`px-2 py-1 rounded text-xs font-semibold ${loker.status === 'available' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                        {loker.status === 'available' ? 'Available' : 'Maintenance'}
                                    </span>
                                </td>
                                <td className="px-6 py-1.5 border-r border-gray-100">{new Date(loker.createdAt).toLocaleDateString()}</td>
                                <td className="px-6 py-1.5">
                                    <div className="flex justify-center gap-2">
                                        <button onClick={() => onEdit(loker)} className="p-1 text-blue-500 hover:bg-blue-50 rounded-md transition-colors" title="Edit">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                            </svg>
                                        </button>
                                        <button onClick={() => onDelete(loker.id)} className="p-1 text-red-500 hover:bg-red-50 rounded-md transition-colors" title="Hapus">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={5} className="px-6 py-8 text-center text-gray-400 italic text-xs">Data tidak tersedia</td>
                        </tr>
                    )}
                </tbody>
            </table>

            {/* Footer Tabel (Pagination Dinamis) */}
            <div className="px-6 py-2 flex justify-between items-center bg-white border-t border-gray-200">
                <div className="text-gray-500 text-xs font-medium">
                    Showing {lokerList.length > 0 ? indexOfFirstItem + 1 : 0} to {Math.min(indexOfLastItem, lokerList.length)} of {lokerList.length} entries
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
    );
};

export default TabelLoker;
