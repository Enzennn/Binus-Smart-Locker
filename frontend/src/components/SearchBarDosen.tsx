    import React from 'react';

interface SearchBarDosenProps {
    searchQuery: string;
    onSearchChange: (val: string) => void;
    onAddClick: () => void;
}

const SearchBarDosen: React.FC<SearchBarDosenProps> = ({ searchQuery, onSearchChange, onAddClick }) => {
    return (
        <div className="flex justify-between items-center gap-4">
            <div className="relative flex-1 max-w-4xl">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                    </svg>
                </span>
                <input
                    type="text"
                    placeholder="Cari Nama atau Kode Dosen"
                    className="w-full pl-10 pr-4 py-1.5 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#38b6ff] focus:border-[#38b6ff] transition-all bg-white text-sm text-black"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                />
            </div>
            <button
                onClick={onAddClick}
                className="px-5 py-1.5 bg-[#38b6ff] text-white rounded font-bold flex items-center gap-2 shadow-sm hover:bg-[#2da3e8] transition-colors text-sm"
            >
                <span className="text-lg leading-none items-center">+</span> Tambah Dosen
            </button>
        </div>
    );
};

export default SearchBarDosen;
