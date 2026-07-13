import React from 'react';

interface ModalConfirmExportProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    startDate: string;
    endDate: string;
    floor: string;
}

const ModalConfirmExport: React.FC<ModalConfirmExportProps> = ({ 
    isOpen, 
    onClose, 
    onConfirm, 
    startDate, 
    endDate, 
    floor 
}) => {
    if (!isOpen) return null;

    const formatDate = (dateStr: string) => {
        if (!dateStr) return '...';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    const displayStartDate = formatDate(startDate);
    const displayEndDate = formatDate(endDate);
    const displayFloorText = floor ? `floor ${floor}` : 'all floors';

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
            <div className="absolute inset-0" onClick={onClose}></div>
            <div className="relative bg-white w-full max-w-[420px] rounded-[40px] shadow-2xl overflow-hidden p-10 animate-in fade-in zoom-in duration-200">
                <div className="text-center space-y-8">
                    <p className="text-[19px] font-medium text-gray-800 leading-relaxed px-2">
                        Download data from <span className="font-bold">{displayStartDate}</span> - <span className="font-bold">{displayEndDate}</span> on <span className="font-bold">{displayFloorText}</span>?
                    </p>
                    
                    <div className="flex gap-4 pt-2">
                        <button
                            onClick={onClose}
                            className="flex-1 py-3.5 px-6 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-2xl font-bold text-base transition-all active:scale-95"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={() => {
                                onConfirm();
                                onClose();
                            }}
                            className="flex-1 py-3.5 px-6 bg-[#38b6ff] hover:bg-[#2da1e5] text-white rounded-2xl font-bold text-base transition-all shadow-md active:scale-95"
                        >
                            Download
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ModalConfirmExport;
