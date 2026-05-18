import Navbar from './Navbar';
import { ToastContainer } from '../ui/Toast';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
      <ToastContainer />
    </div>
  );
}
