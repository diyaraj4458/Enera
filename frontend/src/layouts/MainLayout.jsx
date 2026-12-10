import { Outlet } from 'react-router-dom';
import AiAssistantDrawer from '../components/AiAssistantDrawer';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import ToastContainer from '../components/ToastContainer';

const MainLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <AiAssistantDrawer />
      <ToastContainer />
    </div>
  );
};

export default MainLayout;
