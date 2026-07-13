import { GraduationCap, ChevronRight, FileClock, CircleUserRound, LayoutGrid } from "lucide-react"
import { NavLink } from "react-router-dom"
import { useEffect, useState } from "react"

const SideBar = () => {
    const [role, setRole] = useState("Building Management")

    useEffect(() => {
        const storedRole = localStorage.getItem('role')
        if (storedRole) {
            setRole(storedRole)
        }
    }, [])

    return (
        <nav className="flex flex-col bg-[#0097DA] w-64 text-white h-full">
            <div className="px-3 py-3">
                <div className="flex flex-col bg-[#086792] px-3 py-3 rounded-md gap-1">
                    <div className="flex flex-row gap-2 items-center text-white/80">
                        <CircleUserRound size={18} />
                        <p className="text-xs font-medium uppercase tracking-wider">Role</p>
                    </div>
                    <p className="text-sm font-semibold">{role}</p>
                </div>
            </div>
            <div className='flex flex-col gap-0'>
                <NavLink to="/dosen" className={({ isActive }) => `flex flex-row px-6 py-3 items-center justify-between hover:bg-white/10 ${isActive ? 'bg-white/10' : ''}`}>
                    {({ isActive }) => (
                        <>
                            <div className="flex gap-2">
                                <GraduationCap size={20} />
                                <p className="text-sm">Dosen</p>
                            </div>
                            {isActive && <ChevronRight size={16} />}
                        </>
                    )}
                </NavLink>
                <NavLink to="/loker" className={({ isActive }) => `flex flex-row px-6 py-3 items-center justify-between hover:bg-white/10 ${isActive ? 'bg-white/10' : ''}`}>
                    {({ isActive }) => (
                        <>
                            <div className="flex gap-2">
                                <LayoutGrid size={19} />
                                <p className="text-sm">Loker</p>
                            </div>
                            {isActive && <ChevronRight size={16} />}
                        </>
                    )}

                </NavLink>
                <NavLink to="/log" className={({ isActive }) => `flex flex-row px-6 py-3 items-center justify-between hover:bg-white/10 ${isActive ? 'bg-white/10' : ''}`}>
                    {({ isActive }) => (
                        <>
                            <div className="flex gap-2">
                                <FileClock size={19} />
                                <p className="text-sm">Log</p>
                            </div>
                            {isActive && <ChevronRight size={16} />}
                        </>
                    )}
                </NavLink>
            </div>
        </nav>
    )
}

export default SideBar