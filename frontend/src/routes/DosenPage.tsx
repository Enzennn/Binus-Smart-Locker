import { useState, useEffect } from 'react';
import type { Dosen } from '../types/dosen';
import TabelDosen from '../components/TabelDosen';
import SearchBarDosen from '../components/SearchBarDosen';
import ModalTambahDosen from '../components/ModalTambahDosen';
import ModalEditDosen from '../components/ModalEditDosen';

const BASE_URL = 'http://localhost:5122/api';

const DosenPage = () => {
    // --- STATE MANAGEMENT ---
    const [dosenList, setDosenList] = useState<Dosen[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedDosen, setSelectedDosen] = useState<Dosen | null>(null);

    // --- FETCH DATA ---
    const fetchDosens = async () => {
        try {
            const response = await fetch(`${BASE_URL}/Dosens`);
            if (response.ok) {
                const data = await response.json();
                setDosenList(data);
            }
        } catch (error) {
            console.error('Error fetching dosens:', error);
        }
    };

    useEffect(() => {
        fetchDosens();
    }, []);

    // --- LOGIKA FILTER ---
    const filteredDosen = dosenList.filter((dosen) =>
        dosen.nama.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // --- HANDLERS ---
    const handleAddDosen = async (data: { nama: string; kodeDosen: string; uid: string }) => {
        try {
            const response = await fetch(`${BASE_URL}/Dosens`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });
            
            if (response.ok) {
                fetchDosens();
                setIsModalOpen(false);
            }
        } catch (error) {
            console.error('Error adding dosen:', error);
        }
    };

    const handleEditDosen = async (data: Dosen) => {
        try {
            const response = await fetch(`${BASE_URL}/Dosens/${data.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });
            
            if (response.ok) {
                fetchDosens();
                setIsEditModalOpen(false);
                setSelectedDosen(null);
            }
        } catch (error) {
            console.error('Error editing dosen:', error);
        }
    };

    const openEditModal = (dosen: Dosen) => {
        setSelectedDosen(dosen);
        setIsEditModalOpen(true);
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Apakah Anda yakin ingin menghapus dosen ini?')) {
            try {
                const response = await fetch(`${BASE_URL}/Dosens/${id}`, {
                    method: 'DELETE',
                });
                
                if (response.ok) {
                    setDosenList((prev) => prev.filter((d) => d.id !== id));
                }
            } catch (error) {
                console.error('Error deleting dosen:', error);
            }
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
                    onEdit={openEditModal}
                />
            </div>

            {/* Modal Tambah */}
            <ModalTambahDosen 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                onSubmit={handleAddDosen} 
            />

            {/* Modal Edit */}
<<<<<<< HEAD
=======
            <ModalEditDosen
                isOpen={isEditModalOpen}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setSelectedDosen(null);
                }}
                onSubmit={handleEditDosen}
                dosenData={selectedDosen}
            />
>>>>>>> 04e236d86d04eb065e04b7824780f390f1e8223f
        </div>
    );
};

export default DosenPage;
