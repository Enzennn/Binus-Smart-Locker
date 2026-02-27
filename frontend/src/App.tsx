import { Routes, Route, } from 'react-router-dom'
import './App.css'
import Dosen from './routes/Dosen'
import Log from './routes/Log'
import Loker from './routes/Loker'
import SideNavigationBar from './components/SideNavigationBar'
import { Text, VStack, HStack, Box } from '@chakra-ui/react'


function App() {

  return (
    <VStack w={'100%'} h={'100vh'} bg={'red'} gap={0}>
      <Box w={'100%'} h={'55px'} bg={'white'} >
        <Text color={'black'} fontSize={'16px'} px={4} py={2}>BINUS | Smart Locker Management System</Text>
      </Box>
      <HStack gap={'0'} w={'100%'}>
        <SideNavigationBar />
        <Routes>
          <Route path='/' element={<Dosen />}></Route>
          <Route path='/loker' element={<Loker />}></Route>
          <Route path='/log' element={<Log />}></Route>
        </Routes>
      </HStack>
    </VStack>
  )
}

export default App
