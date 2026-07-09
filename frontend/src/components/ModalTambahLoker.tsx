import React, { useState, useEffect } from 'react';

interface ModalTambahLokerProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: { floor: string; kodeLoker: string }) => void;
}

const ModalTambahLoker: React.FC<ModalTambahLokerProps> = ({ isOpen, onClose, onSubmit }) => {
    const [formData, setFormData] = useState({ floor: '', kodeLoker: '' });

    // Reset state saat modal ditutup
    useEffect(() => {
        if (!isOpen) {
            setFormData({ floor: '', kodeLoker: '' });
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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
                <h2 className="text-xl font-semibold text-gray-800 mb-5">Tambah Loker</h2>
                <form onSubmit={handleFormSubmit} className="space-y-4">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 uppercase ml-1">Lantai</label>
                        <select 
                            required 
                            name="floor" 
                            value={formData.floor} 
                            onChange={handleInputChange}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:border-[#38b6ff] text-sm text-gray-700 bg-white"
                        >
                            <option value="" disabled>Pilih Lantai</option>
                            <option value="Floor 1">Floor 1</option>
                            <option value="Floor 2">Floor 2</option>
                            <option value="Floor 3">Floor 3</option>
                            <option value="Floor 4">Floor 4</option>
                            <option value="Floor 5">Floor 5</option>
                        </select>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 uppercase ml-1">Kode Loker</label>
                        <input 
                            required 
                            name="kodeLoker" 
                            type="text" 
                            value={formData.kodeLoker} 
                            onChange={handleInputChange} 
                            placeholder="Contoh: L001"
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:border-[#38b6ff] text-sm text-gray-700 placeholder-gray-400 bg-white" 
                        />
                    </div>

                    <div className="pt-2">
                        <button 
                            type="submit" 
                            className="w-full py-3 bg-[#38b6ff] text-white rounded-xl font-bold text-base transition-all shadow-sm hover:bg-[#2da3e8] active:scale-[0.98]"
                        >
                            Tambah Loker
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ModalTambahLoker;
