import { lazy, Suspense, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';

import Navbar from './Components/Navbar';
import Footer from './Components/Footer';

import Home from './Pages/Home';
import Login from './Pages/Login';
import Verify2FA from './Pages/Verify2FA';

const EcoPontos = lazy(() => import('./Pages/ecoPontos'));
const Lixeiras = lazy(() => import('./Pages/lixeiras'));
const EcopontoDetalhe = lazy(() => import('./Pages/EcopontoDetalhe'));

import { usuarioApi } from "./utils/api";

function AppContent() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  useEffect(() => {
    const checkUserSession = async () => {
      try {
        const response = await usuarioApi.profile();
        if (response.status === 200) {
          setUser(response.data.usuario || response.data); 
        }
      } catch (error: any) {
        if (error.response?.status !== 402 && error.response?.status !== 401) {
          console.log("Sessão não encontrada:", error);
        }
        setUser(null);
      } finally {
        setLoading(false); 
      }
    };
    checkUserSession();
  }, []);

  const handleLogout = async () => {
    try{
      await usuarioApi.logout();
    }
    catch(error){
      console.error("Erro ao deslogar:", error);
    }
    finally
    {
    setUser(null);
    navigate("/"); 
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-emerald-600 text-lg font-semibold">
        Carregando EcoFluxo...
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex flex-col bg-gray-50 font-sans">
      <Navbar user={user} onLogout={handleLogout} />
      
      <main className="grow w-full pt-32 pb-20 flex flex-col justify-center"> 
        <Suspense fallback={<div className="py-12 text-center font-semibold text-emerald-700">Carregando página…</div>}>
          <Routes>
            <Route path="/" element={<Home user={user} />} />
            <Route path="/ecopontos" element={<EcoPontos user={user} />} />
            <Route path="/ecopontos/:id" element={<EcopontoDetalhe />} />
            <Route path="/lixeiras" element={<Lixeiras user={user} />} />
            <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
            <Route path="/verify-2fa" element={user ? <Navigate to="/dashboard" /> : <Verify2FA onLoginSuccess={(u: any) => setUser(u)} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Suspense>
      </main>

      <Footer /> 
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
