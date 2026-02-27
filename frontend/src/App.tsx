import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { Link, Route, Routes } from 'react-router-dom'
import { Lineicons } from "@lineiconshq/react-lineicons";
import { AgendaStroke, GraduationCap1Stroke, Notebook1Stroke } from '@lineiconshq/free-icons'
import Header from './components/Header'
import SideBar from './components/SideBar'
import DosenPage from './routes/DosenPage'
import LogPage from './routes/LogPage'
import LokerPage from './routes/LokerPage'
import LoginPage from './routes/LoginPage'


function App() {

  return (
    <div className='flex flex-col bg-[#F2F2F2] h-screen overflow-hidden'>
      <Header />
      <div className='flex flex-1 overflow-hidden'>
        <SideBar />
        <Routes>
          <Route path='/' element={<DosenPage />}/>
          <Route path='/loker' element={<LokerPage />}/>
          <Route path='/log' element={<LogPage />}/>
          <Route path='/login' element={<LoginPage />}/>
        </Routes>
      </div>
    </div>
  )
}

export default App
