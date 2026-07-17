import { useState, useEffect } from 'react';
import type { Loker } from '../types/loker';
import TabelLoker from '../components/TabelLoker';
import SearchBarLoker from '../components/SearchBarLoker';
import ModalTambahLoker from '../components/ModalTambahLoker';
import ModalEditLoker from '../components/ModalEditLoker';
import ModalDeleteLoker from '../components/ModalDeleteLoker';
import { toaster } from '../components/ui/toaster';

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const LokerPage = () => {
    // --- STATE MANAGEMENT ---
    const [lokerList, setLokerList] = useState<Loker[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedLoker, setSelectedLoker] = useState<Loker | null>(null);
    const [errorField, setErrorField] = useState<string | null>(null);

    // --- FETCH DATA ---
    const fetchLokers = async () => {
        try {
            const response = await fetch(`${BASE_URL}/Lokers`);
            if (response.ok) {
                const data = await response.json();
                setLokerList(data);
            }
        } catch (error) {
            console.error('Error fetching lokers:', error);
        }
    };

    useEffect(() => {
        fetchLokers();
    }, []);

    // --- LOGIKA FILTER ---
    const filteredLoker = lokerList.filter((loker) =>
        loker.loker.toLowerCase().includes(searchQuery.toLowerCase()) ||
        loker.lantai.toString().includes(searchQuery)
    );

    // --- HANDLERS ---
    const handleAddLoker = async (data: { lantai: number; loker: string }) => {
        try {
            const response = await fetch(`${BASE_URL}/Lokers`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });
            
            if (response.ok) {
                fetchLokers();
                setIsModalOpen(false);
                setErrorField(null);
                toaster.create({
                    title: "Loker berhasil ditambahkan",
                    type: "success",
                });
            } else if (response.status === 409) {
                const errorData = await response.json();
                setErrorField(errorData.field || null);
                toaster.create({
                    title: errorData.message || "Kode Loker sudah terdaftar",
                    type: "error",
                });
            } else {
                toaster.create({
                    title: "Gagal",
                    description: "Terjadi kesalahan saat menambahkan data.",
                    type: "error",
                });
            }
        } catch (error) {
            console.error('Error adding loker:', error);
            toaster.create({
                title: "Error",
                description: "Tidak dapat terhubung ke server.",
                type: "error",
            });
        }
    };

    const handleEditLoker = async (data: { id: number; lantai: number; loker: string; status: string }) => {
        try {
            const response = await fetch(`${BASE_URL}/Lokers/${data.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });
            
            if (response.ok) {
                fetchLokers();
                setIsEditModalOpen(false);
                setErrorField(null);
                toaster.create({
                    title: "Loker berhasil diperbarui",
                    type: "success",
                });
            } else if (response.status === 409) {
                const errorData = await response.json();
                setErrorField(errorData.field || null);
                toaster.create({
                    title: errorData.message || "Kode Loker sudah terdaftar",
                    type: "error",
                });
            } else {
                toaster.create({
                    title: "Gagal",
                    description: "Terjadi kesalahan saat memperbarui data.",
                    type: "error",
                });
            }
        } catch (error) {
            console.error('Error updating loker:', error);
            toaster.create({
                title: "Error",
                description: "Tidak dapat terhubung ke server.",
                type: "error",
            });
        }
    };

    const handleDelete = async (id: number) => {
        try {
            const response = await fetch(`${BASE_URL}/Lokers/${id}`, {
                method: 'DELETE',
            });
            
            if (response.ok) {
                setLokerList((prev) => prev.filter((l) => l.id !== id));
                setIsDeleteModalOpen(false);
            }
        } catch (error) {
            console.error('Error deleting loker:', error);
        }
    };

    return (
        <div className="flex flex-col w-full h-full min-h-screen bg-[#f8f9fa]">
            {/* Header Utama */}
            <div className="w-full bg-white border-b border-gray-300 px-8 py-3">
                <h1 className="text-black font-bold text-xl">Loker</h1>
            </div>

            {/* Konten Utama */}
            <div className="px-8 py-4 space-y-2">
                {/* Search & Add Bar */}
                <SearchBarLoker 
                    searchQuery={searchQuery} 
                    onSearchChange={setSearchQuery} 
                    onAddClick={() => setIsModalOpen(true)} 
                />

                {/* Tabel Kontainer */}
                {/* Tabel Kontainer */}
                <TabelLoker 
                    lokerList={filteredLoker} 
                    onDelete={(id) => {
                        const lokerObj = lokerList.find(l => l.id === id);
                        if (lokerObj) {
                            setSelectedLoker(lokerObj);
                            setIsDeleteModalOpen(true);
                        }
                    }} 
                    onEdit={(loker) => {
                        setSelectedLoker(loker);
                        setIsEditModalOpen(true);
                    }}
                />
            </div>

            {/* Modal Tambah Loker */}
            <ModalTambahLoker 
                isOpen={isModalOpen} 
                onClose={() => {
                    setIsModalOpen(false);
                    setErrorField(null);
                }} 
                onSubmit={handleAddLoker}
                errorField={errorField}
            />

            {/* Modal Edit Loker */}
            <ModalEditLoker 
                isOpen={isEditModalOpen} 
                onClose={() => {
                    setIsEditModalOpen(false);
                    setErrorField(null);
                }} 
                onSubmit={handleEditLoker} 
                loker={selectedLoker}
                errorField={errorField}
            />

            {/* Modal Delete Loker */}
            <ModalDeleteLoker
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDelete}
                lokerData={selectedLoker}
            />
        </div>
    );
};

export default LokerPage;
