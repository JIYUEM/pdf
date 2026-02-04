
import React, { useState, useCallback, useRef } from 'react';
import { PosterData } from './types';
import { INITIAL_POSTER_DATA, Icons } from './constants';
import Poster from './components/Poster';
import { polishPosterContent, identifyPosterDataFromFiles, optimizeFieldContent } from './services/geminiService';
import * as htmlToImage from 'html-to-image';

interface QueuedFile {
  name: string;
  data: string;
  mimeType: string;
}

// 辅助函数：压缩图片以减小 API 负载，防止 500 XHR 错误
const compressImage = (base64: string, maxWidth = 1024): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      if (width > maxWidth) {
        height = (maxWidth / width) * height;
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => resolve(base64); // 失败则返回原图
  });
};

const App: React.FC = () => {
  const [posterData, setPosterData] = useState<PosterData>(INITIAL_POSTER_DATA);
  const [isPolishing, setIsPolishing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isIdentifying, setIsIdentifying] = useState(false);
  const [polishingFields, setPolishingFields] = useState<Record<string, boolean>>({});
  
  const [queuedFiles, setQueuedFiles] = useState<QueuedFile[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const qrInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const aiIdentifyInputRef = useRef<HTMLInputElement>(null);
  const activeImageIdx = useRef<number>(0);

  const handleInputChange = (field: keyof PosterData, value: string | number) => {
    setPosterData(prev => ({ ...prev, [field]: value }));
  };

  const handleFieldOptimize = async (field: keyof PosterData, label: string) => {
    const currentValue = posterData[field];
    if (typeof currentValue !== 'string' || !currentValue.trim()) return;

    setPolishingFields(prev => ({ ...prev, [field]: true }));
    try {
      const optimizedValue = await optimizeFieldContent(label, currentValue);
      handleInputChange(field, optimizedValue);
    } finally {
      setPolishingFields(prev => ({ ...prev, [field]: false }));
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newImageUrls = [...posterData.imageUrls];
        newImageUrls[activeImageIdx.current] = reader.result as string;
        setPosterData(prev => ({ ...prev, imageUrls: newImageUrls }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newFiles: QueuedFile[] = [];
    
    for (const file of Array.from(files) as File[]) {
      const promise = new Promise<QueuedFile>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async () => {
          let data = reader.result as string;
          // 如果是图片，进行压缩降采样以减小 API 压力
          if (file.type.startsWith('image/')) {
            data = await compressImage(data);
          }
          resolve({
            name: file.name,
            data: data,
            mimeType: file.type || 'application/octet-stream'
          });
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      newFiles.push(await promise);
    }

    setQueuedFiles(prev => [...prev, ...newFiles]);
    if (e.target) e.target.value = ''; 
  };

  const removeQueuedFile = (index: number) => {
    setQueuedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const clearQueue = () => {
    setQueuedFiles([]);
  };

  const handleStartAnalysis = async () => {
    if (queuedFiles.length === 0) return;

    setIsIdentifying(true);
    try {
      // 传递文件数据进行分析
      const identifiedData = await identifyPosterDataFromFiles(queuedFiles);
      setPosterData(prev => ({
        ...prev,
        ...identifiedData,
      }));
      setQueuedFiles([]);
      alert("资料分析完成，海报内容已更新！");
    } catch (err) {
      console.error(err);
      alert("智能识稿失败。建议减少上传文件数量或压缩大图后重试。");
    } finally {
      setIsIdentifying(false);
    }
  };

  const handleQRUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleInputChange('qrCodeUrl', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleInputChange('logoUrl', reader.result as string);
        handleInputChange('logoScale', 1);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileUpload = (index: number) => {
    activeImageIdx.current = index;
    fileInputRef.current?.click();
  };

  const triggerQRUpload = () => {
    qrInputRef.current?.click();
  };

  const triggerLogoUpload = () => {
    logoInputRef.current?.click();
  };

  const triggerAIIdentify = () => {
    aiIdentifyInputRef.current?.click();
  };

  const handlePolish = async () => {
    setIsPolishing(true);
    try {
      const polishedData = await polishPosterContent(posterData);
      setPosterData(polishedData);
    } finally {
      setIsPolishing(false);
    }
  };

  const downloadPoster = useCallback(async () => {
    const node = document.getElementById('poster-capture');
    if (!node) return;

    setIsDownloading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      const dataUrl = await htmlToImage.toPng(node, {
        canvasWidth: 720,
        canvasHeight: 1280,
        pixelRatio: 3,
        backgroundColor: '#FDFDFF',
        cacheBust: true,
        style: { transform: 'none', borderRadius: '0', boxShadow: 'none' }
      });
      const link = document.createElement('a');
      link.download = `海智在线营销海报-${posterData.companyName}.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Failed to export poster:', error);
      alert('导出海报失败，请重试。');
    } finally {
      setIsDownloading(false);
    }
  }, [posterData.companyName]);

  const getFileIcon = (mimeType: string) => {
    if (mimeType.includes('image')) return <Icons.ImagePlaceholder className="w-3.5 h-3.5 text-blue-500" />;
    if (mimeType.includes('pdf')) return <span className="text-[10px] font-bold text-red-500">PDF</span>;
    if (mimeType.includes('word') || mimeType.includes('officedocument')) return <span className="text-[10px] font-bold text-blue-500">DOC</span>;
    return <Icons.FileUpload className="w-3.5 h-3.5" />;
  };

  const OptimizeButton = ({ field, label }: { field: keyof PosterData, label: string }) => (
    <button 
      onClick={() => handleFieldOptimize(field, label)}
      disabled={polishingFields[field]}
      className="shrink-0 p-1 text-blue-500 hover:bg-blue-50 rounded-md transition disabled:opacity-30"
      title="AI 优化/缩写"
    >
      {polishingFields[field] ? (
        <div className="w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      ) : (
        <Icons.Sparkles className="w-3 h-3" />
      )}
    </button>
  );

  return (
    <div className="min-h-screen bg-[#FDFDFF] flex flex-col font-['Noto_Sans_SC']">
      <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-10">
          <Icons.HaizolLogo className="h-7 w-auto" />
          <nav className="hidden lg:flex items-center gap-6 text-sm font-bold text-slate-500">
            <span className="text-blue-600">营销海报专家</span>
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row h-[calc(100vh-64px)] overflow-hidden">
        <aside className="w-full lg:w-[420px] bg-white border-r border-slate-100 flex flex-col shadow-lg z-20 overflow-hidden">
          <div className="p-5 border-b border-slate-50 bg-slate-50/30 flex items-center justify-between shrink-0">
            <h2 className="text-base font-black text-slate-900 uppercase tracking-tight">内容编辑器</h2>
            <button 
              onClick={handlePolish}
              disabled={isPolishing}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-black transition ${isPolishing ? 'bg-slate-100 text-slate-400' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-200 active:scale-95'}`}
            >
              <Icons.Sparkles className={`w-3.5 h-3.5 ${isPolishing ? 'animate-spin' : ''}`} />
              {isPolishing ? 'AI 润色中...' : 'AI 一键润色'}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-8 sidebar-scroll">
            {/* AI Smart Identify Section */}
            <section className="p-5 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-blue-600 rounded-lg flex items-center justify-center">
                    <Icons.Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-xs font-black text-blue-900 uppercase tracking-wider">AI 智能识稿</h3>
                </div>
                {queuedFiles.length > 0 && !isIdentifying && (
                  <button onClick={clearQueue} className="text-[10px] font-bold text-slate-400 hover:text-red-500 transition">清空列表</button>
                )}
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                {queuedFiles.length === 0 ? (
                  <div className="py-8 flex flex-col items-center justify-center border-2 border-dashed border-blue-200/50 rounded-xl bg-white/40">
                    <Icons.FileUpload className="w-6 h-6 text-blue-200 mb-2" />
                    <p className="text-[10px] text-blue-400/80 font-bold text-center px-4 leading-relaxed">
                      请上传供应商画册、文档或名片<br/>(支持多文件，单图限 1MB 效果最佳)
                    </p>
                  </div>
                ) : (
                  queuedFiles.map((file, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-white p-2 rounded-lg border border-blue-100 shadow-sm group animate-in slide-in-from-top-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="shrink-0 w-8 h-8 bg-blue-50 rounded flex items-center justify-center">
                          {getFileIcon(file.mimeType)}
                        </div>
                        <span className="text-[10px] font-bold text-slate-600 truncate">{file.name}</span>
                      </div>
                      <button 
                        onClick={() => removeQueuedFile(idx)}
                        disabled={isIdentifying}
                        className="p-1 text-slate-300 hover:text-red-500 transition opacity-0 group-hover:opacity-100"
                      >
                        <Icons.FileUpload className="w-3.5 h-3.5 rotate-180" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={triggerAIIdentify}
                  disabled={isIdentifying}
                  className="flex-1 py-2 bg-white text-blue-600 border border-blue-200 rounded-xl text-[11px] font-black hover:bg-blue-50 transition active:scale-95 flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                >
                  <Icons.FileUpload className="w-3.5 h-3.5" />
                  添加资料
                </button>
                {queuedFiles.length > 0 && (
                  <button 
                    onClick={handleStartAnalysis}
                    disabled={isIdentifying}
                    className="flex-[1.5] py-2 bg-blue-600 text-white rounded-xl text-[11px] font-black hover:bg-blue-700 transition active:scale-95 flex items-center justify-center gap-2 shadow-lg shadow-blue-200 disabled:bg-slate-300 disabled:shadow-none"
                  >
                    {isIdentifying ? (
                      <>
                        <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        AI 正在解析资料...
                      </>
                    ) : (
                      <>
                        <Icons.Sparkles className="w-3.5 h-3.5" />
                        综合分析 ({queuedFiles.length})
                      </>
                    )}
                  </button>
                )}
              </div>
              <input type="file" ref={aiIdentifyInputRef} className="hidden" accept="image/*,application/pdf,.doc,.docx" multiple onChange={handleFileSelect} />
            </section>

            {/* Basic Info Group */}
            <section className="space-y-4">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-l-2 border-blue-600 pl-2">供应商基本信息</h3>
              <div className="space-y-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[9px] font-black text-slate-400 uppercase">供应商全称</label>
                    <OptimizeButton field="companyName" label="供应商全称" />
                  </div>
                  <input 
                    type="text" 
                    value={posterData.companyName}
                    onChange={(e) => handleInputChange('companyName', e.target.value)}
                    className="w-full border-b-2 border-slate-100 py-1.5 text-sm font-black focus:border-blue-600 outline-none transition bg-transparent"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[9px] font-black text-slate-400 uppercase">市场定位</label>
                    <OptimizeButton field="positioning" label="市场定位" />
                  </div>
                  <input 
                    type="text" 
                    value={posterData.positioning}
                    onChange={(e) => handleInputChange('positioning', e.target.value)}
                    className="w-full border-b-2 border-slate-100 py-1.5 text-xs font-bold focus:border-blue-600 outline-none transition bg-transparent"
                  />
                </div>
              </div>
            </section>

            {/* Slogan Group */}
            <section className="space-y-4">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-l-2 border-blue-600 pl-2">营销口号 (Slogan)</h3>
              <div className="space-y-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[9px] font-black text-slate-400 uppercase">主标题</label>
                    <OptimizeButton field="slogan" label="海报主标题" />
                  </div>
                  <input 
                    type="text" 
                    value={posterData.slogan}
                    onChange={(e) => handleInputChange('slogan', e.target.value)}
                    className="w-full border-b-2 border-slate-100 py-1.5 text-sm font-black focus:border-blue-600 outline-none transition bg-transparent text-blue-600"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[9px] font-black text-slate-400 uppercase">副标题</label>
                    <OptimizeButton field="sloganSub" label="海报副标题" />
                  </div>
                  <input 
                    type="text" 
                    value={posterData.sloganSub}
                    onChange={(e) => handleInputChange('sloganSub', e.target.value)}
                    className="w-full border-b-2 border-slate-100 py-1.5 text-[10px] font-medium focus:border-blue-600 outline-none transition bg-transparent"
                  />
                </div>
              </div>
            </section>

            {/* Logo scaling is handled in its section */}
            <section className="space-y-4">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-l-2 border-blue-600 pl-2">品牌视觉资产</h3>
              <div className="grid grid-cols-2 gap-4">
                <div onClick={triggerLogoUpload} className="aspect-video bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 transition overflow-hidden">
                  {posterData.logoUrl ? <img src={posterData.logoUrl} className="max-h-full max-w-full object-contain p-2" /> : <Icons.FileUpload className="w-5 h-5 text-slate-300 mb-1" />}
                  <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />
                </div>
                <div onClick={triggerQRUpload} className="aspect-video bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 transition overflow-hidden">
                  {posterData.qrCodeUrl ? <img src={posterData.qrCodeUrl} className="max-h-full max-w-full object-contain p-2" /> : <Icons.QRCode className="w-5 h-5 text-slate-300 mb-1" />}
                  <input type="file" ref={qrInputRef} className="hidden" accept="image/*" onChange={handleQRUpload} />
                </div>
              </div>
              {posterData.logoUrl && (
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-[9px] font-black text-slate-400 uppercase">Logo 尺寸</label>
                    <span className="text-[10px] font-black text-blue-600">{Math.round(posterData.logoScale * 100)}%</span>
                  </div>
                  <input type="range" min="0.5" max="2.0" step="0.1" value={posterData.logoScale} onChange={(e) => handleInputChange('logoScale', parseFloat(e.target.value))} className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
                </div>
              )}
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between border-l-2 border-blue-600 pl-2">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">公司简介</h3>
                <OptimizeButton field="profile" label="公司简介" />
              </div>
              <textarea value={posterData.profile} onChange={(e) => handleInputChange('profile', e.target.value)} className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-xs font-medium text-slate-600 focus:ring-2 ring-blue-100 outline-none transition resize-none h-28 leading-relaxed shadow-inner" />
            </section>

            <section className="space-y-4">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-l-2 border-blue-600 pl-2">工厂硬实力</h3>
              <div className="grid grid-cols-1 gap-4">
                {[
                  { id: 'mainProducts', labelId: 'mainProductsLabel' },
                  { id: 'industryClients', labelId: 'industryClientsLabel' },
                  { id: 'equipment', labelId: 'equipmentLabel' },
                  { id: 'scale', labelId: 'scaleLabel' },
                  { id: 'otherAdvantages', labelId: 'otherAdvantagesLabel' },
                ].map((field) => (
                  <div key={field.id} className="space-y-1.5 p-3 bg-slate-50 rounded-xl border border-slate-100 shadow-sm">
                    <div className="flex items-center justify-between">
                      <input type="text" value={(posterData as any)[field.labelId]} onChange={(e) => handleInputChange(field.labelId as any, e.target.value)} className="text-[9px] font-black text-blue-600 uppercase bg-transparent border-none outline-none focus:ring-0 w-full" />
                      <OptimizeButton field={field.id as keyof PosterData} label={(posterData as any)[field.labelId]} />
                    </div>
                    <input type="text" value={(posterData as any)[field.id]} onChange={(e) => handleInputChange(field.id as any, e.target.value)} className="w-full bg-white border-none rounded-lg px-3 py-2 text-xs font-bold text-slate-700 outline-none shadow-sm" />
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-l-2 border-blue-600 pl-2">产品展示图</h3>
              <div className="grid grid-cols-3 gap-3">
                {posterData.imageUrls.map((url, index) => (
                  <div key={index} onClick={() => triggerFileUpload(index)} className="aspect-[4/3] bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center cursor-pointer hover:border-blue-400 transition overflow-hidden">
                    {url ? <img src={url} className="w-full h-full object-cover" /> : <Icons.FileUpload className="w-4 h-4 text-slate-300" />}
                  </div>
                ))}
              </div>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
            </section>

            <section className="space-y-4 pb-20">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-l-2 border-blue-600 pl-2">标杆案例</h3>
              <div className="space-y-4 bg-slate-50 p-4 rounded-2xl border border-slate-100 shadow-inner">
                {['caseTitle', 'caseChallenge', 'caseAction', 'caseResult'].map((f) => (
                  <div key={f} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-[9px] font-black text-slate-400 uppercase">{f.replace('case', '')}</label>
                      <OptimizeButton field={f as keyof PosterData} label={f} />
                    </div>
                    {f === 'caseTitle' ? (
                      <input type="text" value={(posterData as any)[f]} onChange={(e) => handleInputChange(f as any, e.target.value)} className="w-full bg-white rounded-lg px-3 py-2 text-xs font-black shadow-sm outline-none" />
                    ) : (
                      <textarea value={(posterData as any)[f]} onChange={(e) => handleInputChange(f as any, e.target.value)} className="w-full bg-white rounded-lg px-3 py-2 text-xs text-slate-500 shadow-sm outline-none resize-none h-14" />
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="p-6 bg-white border-t border-slate-100 shrink-0">
            <button onClick={downloadPoster} disabled={isDownloading} className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition shadow-xl ${isDownloading ? 'bg-slate-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white active:scale-95'}`}>
              {isDownloading ? '生成中...' : '下载高清海报'}
            </button>
          </div>
        </aside>

        <section className="flex-1 bg-slate-100 flex items-center justify-center p-10 overflow-auto">
          <div className="max-w-[450px] w-full">
            <div className="poster-aspect shadow-2xl rounded-2xl overflow-hidden ring-1 ring-slate-200 bg-white">
              <Poster data={posterData} />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default App;
