import React, { useEffect } from 'react';
import { FaWhatsapp, FaServer } from 'react-icons/fa';

const ServerOffline = () => {
    const whatsappNumber = "+201501168128";
    const message = encodeURIComponent("Hello, I tried accessing the store but the server seems to be offline. Could you please check it?");
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${message}`;

    useEffect(() => {
        const timer = setTimeout(() => {
            window.location.reload();
        }, 10000); // 10 seconds

        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 text-center px-6 font-sans">
            <div className="relative mb-5">
                <div className="absolute inset-0 bg-red-200 rounded-full animate-ping opacity-20"></div>
                <div className="relative bg-white p-8 rounded-full shadow-xl border border-red-100">
                    <FaServer className="text-7xl text-[#DB4444]" />
                </div>
            </div>
            
            <h1 className="text-5xl font-extrabold text-slate-900 mb-6 mt-5 tracking-tight">
                System Under Maintenance
            </h1>
            
            <p className="text-xl text-slate-600 mb-10 max-w-lg mx-auto leading-relaxed">
                Our backend server is currently taking a short break. Please contact the developer to bring the system back online.
            </p>

            <div className="flex flex-col items-center gap-4">
                <a 
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 bg-[#25D366] text-white px-10 py-5 rounded-xl font-bold text-xl hover:bg-[#128C7E] transition-all duration-300 shadow-xl hover:shadow-2xl active:scale-95"
                >
                    <FaWhatsapp className="text-2xl" />
                    Connect with Developer
                </a>
                
                <p className="text-slate-400 text-sm animate-pulse mt-4">
                    The page will automatically refresh in 10 seconds to check connection...
                </p>
            </div>

            <div className="mt-5 pt-5 border-t border-slate-200 w-full max-w-xs text-slate-400 text-xs tracking-widest uppercase">
                &copy; {new Date().getFullYear()} E-Commerce System &bull; STATUS: <span className="text-red-500 font-bold">OFFLINE</span>
            </div>
        </div>
    );
};

export default ServerOffline;
