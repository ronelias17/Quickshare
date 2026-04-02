import { createHashRouter } from 'react-router-dom'
import RootLayout from './Layout/Layout';
import Register from './Pages/Register';
import Login from './Pages/Login';
import Home from './Pages/Home';
import Upload from './Pages/Upload';
import Download from './Pages/Download';
import NotFound from './Pages/NotFound';
import Dashboard from './Pages/Dashboard';

const router = createHashRouter([
{
path: "/",
  element: <RootLayout />,
  children: [
    { index: true,  element: <Home /> },
    { path: "home",  element: <Home /> },
    { path: "index.html", element: <Home /> },
    { path: "upload", element: <Upload /> },
    { path: "download/:fileId", element: <Download /> },
    { path: "register", element: <Register /> },
    { path: "login", element: <Login /> },
    { path: "dashboard", element: <Dashboard /> },
    { path: "dashboard/:tab", element: <Dashboard /> },
    { path: "*", element: <NotFound /> }
    ]
}])
export default router;