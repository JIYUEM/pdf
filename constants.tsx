
import React from 'react';
import { PosterData } from './types';

export const INITIAL_POSTER_DATA: PosterData = {
  companyName: "深圳市同创佳业机电有限公司",
  positioning: "精密机电制造 · 柔性快反专家",
  slogan: "智造核心，唯快不破",
  sloganSub: "以精密工艺承载创新，以极速交付定义效率。",
  profile: "专注于精密机电制造。拥有先进设备与专业团队，提供从研发打样到批量生产的一站式解决方案，以卓越的柔性快反能力著称。",
  
  mainProductsLabel: "主要产品",
  mainProducts: "精密轴承、机器人关节、高精度非标结构件",
  industryClientsLabel: "核心客户",
  industryClients: "酷哇科技、新松机器人、大疆创新",
  equipmentLabel: "设备清单明细",
  equipment: "● 日本牧野五轴联动加工中心 (3台)\n● 瑞士斯图特高精度外圆磨床 (5台)\n● 海克斯康三坐标检测仪 (100%覆盖)\n● 德国德玛吉精密数控车削中心 (8台)",
  scaleLabel: "工厂规模",
  scale: "占地3000㎡，核心技工100+人，年产值5000万+",
  otherAdvantagesLabel: "核心优势",
  otherAdvantages: "ISO9001认证、24小时极速打样、军工级品质",
  
  imageUrls: ["", "", ""], 
  logoUrl: "", 
  logoScale: 1, 
  qrCodeUrl: "", 
  competencies: [
    {
      title: "高精制造能力",
      description: "专注精密机电加工，微米级精度把控",
      icon: "Precision"
    },
    {
      title: "极速响应机制",
      description: "针对紧急需求建立快反通道，最短周期落地",
      icon: "Speed"
    },
    {
      title: "尖端领域背书",
      description: "深耕机器人/自动化行业，获行业标杆信赖",
      icon: "Trust"
    }
  ],
  caseTitle: "助力领先智能机器人企业 紧急需求落地",
  caseChallenge: "前沿项目面临极具挑战的交付周期与精度要求。",
  caseAction: "启动紧急响应预案，高效协同产线资源，全天候轮岗生产。",
  caseResult: "刷新交付速度记录，保障客户项目按时发布，获高度赞赏。",
  footerTagline: "不仅是制造商，更是您关键时刻的战略交付伙伴。"
};

export const Icons = {
  HaizolLogo: (props: any) => (
    <svg viewBox="0 0 300 100" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <g fill="#0b4182">
        <path d="M10 20h15v20h20v-20h15v55h-15v-22h-20v22h-15v-55z" />
        <path d="M70 20h18l12 55h-15l-3-13h-10l-3 13h-15l16-55zm13 32l-5-22-5 22h10z" />
        <path d="M105 20h15v55h-15v-55z" />
        <path d="M130 20h40v12l-25 31h25v12h-40v-12l25-31h-25v-12z" />
        <path d="M220 20h15v43h25v12h-40v-55z" />
      </g>
      <g fill="#0066cc">
        <path d="M205 47.5c0-12.426-10.074-22.5-22.5-22.5s-22.5 10.074-22.5 22.5 10.074 22.5 22.5 22.5 22.5-10.074 22.5-22.5zM182.5 56.5c-4.97 0-9-4.03-9-9s4.03-9 9-9 9 4.03 9 9-4.03 9-9 9z" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map(angle => (
          <rect key={angle} x="178.5" y="21" width="8" height="8" rx="1" transform={`rotate(${angle} 182.5 47.5)`} />
        ))}
      </g>
      <rect x="5" y="85" width="85" height="3" fill="#0066cc" />
      <text x="98" y="93" fill="#0b4182" fontSize="18" fontWeight="900" style={{ fontFamily: 'Noto Sans SC, sans-serif' }}>海智在线</text>
      <rect x="210" y="85" width="85" height="3" fill="#0066cc" />
    </svg>
  ),
  Precision: (props: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
  Speed: (props: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polyline points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  Trust: (props: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),
  Sparkles: (props: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m11.314 11.314l.707.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
    </svg>
  ),
  ImagePlaceholder: (props: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  ),
  QRCode: (props: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="18" y="18" width="3" height="3" />
    </svg>
  ),
  FileUpload: (props: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  ),
  Factory: (props: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2 20V9l9-2 10 2v11" />
      <path d="M9 20v-5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v5" />
      <path d="M18 12V7a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v5" />
    </svg>
  )
};
