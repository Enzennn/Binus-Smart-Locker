import React from 'react';
import type { Dosen } from '../types/dosen';

interface ModalDeleteDosenProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (id: number) => void;
    dosenData: Dosen | null;
}

const ModalDeleteDosen: React.FC<ModalDeleteDosenProps> = ({ isOpen, onClose, onConfirm, dosenData }) => {
    if (!isOpen || !dosenData) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="absolute inset-0" onClick={onClose}></div>
            <div className="relative bg-white w-full max-w-[380px] rounded-3xl shadow-xl overflow-hidden p-10 animate-in fade-in zoom-in duration-200">
                {/* Title & Subtitle */}
                <div className="text-center mb-10">
                    <h2 className="text-3xl font-bold text-black mb-2">Delete This Data?</h2>
                    <p className="text-sm text-gray-800 font-medium">This Action can't be undone.</p>
                </div>

                {/* Data Info */}
                <div className="flex justify-center mb-12">
                    <div className="space-y-4 text-base">
                        <div className="flex items-center">
                            <span className="w-32 text-gray-400 font-medium">Nama Dosen</span>
                            <span className="mx-3 text-gray-400">:</span>
                            <span className="text-gray-800 font-bold">{dosenData.nama || '-'}</span>
                        </div>
                        <div className="flex items-center">
                            <span className="w-32 text-gray-400 font-medium">Kode Dosen</span>
                            <span className="mx-3 text-gray-400">:</span>
                            <span className="text-gray-800 font-bold">{dosenData.kodeDosen || '-'}</span>
                        </div>
                        <div className="flex items-center">
                            <span className="w-32 text-gray-400 font-medium">UID Dosen</span>
                            <span className="mx-3 text-gray-400">:</span>
                            <span className="text-gray-800 font-bold">{dosenData.uid || '-'}</span>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4">
                    <button
                        onClick={onClose}
                        className="flex-1 py-4 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold rounded-2xl transition-all active:scale-95 text-lg"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onConfirm(dosenData.id)}
                        className="flex-1 py-4 bg-[#ff0000] hover:bg-red-700 text-white font-bold rounded-2xl transition-all shadow-md active:scale-95 text-lg"
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ModalDeleteDosen;
