import React, { useState, useEffect, useRef } from 'react';
import type { Dosen } from '../types/dosen';

interface ModalEditDosenProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: Dosen) => void;
    dosenData: Dosen | null;
    errorField?: string | null;
}

const ModalEditDosen: React.FC<ModalEditDosenProps> = ({ isOpen, onClose, onSubmit, dosenData, errorField }) => {
    const [formData, setFormData] = useState<Dosen | null>(null);
    const [isScanning, setIsScanning] = useState(false);
    const uidInputRef = useRef<HTMLInputElement>(null);

    // Populate data saat modal dibuka
    useEffect(() => {
        if (isOpen && dosenData) {
            setFormData({ ...dosenData });
        }
    }, [isOpen, dosenData]);

    // Auto-focus logic saat pemindaian aktif
    useEffect(() => {
        if (isScanning && uidInputRef.current) {
            uidInputRef.current.focus();
        }
    }, [isScanning]);

    if (!isOpen || !formData) return null;

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => prev ? ({ ...prev, [name]: value }) : null);
        
        // Berhenti memindai secara otomatis jika UID sudah terisi
        if (name === 'uid' && value.length > 5 && isScanning) {
            setIsScanning(false);
        }
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData) {
            onSubmit(formData);
        }
    };

    const toggleScanning = () => {
        setIsScanning(!isScanning);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="absolute inset-0" onClick={onClose}></div>
            <div className="relative bg-white w-full max-w-[340px] rounded-2xl shadow-xl overflow-hidden p-6 animate-in fade-in zoom-in duration-200">
                <h2 className="text-xl font-semibold text-gray-800 mb-5">Edit Data Dosen</h2>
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
                        <div className="relative">
                        <span className={`absolute inset-y-0 left-0 flex items-center pl-4 ${isScanning ? 'text-[#38b6ff]' : (errorField === 'uid' ? 'text-red-400' : 'text-gray-400')}`}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm5 3h.01" />
                            </svg>
                        </span>
                        <input 
                            ref={uidInputRef}
                            required 
                            name="uid" 
                            type="text" 
                            value={formData.uid || ''} 
                            onChange={handleInputChange} 
                            placeholder="Contoh: 04A1B2C3D4E5"
                            readOnly={!isScanning}
                            className={`w-full pl-11 pr-4 py-2.5 border rounded-xl focus:outline-none transition-all text-sm text-gray-700 placeholder-gray-400 ${isScanning ? 'border-[#38b6ff] bg-blue-50 ring-2 ring-blue-100' : (errorField === 'uid' ? 'border-red-500 bg-red-50 ring-2 ring-red-100' : 'border-gray-300 bg-gray-50')}`} 
                        />
                        </div>
                    </div>

                    <div className="flex flex-col items-center py-1">
                        <p className={`text-lg font-medium mb-3 transition-colors ${isScanning ? 'text-[#38b6ff] animate-pulse' : 'text-gray-200'}`}>
                            {isScanning ? 'Sedang Memindai...' : 'Silahkan Scan Kartu'}
                        </p>
                        <div 
                            className={`w-full h-32 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer group ${isScanning ? 'border-[#38b6ff] bg-blue-50' : 'border-gray-300 bg-gray-50/30 hover:border-gray-400'}`}
                            onClick={toggleScanning}
                        >
                            {isScanning ? (
                                <div className="relative w-16 h-16 flex items-center justify-center">
                                    <div className="absolute inset-0 border-2 border-[#38b6ff] rounded-md animate-ping opacity-25"></div>
                                    <div className="relative w-12 h-12">
                                        <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#38b6ff]"></div>
                                        <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#38b6ff]"></div>
                                        <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#38b6ff]"></div>
                                        <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#38b6ff]"></div>
                                        <div className="w-full h-0.5 bg-[#38b6ff] absolute top-1/2 -translate-y-1/2 animate-bounce"></div>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center space-y-2">
                                    <div className="relative w-12 h-12 border-2 border-gray-300 rounded-md flex items-center justify-center group-hover:border-gray-400">
                                        <div className="w-8 h-0.5 bg-gray-300 group-hover:bg-gray-400"></div>
                                    </div>
                                    <span className="text-xs font-bold text-gray-400 group-hover:text-gray-500 uppercase tracking-widest">Klik untuk Scan</span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button 
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl font-bold text-base transition-all active:scale-[0.98]"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            disabled={isScanning}
                            className={`flex-1 py-3 text-white rounded-xl font-bold text-base transition-all shadow-sm ${isScanning ? 'bg-gray-300 cursor-not-allowed' : 'bg-[#38b6ff] hover:bg-[#2da3e8] active:scale-[0.98]'}`}
                        >
                            Save Data
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ModalEditDosen;
