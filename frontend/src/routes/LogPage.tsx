import { useState, useEffect, useRef } from 'react';
import { ChevronDown, ArrowUpDown, Calendar } from 'lucide-react';
import { HubConnectionBuilder, HttpTransportType } from '@microsoft/signalr';
import type { Log } from '../types/log';
import TabelLog from '../components/TabelLog';

const BASE_URL = import.meta.env.VITE_API_BASE_URL;
const HUB_URL = import.meta.env.VITE_HUB_URL;

const LogPage = () => {
    // State Management
    const [logList, setLogList] = useState<Log[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedFloor, setSelectedFloor] = useState('');
    const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
    const [floors, setFloors] = useState<string[]>([]);

    // UI State
    const [showFloorDropdown, setShowFloorDropdown] = useState(false);
    const [showSortDropdown, setShowSortDropdown] = useState(false);

    // Refs
    const floorDropdownRef = useRef<HTMLDivElement>(null);
    const sortDropdownRef = useRef<HTMLDivElement>(null);

    // Fetch Data
    const fetchLogs = async () => {
        try {
            const response = await fetch(`${BASE_URL}/LogAkses`);
            if (response.ok) {
                const data = await response.json();
                setLogList(data);
                
                // Extract unique floors
                const uniqueFloors = [...new Set(data.map((log: Log) => log.lantai))].sort() as string[];
                setFloors(uniqueFloors);
            }
        } catch (error) {
            console.error('Error fetching logs:', error);
        }
    };

    const fetchFloors = async () => {
        try {
            const response = await fetch(`${BASE_URL}/Lokers`);
            if (response.ok) {
                const data = await response.json();
                const uniqueFloors = [...new Set(data.map((loker: any) => loker.lantai.toString()))].sort() as string[];
                if (uniqueFloors.length > 0) {
                    setFloors(uniqueFloors);
                }
            }
        } catch (error) {
            console.error('Error fetching floors:', error);
        }
    };

    // SignalR Connection Setup
    useEffect(() => {
        fetchLogs();
        fetchFloors();

        // Create connection
        const connection = new HubConnectionBuilder()
            .withUrl(HUB_URL, {
                skipNegotiation: true,
                transport: HttpTransportType.WebSockets
            })
            .withAutomaticReconnect()
            .build();

        connection.on("ReceiveLogUpdate", (newLog: Log) => {
            console.log("New log received via SignalR:", newLog);
            setLogList(prev => {
                // Prevent duplicate entries if the log already exists in the list
                if (prev.some(log => log.id === newLog.id)) {
                    return prev;
                }
                return [newLog, ...prev];
            });
        });

        connection.start()
            .then(() => {
                console.log("Connected to SignalR LogHub");
            })
            .catch(err => console.error("SignalR Connection Error: ", err));

        return () => {
            // Stop the connection directly using the local instance
            connection.stop().then(() => {
                console.log("SignalR Connection Stopped");
            });
        };
    }, []);

    // Handle clicking outside dropdowns
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (floorDropdownRef.current && !floorDropdownRef.current.contains(event.target as Node)) {
                setShowFloorDropdown(false);
            }
            if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target as Node)) {
                setShowSortDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Filter Logic
    const filteredLogs = logList
        .filter((log) => {
            const matchesSearch = log.namaDosen?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                 log.kodeDosen?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                 log.uid.toLowerCase().includes(searchQuery.toLowerCase());
            
            const matchesFloor = selectedFloor === '' || log.lantai === selectedFloor;
            
            const logDate = new Date(log.accessAt);
            const matchesStartDate = startDate === '' || logDate >= new Date(startDate);
            
            // For end date, we want to include the entire day
            const endDateTime = endDate ? new Date(endDate) : null;
            if (endDateTime) endDateTime.setHours(23, 59, 59, 999);
            const matchesEndDate = !endDateTime || logDate <= endDateTime;

            return matchesSearch && matchesFloor && matchesStartDate && matchesEndDate;
        })
        .sort((a, b) => {
            const dateA = new Date(a.accessAt).getTime();
            const dateB = new Date(b.accessAt).getTime();
            return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
        });

    return (
        <div className="flex flex-col w-full h-full min-h-screen bg-[#f8f9fa]">
            {/* Header Utama */}
            <div className="w-full bg-white border-b border-gray-300 px-8 py-3">
                <h1 className="text-black font-bold text-xl">Riwayat Akses Loker</h1>
            </div>

            {/* Konten Utama */}
            <div className="px-8 py-4 space-y-2">
                {/* Filter Bar */}
                <div className="flex flex-row items-center gap-3">
                    {/* Search Bar */}
                    <div className="relative flex-1 max-w-4xl">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                            </svg>
                        </span>
                        <input
                            type="text"
                            placeholder="Cari Nama Dosen, Kode, atau UID"
                            className="w-full pl-10 pr-4 py-1.5 bg-white border border-gray-300 rounded text-sm text-black focus:outline-none focus:ring-1 focus:ring-[#38b6ff] focus:border-[#38b6ff] transition-all"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="flex flex-row items-center gap-3">
                        {/* Date Filters */}
                        <div className="relative group">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                                <Calendar size={14} />
                            </div>
                            <input
                                type="date"
                                className="pl-9 pr-3 py-1.5 bg-white border border-gray-300 rounded text-sm text-gray-600 min-w-[150px] cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#38b6ff] focus:border-[#38b6ff]"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                placeholder="Start Date"
                            />
                            {startDate && (
                                <button 
                                    className="absolute right-8 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
                                    onClick={() => setStartDate('')}
                                >
                                    ✕
                                </button>
                            )}
                        </div>

                        <div className="relative group">
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                                <Calendar size={14} />
                            </div>
                            <input
                                type="date"
                                className="pl-9 pr-3 py-1.5 bg-white border border-gray-300 rounded text-sm text-gray-600 min-w-[150px] cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#38b6ff] focus:border-[#38b6ff]"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                placeholder="End Date"
                            />
                            {endDate && (
                                <button 
                                    className="absolute right-8 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
                                    onClick={() => setEndDate('')}
                                >
                                    ✕
                                </button>
                            )}
                        </div>

                        {/* Floor Filter */}
                        <div className="relative" ref={floorDropdownRef}>
                            <div 
                                className={`flex items-center justify-between px-3 py-1.5 bg-white border border-gray-300 rounded text-sm min-w-[100px] cursor-pointer transition-all ${selectedFloor ? 'text-gray-700 font-medium' : 'text-gray-400'}`}
                                onClick={() => setShowFloorDropdown(!showFloorDropdown)}
                            >
                                <span>{selectedFloor ? `Floor ${selectedFloor}` : 'Floor'}</span>
                                <ChevronDown size={16} className={`transition-transform ${showFloorDropdown ? 'rotate-180' : ''}`} />
                            </div>

                            {showFloorDropdown && (
                                <div className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded shadow-lg overflow-hidden py-1 animate-in fade-in slide-in-from-top-1 duration-200">
                                    <div 
                                        className="px-4 py-2 text-xs hover:bg-gray-100 cursor-pointer text-gray-600"
                                        onClick={() => { setSelectedFloor(''); setShowFloorDropdown(false); }}
                                    >
                                        All Floors
                                    </div>
                                    {floors.map(floor => (
                                        <div 
                                            key={floor}
                                            className={`px-4 py-2 text-xs hover:bg-gray-100 cursor-pointer ${selectedFloor === floor ? 'bg-blue-50 text-[#38b6ff] font-bold' : 'text-gray-600'}`}
                                            onClick={() => { setSelectedFloor(floor); setShowFloorDropdown(false); }}
                                        >
                                            Floor {floor}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Sort Filter */}
                        <div className="relative" ref={sortDropdownRef}>
                            <div 
                                className="flex items-center justify-between px-3 py-1.5 bg-white border border-gray-300 rounded text-sm text-gray-700 min-w-[130px] cursor-pointer transition-all"
                                onClick={() => setShowSortDropdown(!showSortDropdown)}
                            >
                                <div className="flex items-center gap-2">
                                    <ArrowUpDown size={14} className="text-[#38b6ff]" />
                                    <span className="capitalize font-medium">{sortOrder}</span>
                                </div>
                                <ChevronDown size={16} className={`transition-transform ${showSortDropdown ? 'rotate-180' : ''}`} />
                            </div>

                            {showSortDropdown && (
                                <div className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded shadow-lg overflow-hidden py-1 animate-in fade-in slide-in-from-top-1 duration-200">
                                    <div 
                                        className={`px-4 py-2 text-xs hover:bg-gray-100 cursor-pointer ${sortOrder === 'newest' ? 'bg-blue-50 text-[#38b6ff] font-bold' : 'text-gray-600'}`}
                                        onClick={() => { setSortOrder('newest'); setShowSortDropdown(false); }}
                                    >
                                        Newest
                                    </div>
                                    <div 
                                        className={`px-4 py-2 text-xs hover:bg-gray-100 cursor-pointer ${sortOrder === 'oldest' ? 'bg-blue-50 text-[#38b6ff] font-bold' : 'text-gray-600'}`}
                                        onClick={() => { setSortOrder('oldest'); setShowSortDropdown(false); }}
                                    >
                                        Oldest
                                    </div>
                                </div>
                            )}
                        </div>
                        
                        {/* Reset Filter Button (Optional but helpful) */}
                        {(searchQuery || startDate || endDate || selectedFloor) && (
                            <button 
                                className="text-xs text-red-500 hover:text-red-700 font-medium px-2 py-1 transition-colors"
                                onClick={() => {
                                    setSearchQuery('');
                                    setStartDate('');
                                    setEndDate('');
                                    setSelectedFloor('');
                                    setSortOrder('newest');
                                }}
                            >
                                Reset
                            </button>
                        )}
                    </div>
                </div>

                {/* Tabel Kontainer */}
                <TabelLog 
                    logList={filteredLogs} 
                    filters={{
                        searchQuery,
                        startDate,
                        endDate,
                        selectedFloor,
                        sortOrder
                    }}
                />
            </div>
        </div>
    );
};

export default LogPage;
