import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'

import { UserProvider } from './Context/UserContext.jsx'
import Router from './Router.jsx'
import './css/index.css'


createRoot(document.getElementById('root')).render(
    <UserProvider>
      <RouterProvider router={Router}/>
    </UserProvider>
)
