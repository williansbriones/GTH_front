import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Disponibilidad from './pages/Disponibilidad';
import Historial from './pages/Historial';
import Configuracion from './pages/Configuracion';
import ReservaDetalle from './pages/ReservaDetalle';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/"               element={<Dashboard />} />
            <Route path="/disponibilidad" element={<Disponibilidad />} />
            <Route path="/historial"      element={<Historial />} />
            <Route path="/configuracion"  element={<Configuracion />} />
            <Route path="/reserva/:id"    element={<ReservaDetalle />} />
            <Route path="*"               element={<NotFound />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-24 text-center">
      <span className="text-6xl">🎾</span>
      <h1 className="text-2xl font-bold text-white">Página no encontrada</h1>
      <a href="/" className="text-green-400 hover:text-green-300">
        Volver al Dashboard →
      </a>
    </div>
  );
}
