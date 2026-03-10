import { useState } from 'react';
import type { Dosen } from '../types/dosen';
import TabelDosen from '../components/TabelDosen';
import SearchBarDosen from '../components/SearchBarDosen';
import ModalTambahDosen from '../components/ModalTambahDosen';

const DosenPage = () => {
    // --- STATE MANAGEMENT ---
    const [dosenList, setDosenList] = useState<Dosen[]>([
        { id: 1, nama: 'Budi Santoso', kodeDosen: 'D001', uid: 'UID-88221', createdAt: '2024-01-15' },
        { id: 2, nama: 'Siti Aminah', kodeDosen: 'D002', uid: 'UID-88222', createdAt: '2024-02-10' },
        { id: 3, nama: 'Agus Pratama', kodeDosen: 'D003', uid: 'UID-88223', createdAt: '2024-03-05' },
        { id: 4, nama: 'Dr. Ahmad Fauzi', kodeDosen: 'D004', uid: 'UID-88224', createdAt: '2024-03-10' },
        { id: 5, nama: 'Lia Permata', kodeDosen: 'D005', uid: 'UID-88225', createdAt: '2024-03-12' },
        { id: 6, nama: 'Rudi Hermawan', kodeDosen: 'D006', uid: 'UID-88226', createdAt: '2024-03-15' },
        { id: 7, nama: 'Dewi Lestari', kodeDosen: 'D007', uid: 'UID-88227', createdAt: '2024-03-18' },
        { id: 8, nama: 'Hendra Wijaya', kodeDosen: 'D008', uid: 'UID-88228', createdAt: '2024-03-20' },
        { id: 9, nama: 'Anita Sari', kodeDosen: 'D009', uid: 'UID-88229', createdAt: '2024-03-22' },
        { id: 10, nama: 'Bambang Subianto', kodeDosen: 'D010', uid: 'UID-88230', createdAt: '2024-03-25' },
        { id: 11, nama: 'Eka Putri', kodeDosen: 'D011', uid: 'UID-88231', createdAt: '2024-03-28' },
        { id: 12, nama: 'Fajar Ramadhan', kodeDosen: 'D012', uid: 'UID-88232', createdAt: '2024-04-01' },
        { id: 13, nama: 'Gita Gutawa', kodeDosen: 'D013', uid: 'UID-88233', createdAt: '2024-04-05' },
        { id: 14, nama: 'Hany Handayani', kodeDosen: 'D014', uid: 'UID-88234', createdAt: '2024-04-10' },
        { id: 15, nama: 'Iwan Fals', kodeDosen: 'D015', uid: 'UID-88235', createdAt: '2024-04-15' },
    ]);

    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    // --- LOGIKA FILTER ---
    const filteredDosen = dosenList.filter((dosen) =>
        dosen.nama.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // --- HANDLERS ---
    const handleAddDosen = (data: { nama: string; kodeDosen: string; uid: string }) => {
        const newDosen: Dosen = {
            id: Date.now(),
            ...data,
            createdAt: new Date().toISOString().split('T')[0],
        };
        setDosenList((prev) => [newDosen, ...prev]);
        setIsModalOpen(false);
    };

    const handleDelete = (id: number) => {
        if (window.confirm('Apakah Anda yakin ingin menghapus dosen ini?')) {
            setDosenList((prev) => prev.filter((d) => d.id !== id));
        }
    };

    return (
        <div className="flex flex-col w-full h-full min-h-screen bg-[#f8f9fa]">
            {/* Header Utama */}
            <div className="w-full bg-white border-b border-gray-300 px-8 py-3">
                <h1 className="text-black font-bold text-xl">Daftar Dosen</h1>
            </div>

            {/* Konten Utama */}
            <div className="px-8 py-4 space-y-2">
                {/* Search & Add Bar */}
                <SearchBarDosen 
                    searchQuery={searchQuery} 
                    onSearchChange={setSearchQuery} 
                    onAddClick={() => setIsModalOpen(true)} 
                />

                {/* Tabel Kontainer */}
                <TabelDosen 
                    dosenList={filteredDosen} 
                    onDelete={handleDelete} 
                />
            </div>

            {/* Modal Tambah */}
            <ModalTambahDosen 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                onSubmit={handleAddDosen} 
            />
        </div>
    );
};

export default DosenPage;
