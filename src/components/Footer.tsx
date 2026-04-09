import React from 'react';
import { Instagram, Twitter, Youtube, Facebook } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-brand-black pt-20 pb-10 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-12 mb-20">
        <div className="col-span-1 md:col-span-2">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 bg-brand-blue rounded-sm rotate-12 flex items-center justify-center font-bold text-white italic">T</div>
            <span className="text-2xl font-bold tracking-tighter text-white">Telefilms</span>
          </div>
          <p className="text-brand-silver max-w-sm mb-8 leading-relaxed">
            The world's most curated cinematic experience. From silent masterpieces to modern avant-garde, we bring the history of film to your screen.
          </p>
          <div className="flex items-center gap-6 text-brand-silver">
            <a href="#" className="hover:text-white transition-colors"><Instagram size={20} /></a>
            <a href="#" className="hover:text-white transition-colors"><Twitter size={20} /></a>
            <a href="#" className="hover:text-white transition-colors"><Youtube size={20} /></a>
            <a href="#" className="hover:text-white transition-colors"><Facebook size={20} /></a>
          </div>
        </div>
        
        <div>
          <h4 className="font-bold mb-6 uppercase tracking-widest text-xs">Platform</h4>
          <ul className="flex flex-col gap-4 text-brand-silver text-sm font-medium">
            <li><a href="#" className="hover:text-white transition-colors">Browse Library</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Collections</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Editorial</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Gift Cards</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold mb-6 uppercase tracking-widest text-xs">Support</h4>
          <ul className="flex flex-col gap-4 text-brand-silver text-sm font-medium">
            <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Cookie Settings</a></li>
          </ul>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto px-6 pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] font-bold uppercase tracking-widest text-brand-silver">
        <p>© 2024 Telefilms International. All Rights Reserved.</p>
        <div className="flex items-center gap-8">
          <span>Made for Cinema</span>
          <span>4K Ultra HD</span>
          <span>Dolby Atmos</span>
        </div>
      </div>
    </footer>
  );
}
