import { useState, useEffect } from 'react';
import type { Dosen } from '../types/dosen';
import TabelDosen from '../components/TabelDosen';
import SearchBarDosen from '../components/SearchBarDosen';
import ModalTambahDosen from '../components/ModalTambahDosen';
import ModalEditDosen from '../components/ModalEditDosen';
import ModalDeleteDosen from '../components/ModalDeleteDosen';
import { toaster } from '../components/ui/toaster';

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const DosenPage = () => {
    // --- STATE MANAGEMENT ---
    const [dosenList, setDosenList] = useState<Dosen[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedDosen, setSelectedDosen] = useState<Dosen | null>(null);
    const [errorField, setErrorField] = useState<string | null>(null);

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
        dosen.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dosen.kodeDosen.toLowerCase().includes(searchQuery.toLowerCase())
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
                setErrorField(null);
                toaster.create({
                    title: "Dosen berhasil ditambahkan",
                    type: "success",
                });
            } else if (response.status === 409) {
                const errorData = await response.json();
                setErrorField(errorData.field || null);
                toaster.create({
                    title: errorData.message || "Dosen sudah terdaftar",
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
            console.error('Error adding dosen:', error);
            toaster.create({
                title: "Error",
                description: "Tidak dapat terhubung ke server.",
                type: "error",
            });
        }
    };



    const handleDelete = async (id: number) => {
        try {
            const response = await fetch(`${BASE_URL}/Dosens/${id}`, {
                method: 'DELETE',
            });
            
            if (response.ok) {
                setDosenList((prev) => prev.filter((d) => d.id !== id));
                setIsDeleteModalOpen(false);
                setSelectedDosen(null);
                toaster.create({
                    title: "Dosen berhasil dihapus",
                    type: "success",
                });
            }
        } catch (error) {
            console.error('Error deleting dosen:', error);
            toaster.create({
                title: "Error",
                description: "Gagal menghapus data.",
                type: "error",
            });
        }
    };

    // Open delete modal
    const openDeleteModal = (dosen: Dosen) => {
        setSelectedDosen(dosen);
        setIsDeleteModalOpen(true);
    };

    // Open edit modal with selected dosen
    const handleEdit = (dosen: Dosen) => {
        setSelectedDosen(dosen);
        setIsEditModalOpen(true);
    };

    // Submit edit (PUT)
    const handleEditDosen = async (data: Dosen) => {
        try {
            const response = await fetch(`${BASE_URL}/Dosens/${data.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (response.ok) {
                fetchDosens();
                setIsEditModalOpen(false);
                setSelectedDosen(null);
                setErrorField(null);
            } else if (response.status === 409) {
                const errorData = await response.json();
                setErrorField(errorData.field || null);
                toaster.create({
                    title: errorData.message || "Dosen sudah terdaftar",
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
            console.error('Error editing dosen:', error);
            toaster.create({
                title: "Error",
                description: "Tidak dapat terhubung ke server.",
                type: "error",
            });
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
                    onDelete={openDeleteModal}
                    onEdit={handleEdit}
                />
            </div>

            {/* Modal Tambah */}
            <ModalTambahDosen 
                isOpen={isModalOpen} 
                onClose={() => {
                    setIsModalOpen(false);
                    setErrorField(null);
                }} 
                onSubmit={handleAddDosen}
                errorField={errorField}
            />

            {/* Modal Edit */}
            <ModalEditDosen
                isOpen={isEditModalOpen}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setSelectedDosen(null);
                    setErrorField(null);
                }}
                onSubmit={handleEditDosen}
                dosenData={selectedDosen}
                errorField={errorField}
            />

            {/* Modal Konfirmasi Delete */}
            <ModalDeleteDosen
                isOpen={isDeleteModalOpen}
                onClose={() => {
                    setIsDeleteModalOpen(false);
                    setSelectedDosen(null);
                }}
                onConfirm={handleDelete}
                dosenData={selectedDosen}
            />
        </div>
    );
};

export default DosenPage;
