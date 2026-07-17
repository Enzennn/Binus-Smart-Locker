import React, { useState, useEffect } from 'react';
import type { Loker } from '../types/loker';

interface ModalEditLokerProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: { id: number; lantai: number; loker: string; status: string }) => void;
    loker: Loker | null;
    errorField?: string | null;
}

const ModalEditLoker: React.FC<ModalEditLokerProps> = ({ isOpen, onClose, onSubmit, loker, errorField }) => {
    const [formData, setFormData] = useState({ 
        id: 0,
        lantai: 0, 
        loker: '',
        status: 'maintenance'
    });

    // Populate form ketika modal dibuka dan ada data loker
    useEffect(() => {
        if (isOpen && loker) {
            setFormData({
                id: loker.id,
                lantai: loker.lantai,
                loker: loker.loker,
                status: loker.status
            });
        }
    }, [isOpen, loker]);

    // Reset state saat modal ditutup
    useEffect(() => {
        if (!isOpen) {
            // Delay reset sedikit untuk mencegah flash saat animasi
            const timer = setTimeout(() => {
                setFormData({ id: 0, lantai: 0, loker: '', status: 'maintenance' });
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    if (!isOpen || !loker) return null;

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        if (name === 'lantai') {
            // lantai adalah number
            setFormData((prev) => ({ ...prev, [name]: value ? parseInt(value) : 0 }));
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
    };

    const toggleStatus = () => {
        setFormData((prev) => ({
            ...prev,
            status: prev.status === 'maintenance' ? 'available' : 'maintenance'
        }));
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };

    // Tentukan style tombol berdasarkan status
    const getStatusButtonStyle = () => {
        if (formData.status === 'maintenance') {
            // Status maintenance → tombol hijau glowing untuk switch ke Available
            return 'bg-green-500 shadow-[0_0_20px_rgba(34,197,94,0.6)] hover:shadow-[0_0_25px_rgba(34,197,94,0.8)]';
        } else {
            // Status available → tombol kuning glowing untuk switch ke Maintenance
            return 'bg-yellow-500 shadow-[0_0_20px_rgba(234,179,8,0.6)] hover:shadow-[0_0_25px_rgba(234,179,8,0.8)]';
        }
    };

    const getStatusButtonText = () => {
        return formData.status === 'maintenance' ? 'Available' : 'Maintenance';
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="absolute inset-0" onClick={onClose}></div>
            <div className="relative bg-white w-full max-w-[340px] rounded-2xl shadow-xl overflow-hidden p-6 animate-in fade-in zoom-in duration-200">
                <h2 className="text-xl font-semibold text-gray-800 mb-5">Edit Loker</h2>
                <form onSubmit={handleFormSubmit} className="space-y-4">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 uppercase ml-1">Lantai</label>
                        <input 
                            required 
                            name="lantai" 
                            type="number" 
                            min="1"
                            value={formData.lantai || ''}
                            onChange={handleInputChange}
                            placeholder="Contoh: 1"
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:border-[#38b6ff] text-sm text-gray-700 placeholder-gray-400 bg-white" 
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 uppercase ml-1">Kode Loker</label>
                        <input 
                            required 
                            name="loker" 
                            type="text" 
                            value={formData.loker} 
                            onChange={handleInputChange} 
                            placeholder="Contoh: L001"
                            className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:border-[#38b6ff] text-sm text-gray-700 placeholder-gray-400 bg-white ${errorField === 'loker' ? 'border-red-500 ring-1 ring-red-100' : 'border-gray-300'}`} 
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 uppercase ml-1">Status Loker</label>
                        <button
                            type="button"
                            onClick={toggleStatus}
                            className={`w-full py-3 text-white rounded-xl font-bold text-base transition-all ${getStatusButtonStyle()} active:scale-[0.98]`}
                        >
                            {getStatusButtonText()}
                        </button>
                        <p className="text-xs text-gray-500 ml-1 mt-1">
                            Status saat ini: <span className="font-semibold">{formData.status === 'maintenance' ? 'Maintenance' : 'Available'}</span>
                        </p>
                    </div>

                    <div className="pt-2">
                        <button 
                            type="submit" 
                            className="w-full py-3 bg-[#38b6ff] text-white rounded-xl font-bold text-base transition-all shadow-sm hover:bg-[#2da3e8] active:scale-[0.98]"
                        >
                            Update Loker
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ModalEditLoker;
