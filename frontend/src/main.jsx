import React from 'react'
import ReactDOM from 'react-dom/client'
import AppWrapper from './App.jsx' // Make sure the import path and name are correct
import './index.css' // Import a global CSS file

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppWrapper />
  </React.StrictMode>,
)