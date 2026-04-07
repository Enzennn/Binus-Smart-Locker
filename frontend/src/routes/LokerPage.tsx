import { useState } from 'react';
import type { Loker } from '../types/loker';
import TabelLoker from '../components/TabelLoker';
import SearchBarLoker from '../components/SearchBarLoker';
import ModalTambahLoker from '../components/ModalTambahLoker';

const LokerPage = () => {
    // --- STATE MANAGEMENT ---
    const [lokerList, setLokerList] = useState<Loker[]>([
        { id: 1, floor: 'Floor 1', kodeLoker: 'L001', createdAt: '2024-01-15' },
        { id: 2, floor: 'Floor 1', kodeLoker: 'L002', createdAt: '2024-02-10' },
        { id: 3, floor: 'Floor 2', kodeLoker: 'L003', createdAt: '2024-03-05' },
        { id: 4, floor: 'Floor 2', kodeLoker: 'L004', createdAt: '2024-03-10' },
        { id: 5, floor: 'Floor 3', kodeLoker: 'L005', createdAt: '2024-03-12' },
        { id: 6, floor: 'Floor 3', kodeLoker: 'L006', createdAt: '2024-03-15' },
        { id: 7, floor: 'Floor 4', kodeLoker: 'L007', createdAt: '2024-03-18' },
        { id: 8, floor: 'Floor 4', kodeLoker: 'L008', createdAt: '2024-03-20' },
        { id: 9, floor: 'Floor 5', kodeLoker: 'L009', createdAt: '2024-03-22' },
        { id: 10, floor: 'Floor 5', kodeLoker: 'L010', createdAt: '2024-03-25' },
    ]);

    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    // --- LOGIKA FILTER ---
    const filteredLoker = lokerList.filter((loker) =>
        loker.kodeLoker.toLowerCase().includes(searchQuery.toLowerCase()) ||
        loker.floor.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // --- HANDLERS ---
    const handleAddLoker = (data: { floor: string; kodeLoker: string }) => {
        const newLoker: Loker = {
            id: Date.now(),
            ...data,
            createdAt: new Date().toISOString().split('T')[0],
        };
        setLokerList((prev) => [newLoker, ...prev]);
        setIsModalOpen(false);
    };

    const handleDelete = (id: number) => {
        if (window.confirm('Apakah Anda yakin ingin menghapus loker ini?')) {
            setLokerList((prev) => prev.filter((l) => l.id !== id));
        }
    };

    return (
        <div className="flex flex-col w-full h-full min-h-screen bg-[#f8f9fa]">
            {/* Header Utama */}
            <div className="w-full bg-white border-b border-gray-300 px-8 py-3">
                <h1 className="text-black font-bold text-2xl">Locker</h1>
            </div>

            {/* Konten Utama */}
            <div className="px-8 py-4 space-y-4">
                {/* Search & Add Bar */}
                <SearchBarLoker 
                    searchQuery={searchQuery} 
                    onSearchChange={setSearchQuery} 
                    onAddClick={() => setIsModalOpen(true)} 
                />

                {/* Tabel Kontainer */}
                <TabelLoker 
                    lokerList={filteredLoker} 
                    onDelete={handleDelete} 
                />
            </div>

            {/* Modal Tambah Loker */}
            <ModalTambahLoker 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                onSubmit={handleAddLoker} 
            />
        </div>
    );
};

export default LokerPage;
