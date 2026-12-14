import React from 'react'
import {createRoot} from 'react-dom/client'
import App from './App.jsx'
import './styles/tokens.css'
import './styles/app.css'
import './styles/workspace.css'
createRoot(document.querySelector('#root')).render(<App/>)
