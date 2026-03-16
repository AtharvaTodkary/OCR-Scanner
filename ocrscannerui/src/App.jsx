import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import OCRScanner from './components/OCRScanner'
import AppLayout from './layout/AppLayout'

function App() {

  return (
    <AppLayout>
      <OCRScanner />
    </AppLayout>
  )
}

export default App
