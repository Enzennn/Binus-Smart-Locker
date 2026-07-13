import { Route, Routes, Navigate } from 'react-router-dom'
import Header from './components/Header'
import SideBar from './components/SideBar'
import DosenPage from './routes/DosenPage'
import LogPage from './routes/LogPage'
import LoginPage from './routes/LoginPage'
import LokerPage from './routes/LokerPage'

// Komponen Layout untuk Halaman Internal (setelah login)
const MainLayout = ({ children }: { children: React.ReactNode }) => (
  <div className='flex flex-col bg-[#F2F2F2] h-screen overflow-hidden'>
    <Header />
    <div className='flex flex-1 overflow-hidden'>
      <SideBar />
      <div className="flex-1 overflow-auto">
        {children}
      </div>
    </div>
  </div>
);

function App() {
  return (
    <Routes>
      {/* 1. PUBLIC ROUTE: Halaman Login (Tampilan Penuh) */}
      <Route path="/" element={<LoginPage />} />
      <Route path="/login" element={<Navigate to="/" replace />} />

      {/* 2. PRIVATE ROUTES: Dibungkus dengan MainLayout (Header & SideBar) */}
      <Route path="/dosen" element={<MainLayout><DosenPage /></MainLayout>} />
      <Route path="/loker" element={<MainLayout><LokerPage /></MainLayout>} />
      <Route path="/log" element={<MainLayout><LogPage /></MainLayout>} />

      {/* 404: Redirect back to Login */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
