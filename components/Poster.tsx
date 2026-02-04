
import React from 'react';
import { PosterData } from '../types';
import { Icons } from '../constants';

interface PosterProps {
  data: PosterData;
}

const Poster: React.FC<PosterProps> = ({ data }) => {
  return (
    <div 
      id="poster-capture" 
      className="relative w-full h-full bg-[#FDFDFF] overflow-hidden flex flex-col text-slate-900 select-none shadow-2xl"
      style={{ 
        aspectRatio: '9/16',
        minHeight: '100%', 
        maxHeight: '100%',
        width: '100%'
      }}
    >
      {/* --- Aesthetic Background Elements --- */}
      <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px] opacity-[0.15] pointer-events-none"></div>
      <div className="absolute top-[-5%] right-[-5%] w-72 h-72 bg-blue-50/50 blur-[100px] rounded-full"></div>
      <div className="absolute bottom-[20%] left-[-5%] w-60 h-60 bg-sky-50/30 blur-[80px] rounded-full"></div>
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-sky-400 to-blue-600"></div>

      {/* --- Header --- */}
      <header className="relative z-10 px-6 pt-5 pb-1 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5 overflow-hidden">
          {data.logoUrl ? (
            <img 
              src={data.logoUrl} 
              style={{ 
                height: `${1 * (data.logoScale || 1)}rem`,
                maxWidth: `${100 * (data.logoScale || 1)}px` 
              }}
              className="w-auto object-contain" 
              alt="Platform Logo" 
            />
          ) : (
            <Icons.HaizolLogo className="h-3.5 w-auto opacity-80" />
          )}
          <div className="h-2.5 w-[1px] bg-slate-200 shrink-0"></div>
          <span className="font-black tracking-[0.2em] text-[7px] text-slate-400 uppercase whitespace-nowrap">严选供应商推荐</span>
        </div>
      </header>

      {/* --- Main Body --- */}
      <main className="relative z-10 flex-1 px-6 py-1.5 flex flex-col gap-3 overflow-hidden">
        
        {/* 1. Identity Block */}
        <section className="text-center space-y-1.5 shrink-0 flex flex-col items-center">
          <div className="space-y-1 w-full">
            <h1 className="text-[17px] font-black text-slate-900 leading-tight tracking-tight break-all">
              {data.companyName}
            </h1>
            <div className="inline-block px-2 py-0.5 text-[7.5px] font-bold text-blue-700 bg-blue-50/80 rounded-full border border-blue-100/50 whitespace-nowrap">
              {data.positioning}
            </div>
          </div>
          
          <div className="w-full">
            <h2 className="text-[22px] font-black tracking-tighter text-[#0066CC] leading-none uppercase italic break-words">
              {data.slogan}
            </h2>
            <p className="text-slate-400 text-[8.5px] font-bold tracking-wide mt-1 italic break-words">
              {data.sloganSub}
            </p>
          </div>
        </section>

        {/* 2. Gallery (Slightly more compact) */}
        <section className="grid grid-cols-3 gap-1.5 shrink-0">
          {data.imageUrls.map((url, idx) => (
            <div key={idx} className="relative aspect-[4/3] bg-slate-50 border border-slate-100 rounded-lg overflow-hidden shadow-sm">
              {url ? (
                <img src={url} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center opacity-10">
                   <Icons.ImagePlaceholder className="w-3 h-3" />
                </div>
              )}
            </div>
          ))}
        </section>

        {/* 3. Company Profile (Condensed) */}
        <section className="bg-white/40 backdrop-blur-sm border border-slate-100/50 rounded-lg p-2.5 shadow-sm shrink-0">
          <div className="flex items-center gap-1.5 mb-1">
            <div className="w-0.5 h-2 bg-blue-600 rounded-full shrink-0"></div>
            <h3 className="text-[7.5px] font-black uppercase tracking-widest text-slate-400 whitespace-nowrap">公司简介 · PROFILE</h3>
          </div>
          <p className="text-slate-600 text-[9px] leading-relaxed font-medium line-clamp-2 overflow-hidden text-ellipsis">
            {data.profile}
          </p>
        </section>

        {/* 4. Factory Dimensions - Expanded for Detailed Equipment List */}
        <section className="bg-slate-50/50 border border-slate-100 rounded-xl p-3 shrink-0 flex flex-col gap-2.5">
          {/* Products & Clients */}
          <div className="grid grid-cols-2 gap-3">
             <div className="space-y-0.5">
                <span className="text-[7px] font-black text-blue-600/60 uppercase tracking-tighter block truncate">{data.mainProductsLabel}</span>
                <p className="text-[8.5px] text-slate-700 font-bold leading-tight line-clamp-1">{data.mainProducts}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[7px] font-black text-blue-600/60 uppercase tracking-tighter block truncate">{data.industryClientsLabel}</span>
                <p className="text-[8.5px] text-slate-700 font-bold leading-tight line-clamp-1">{data.industryClients}</p>
              </div>
          </div>

          {/* Core Equipment Detail - Maximum Visibility Area */}
          <div className="bg-white/90 p-2.5 rounded-lg border border-blue-100/30 space-y-1.5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[7.5px] font-black text-blue-600 uppercase tracking-widest">{data.equipmentLabel}</span>
              <div className="flex gap-1">
                 <div className="w-1 h-1 rounded-full bg-blue-400/30"></div>
                 <div className="w-1 h-1 rounded-full bg-blue-400/50"></div>
                 <div className="w-1 h-1 rounded-full bg-blue-400"></div>
              </div>
            </div>
            <div className="max-h-[100px] overflow-hidden">
               <p className="text-[8.5px] text-slate-700 font-bold leading-[1.4] whitespace-pre-line">
                 {data.equipment}
               </p>
            </div>
          </div>

          {/* Scale & Advantages */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-0.5">
              <span className="text-[7px] font-black text-blue-600/60 uppercase tracking-tighter block truncate">{data.scaleLabel}</span>
              <p className="text-[8.5px] text-slate-700 font-bold leading-tight line-clamp-1">{data.scale}</p>
            </div>
            <div className="space-y-0.5">
              <span className="text-[7px] font-black text-blue-600/60 uppercase tracking-tighter block truncate">{data.otherAdvantagesLabel}</span>
              <p className="text-[8.5px] text-slate-700 font-bold leading-tight line-clamp-1">{data.otherAdvantages}</p>
            </div>
          </div>
        </section>

        {/* 5. Success Story - Automatically flexes to fill remaining bottom space */}
        <section className="relative flex-1 min-h-[120px] bg-[#001A33] rounded-xl overflow-hidden flex flex-col shadow-lg border border-white/5">
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
            <svg width="100%" height="100%"><pattern id="grid-p" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M 8 0 L 0 0 0 8" fill="none" stroke="white" strokeWidth="0.5"/></pattern><rect width="100%" height="100%" fill="url(#grid-p)" /></svg>
          </div>
          
          <div className="relative z-10 px-4 py-1.5 bg-white/5 border-b border-white/10 flex items-center justify-between shrink-0">
            <h3 className="text-[7.5px] font-black uppercase tracking-[0.2em] text-blue-400 whitespace-nowrap">标杆案例聚焦</h3>
            <span className="text-[5.5px] font-bold text-white/30 tracking-widest uppercase whitespace-nowrap">Success Case</span>
          </div>

          <div className="relative z-10 flex-1 px-5 py-2.5 flex flex-col justify-center gap-2 overflow-hidden">
            <h4 className="text-[11px] font-black text-white leading-tight tracking-tight pl-2 border-l-2 border-blue-500 shrink-0">
              {data.caseTitle}
            </h4>
            
            <div className="relative flex-1 flex flex-col justify-around gap-1.5 pl-1 overflow-hidden">
              <div className="absolute left-[6px] top-1 bottom-1 w-[0.5px] bg-blue-500/20"></div>
              
              <div className="flex gap-3 relative z-10">
                <div className="shrink-0 w-3 h-3 rounded-full bg-[#001A33] border border-blue-500 flex items-center justify-center mt-0.5">
                  <div className="w-0.5 h-0.5 rounded-full bg-blue-400"></div>
                </div>
                <div className="overflow-hidden">
                  <p className="text-[8px] text-blue-100/60 leading-tight line-clamp-1"><span className="text-blue-400/50 font-black mr-1 uppercase">挑战</span>{data.caseChallenge}</p>
                </div>
              </div>

              <div className="flex gap-3 relative z-10">
                <div className="shrink-0 w-3 h-3 rounded-full bg-[#001A33] border border-blue-400 flex items-center justify-center mt-0.5">
                  <div className="w-0.5 h-0.5 rounded-full bg-blue-300"></div>
                </div>
                <div className="overflow-hidden">
                  <p className="text-[8px] text-blue-50/70 leading-tight line-clamp-1"><span className="text-blue-300/50 font-black mr-1 uppercase">对策</span>{data.caseAction}</p>
                </div>
              </div>

              <div className="flex gap-3 relative z-10">
                <div className="shrink-0 w-3 h-3 rounded-full bg-emerald-400 flex items-center justify-center mt-0.5 shadow-[0_0_8px_rgba(52,211,153,0.3)]">
                  <div className="w-0.5 h-0.5 rounded-full bg-[#001A33]"></div>
                </div>
                <div className="bg-emerald-400/5 border border-emerald-400/20 px-2 py-1 rounded w-full overflow-hidden">
                  <p className="text-[9px] text-white font-black leading-tight line-clamp-1 italic">{data.caseResult}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* --- Footer --- */}
      <footer className="relative z-10 px-6 py-3 bg-[#0066CC] shrink-0">
        <div className="flex justify-between items-center">
          <div className="space-y-0.5 overflow-hidden">
            <p className="text-[6px] font-black text-blue-100/40 tracking-[0.2em] uppercase whitespace-nowrap">Strategic Partner</p>
            <p className="text-[10px] font-black text-white leading-tight tracking-tight max-w-[190px] break-words">
              {data.footerTagline}
            </p>
          </div>
          <div className="shrink-0 w-10 h-10 bg-white rounded-lg p-0.5 shadow-xl flex items-center justify-center">
             {data.qrCodeUrl ? (
               <img src={data.qrCodeUrl} alt="QR" className="w-full h-full object-cover rounded-sm" />
             ) : (
               <Icons.QRCode className="w-4 h-4 text-blue-900/10" />
             )}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Poster;
