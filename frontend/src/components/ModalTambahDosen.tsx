import React, { useState, useEffect } from 'react';

interface ModalTambahDosenProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: { nama: string; kodeDosen: string; uid: string }) => void;
    errorField?: string | null;
}

const ModalTambahDosen: React.FC<ModalTambahDosenProps> = ({ isOpen, onClose, onSubmit, errorField }) => {
    const [formData, setFormData] = useState({ nama: '', kodeDosen: '', uid: '' });

    // Reset state saat modal ditutup
    useEffect(() => {
        if (!isOpen) {
            setFormData({ nama: '', kodeDosen: '', uid: '' });
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="absolute inset-0" onClick={onClose}></div>
            <div className="relative bg-white w-full max-w-[340px] rounded-2xl shadow-xl overflow-hidden p-6 animate-in fade-in zoom-in duration-200">
                <h2 className="text-xl font-semibold text-gray-800 mb-5">Daftarkan Dosen</h2>
                <form onSubmit={handleFormSubmit} className="space-y-4">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 uppercase ml-1">Kode Dosen</label>
                        <input 
                            required 
                            name="kodeDosen" 
                            type="text" 
                            value={formData.kodeDosen} 
                            onChange={handleInputChange} 
                            placeholder="Contoh: MKS001"
                            className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:border-[#38b6ff] text-sm text-gray-700 placeholder-gray-400 bg-white ${errorField === 'kodeDosen' ? 'border-red-500 ring-1 ring-red-100' : 'border-gray-300'}`} 
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 uppercase ml-1">Nama Dosen</label>
                        <input 
                            required 
                            name="nama" 
                            type="text" 
                            value={formData.nama} 
                            onChange={handleInputChange} 
                            placeholder="Contoh: Dr. Budi Santoso"
                            className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:border-[#38b6ff] text-sm text-gray-700 placeholder-gray-400 bg-white ${errorField === 'nama' ? 'border-red-500 ring-1 ring-red-100' : 'border-gray-300'}`} 
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 uppercase ml-1">UID Kartu</label>
                        <input 
                            required 
                            name="uid" 
                            type="text" 
                            value={formData.uid} 
                            onChange={handleInputChange} 
                            placeholder="Contoh: 04A1B2C3D4E5"
                            className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:border-[#38b6ff] text-sm text-gray-700 placeholder-gray-400 bg-white ${errorField === 'uid' ? 'border-red-500 ring-1 ring-red-100' : 'border-gray-300'}`} 
                        />
                    </div>

                    <button 
                        type="submit" 
                        className="w-full py-3 bg-[#38b6ff] hover:bg-[#2da3e8] active:scale-[0.98] text-white rounded-xl font-bold text-base transition-all shadow-sm mt-2"
                    >
                        Tambah Dosen
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ModalTambahDosen;
