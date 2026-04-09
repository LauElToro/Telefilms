import React from 'react';
import { Instagram, Twitter, Youtube, Facebook } from 'lucide-react';
import Logo from '@/components/Logo';
import { PAGE_SHELL } from '@/constants/layout';

export default function Footer() {
  return (
    <footer className="bg-brand-black pt-20 pb-10 border-t border-white/5">
      <div className={`${PAGE_SHELL} grid md:grid-cols-4 gap-12 mb-20`}>
        <div className="col-span-1 md:col-span-2">
          <div className="mb-6">
            <Logo size="lg" />
          </div>
          <p className="text-white/85 max-w-sm mb-8 leading-relaxed">
            The world's most curated cinematic experience. From silent masterpieces to modern avant-garde, we bring the history of film to your screen.
          </p>
          <div className="flex items-center gap-6 text-white">
            <a href="#" className="inline-block transition-transform hover:scale-110 hover:text-brand-blue"><Instagram size={20} /></a>
            <a href="#" className="inline-block transition-transform hover:scale-110 hover:text-brand-blue"><Twitter size={20} /></a>
            <a href="#" className="inline-block transition-transform hover:scale-110 hover:text-brand-blue"><Youtube size={20} /></a>
            <a href="#" className="inline-block transition-transform hover:scale-110 hover:text-brand-blue"><Facebook size={20} /></a>
          </div>
        </div>
        
        <div>
          <h4 className="font-bold mb-6 uppercase tracking-widest text-xs">Platform</h4>
          <ul className="flex flex-col gap-4 text-white/90 text-sm font-medium">
            <li><a href="#" className="hover:text-brand-blue hover:translate-x-1 inline-block transition-transform">Browse Library</a></li>
            <li><a href="#" className="hover:text-brand-blue hover:translate-x-1 inline-block transition-transform">Collections</a></li>
            <li><a href="#" className="hover:text-brand-blue hover:translate-x-1 inline-block transition-transform">Editorial</a></li>
            <li><a href="#" className="hover:text-brand-blue hover:translate-x-1 inline-block transition-transform">Gift Cards</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold mb-6 uppercase tracking-widest text-xs">Support</h4>
          <ul className="flex flex-col gap-4 text-white/90 text-sm font-medium">
            <li><a href="#" className="hover:text-brand-blue hover:translate-x-1 inline-block transition-transform">Help Center</a></li>
            <li><a href="#" className="hover:text-brand-blue hover:translate-x-1 inline-block transition-transform">Terms of Service</a></li>
            <li><a href="#" className="hover:text-brand-blue hover:translate-x-1 inline-block transition-transform">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-brand-blue hover:translate-x-1 inline-block transition-transform">Cookie Settings</a></li>
          </ul>
        </div>
      </div>
      
      <div className={`${PAGE_SHELL} pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] font-bold uppercase tracking-widest text-white/80`}>
        <p>© 2026 Telefilms®. Todos los derechos reservados.</p>
        <div className="flex items-center gap-8">
          <span>Made for Cinema</span>
          <span>4K Ultra HD</span>
          <span>Dolby Atmos</span>
        </div>
      </div>
    </footer>
  );
}
