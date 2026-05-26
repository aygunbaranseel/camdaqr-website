import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet'; 
import { 
  Download, Smartphone, ShieldCheck, MapPin, ShoppingCart, 
  Phone, Mail, Instagram, Twitter, Droplet, CheckCircle, 
  Menu, X, ArrowRight, ChevronDown, ChevronUp, Settings, Bell, Star, Zap, EyeOff, Play, Send, User, MessageSquare, Car, Palette, AlertTriangle,
  Pencil, RefreshCw, Fingerprint, QrCode, Trash2, MessageCircleMore, Scan, BarChart3, MessageSquareText,
  Loader2, Sparkles, Clock, Headset, Check
} from 'lucide-react';

// --- LOGO BİLEŞENİ ---
const BrandLogo = ({ isFooter = false }) => {
  const textColor = isFooter ? 'text-white' : 'text-slate-900';

  return (
    <div className="flex items-center gap-1 select-none cursor-pointer group">
      <span className={`text-[26px] md:text-[28px] font-bold tracking-tight soft-transition ${textColor} leading-none`}>
        Camda
      </span>
      <div className="bg-[#2563EB] text-white px-3 py-1 rounded-2xl shadow-sm group-hover:bg-blue-700 transition-colors flex items-center justify-center">
        <span className="text-[20px] md:text-[22px] font-bold tracking-tight leading-none">
          QR
        </span>
      </div>
    </div>
  );
};

// --- LANDING PAGE ---
const LandingPage = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    message: ''
  });
  const [formStatus, setFormStatus] = useState({
    loading: false,
    success: false,
    error: ''
  });

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (e, sectionId) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const element = document.getElementById(sectionId);
    if (element) {
      const navHeight = 80; 
      const elementPosition = element.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({
        top: elementPosition - navHeight,
        behavior: 'smooth'
      });
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault(); 

    if (!formData.firstName || !formData.lastName || !formData.email || !formData.message) {
      setFormStatus({ loading: false, success: false, error: 'Lütfen tüm alanları doldurun.' });
      return;
    }

    setFormStatus({ loading: true, success: false, error: '' });

    try {
      const response = await fetch('https://formspree.io/f/mzdoqqqv', {
         method: 'POST',
         headers: { 
           'Content-Type': 'application/json',
           'Accept': 'application/json' 
         },
         body: JSON.stringify(formData)
       });

      if (response.ok) {
        setFormStatus({ loading: false, success: true, error: '' });
        setFormData({ firstName: '', lastName: '', email: '', message: '' }); 

        setTimeout(() => {
          setFormStatus(prev => ({ ...prev, success: false }));
        }, 5000);
      } else {
        const data = await response.json();
        if (Object.hasOwn(data, 'errors')) {
          setFormStatus({ loading: false, success: false, error: data.errors.map(err => err.message).join(", ") });
        } else {
          setFormStatus({ loading: false, success: false, error: 'Mesaj gönderilemedi. Lütfen tekrar deneyin.' });
        }
      }

    } catch (error) {
      setFormStatus({ loading: false, success: false, error: 'Bağlantı hatası oluştu. Lütfen internetinizi kontrol edin.' });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formStatus.error) setFormStatus(prev => ({ ...prev, error: '' }));
  };

  return (
    <div className="font-sans text-slate-600 bg-white overflow-x-hidden">
      
      <Helmet>
        <title>CamdaQR | Yeni Nesil Araç Güvenliği ve Gizli İletişim</title>
        <meta name="description" content="Aracınızın camına yapıştıracağınız akıllı QR etiket ile numaranız gizli kalsın. Uygulama indirmeden, saniyeler içinde araç sahibiyle güvenli bağlantı kurun." />
        <meta name="keywords" content="araç qr kod, camda qr, gizli numara arama, akıllı otopark, araç güvenlik etiketi, şifreli iletişim" />
        <meta name="author" content="CamdaQR.com" />
        <meta name="robots" content="index, follow" />
        <meta name="language" content="Turkish" />
        <meta name="theme-color" content="#2563EB" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="CamdaQR | Aracınız İçin Yeni Nesil Güvenlik" />
        <meta property="og:description" content="Numaranızı gizleyerek aracınız için güvenli iletişim kurun. Uygulama gerekmez!" />
        <meta property="og:url" content="https://camdaqr.com" />
        <meta property="og:site_name" content="CamdaQR" />
        <meta property="og:image" content="https://camdaqr.com/social-preview.jpg" /> 
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="CamdaQR | Gizli Numaralı Araç İletişimi" />
        <meta name="twitter:description" content="Kameranızı QR koda tutarak numaranız gizli arayın. Yeni nesil araç güvenliği." />
        <meta name="twitter:image" content="https://camdaqr.com/social-preview.jpg" />
      </Helmet>
      
      {/* --- NAVBAR --- */}
      <div className="flex justify-center w-full fixed top-0 z-50 p-4">
        <nav className={`w-full max-w-7xl soft-transition rounded-2xl border ${
            isScrolled 
            ? 'bg-white/85 backdrop-blur-md border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] py-3 px-6' 
            : 'bg-transparent border-transparent py-4 px-2'
          }`}>
          <div className="flex justify-between items-center">
            <BrandLogo />
            
            <div className="hidden md:flex gap-8 text-sm font-semibold text-slate-600">
                <a href="#nasil-calisir" onClick={(e) => scrollToSection(e, 'nasil-calisir')} className="hover:text-[#2563EB] soft-transition relative group">
                  Nasıl Çalışır?
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#2563EB] transition-all group-hover:w-full opacity-0 group-hover:opacity-100"></span>
                </a>
                <a href="#ozellikler" onClick={(e) => scrollToSection(e, 'ozellikler')} className="hover:text-[#2563EB] soft-transition relative group">
                  Özellikler
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#2563EB] transition-all group-hover:w-full opacity-0 group-hover:opacity-100"></span>
                </a>
                <a href="#magaza" onClick={(e) => scrollToSection(e, 'magaza')} className="hover:text-[#2563EB] soft-transition relative group">
                  Mağaza
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#2563EB] transition-all group-hover:w-full opacity-0 group-hover:opacity-100"></span>
                </a>
                <a href="#iletisim" onClick={(e) => scrollToSection(e, 'iletisim')} className="hover:text-[#2563EB] soft-transition relative group">
                  İletişim
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#2563EB] transition-all group-hover:w-full opacity-0 group-hover:opacity-100"></span>
                </a>
            </div>

            <div className="flex items-center gap-4">
              <a href="#magaza" onClick={(e) => scrollToSection(e, 'magaza')} className="hidden md:flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold bg-slate-900 text-white hover:bg-[#2563EB] hover:shadow-lg hover:shadow-blue-500/20 transition-all duration-300">
                <ShoppingCart size={16} /> Satın Al
              </a>
              <button className="md:hidden text-slate-800" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                {mobileMenuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </nav>
      </div>

      {/* MOBİL MENÜ */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-white pt-24 px-6 md:hidden">
          <div className="flex flex-col gap-6 text-xl font-bold text-slate-800">
            <a href="#nasil-calisir" onClick={(e) => scrollToSection(e, 'nasil-calisir')} className="border-b border-slate-100 pb-4">Nasıl Çalışır?</a>
            <a href="#ozellikler" onClick={(e) => scrollToSection(e, 'ozellikler')} className="border-b border-slate-100 pb-4">Özellikler</a>
            <a href="#magaza" onClick={(e) => scrollToSection(e, 'magaza')} className="border-b border-slate-100 pb-4">Mağaza</a>
            <a href="#iletisim" onClick={(e) => scrollToSection(e, 'iletisim')} className="border-b border-slate-100 pb-4">İletişim</a>
            <a href="#magaza" onClick={(e) => scrollToSection(e, 'magaza')} className="mt-4 flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-base bg-[#2563EB] text-white">
              <ShoppingCart size={18} /> Hemen Satın Al
            </a>
          </div>
        </div>
      )}

      {/* --- HERO SECTION --- */}
      <header id="nasil-calisir" className="relative pt-40 pb-20 lg:pt-52 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-50 via-white to-white -z-20"></div>
        <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-blue-100/40 rounded-full blur-[120px] pointer-events-none mix-blend-multiply"></div>
        <div className="absolute bottom-0 left-[-10%] w-[600px] h-[600px] bg-sky-50/60 rounded-full blur-[100px] pointer-events-none mix-blend-multiply"></div>

        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center relative z-10">
          <div className="text-center lg:text-left space-y-8 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-[#2563EB] text-xs font-bold tracking-wider uppercase shadow-sm">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2563EB] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#2563EB]"></span>
              </span>
              Yeni Nesil Araç Güvenliği
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-black text-slate-900 leading-[1.1] tracking-tight">
              Numaranız <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2563EB] to-sky-500">Gizli</span>, <br />
              Aracınız <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2563EB] to-sky-500">Güvende.</span>
            </h1>
            
            <p className="text-lg text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed border-l-4 border-blue-100 pl-6">
              QR etiket teknolojisi ile kişisel verilerinizi koruyun. 
              Sizi arayanlar numaranızı göremez, sadece güvenli bağlantı kurar.
            </p>

            {/* ⚡ YENİ: Hero bölümünü zenginleştiren onay (check) listesi */}
            <div className="flex flex-col gap-3 mt-4 text-slate-700 text-sm font-medium w-max mx-auto lg:mx-0">
                <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                        <Check size={12} strokeWidth={3} />
                    </div>
                    <span>Uygulama indirmeye gerek yok</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                        <Check size={12} strokeWidth={3} />
                    </div>
                    <span>Saniyeler içinde telefon kamerasıyla tarama</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                        <Check size={12} strokeWidth={3} />
                    </div>
                    <span>Kişisel numaranız %100 güvende kalır</span>
                </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-6 items-center">
              <a href="#" className="w-44 h-14 flex items-center justify-center transition-transform duration-300 hover:-translate-y-1 hover:shadow-xl rounded-lg overflow-hidden border border-slate-200">
                <img 
                    className="w-full h-full bg-black" 
                    src="https://developer.apple.com/app-store/marketing/guidelines/images/badge-example-preferred.png" 
                    alt="Download on the App Store" 
                />
              </a>

              <a href="#" className="w-44 h-14 flex items-center justify-center transition-transform duration-300 hover:-translate-y-1 hover:shadow-xl rounded-lg overflow-hidden border border-slate-200">
                <img 
                    className="w-full h-full" 
                    src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg" 
                    alt="Get it on Google Play" 
                />
              </a>
            </div>
          </div>

          <div className="relative flex justify-center lg:justify-end animate-float">
            <div className="relative z-10 w-[320px] h-[640px] bg-slate-900 rounded-[3rem] p-3 shadow-2xl shadow-blue-900/20 border-[6px] border-slate-800 ring-1 ring-slate-900/10">
              <div className="w-full h-full bg-[#F8F9FA] rounded-[2.5rem] overflow-hidden flex flex-col relative">
                
                {/* Kamera Çentiği (Notch) */}
                <div className="absolute top-5 left-1/2 -translate-x-1/2 w-24 h-7 bg-black rounded-full z-20"></div>
                
                <div className="flex-1 pt-14 px-5 pb-5 flex flex-col gap-4 overflow-hidden">
                    
                    {/* Header Kısmı */}
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="text-[11px] text-slate-500 font-medium">Tekrar Merhaba,</div>
                            <div className="text-xl font-extrabold text-slate-900 mb-2">Ali 👋</div>
                            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-slate-200 w-max shadow-sm">
                                <span className="text-[10px] text-slate-600 font-medium">5 dk içinde oradayım</span>
                                <Pencil size={10} className="text-slate-400" />
                            </div>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-sm">
                            <User size={18} className="text-slate-400" />
                        </div>
                    </div>

                    {/* Dark Card (Araç Kartı) */}
                    <div className="bg-[#111827] rounded-3xl p-5 shadow-lg shadow-slate-900/40 flex flex-col gap-5 mt-1">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <Car size={16} color="#D1D5DB" />
                                <span className="text-slate-200 font-semibold text-xs">Mercedes-Benz</span>
                            </div>
                            <div className="flex items-center gap-1.5 bg-white/10 px-2 py-1 rounded-md">
                                <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                                <span className="text-green-500 font-bold text-[9px]">Aktif</span>
                                <RefreshCw size={8} color="#22c55e" />
                            </div>
                        </div>
                        
                        <div>
                            <div className="text-white text-3xl font-black tracking-widest mb-1.5">34 QR 034</div>
                            <div className="flex items-center gap-1.5 bg-white/10 px-2.5 py-1.5 rounded-lg w-max">
                                <Fingerprint size={12} color="#9CA3AF" />
                                <span className="text-slate-400 text-[10px]">Güvenlik ID: <span className="text-slate-200 font-bold">#A1B2C3</span></span>
                            </div>
                        </div>

                        <div className="flex gap-2 mt-1">
                            <div className="flex items-center justify-center gap-1 bg-white py-1.5 px-2 rounded-xl flex-1 cursor-pointer">
                                <QrCode size={14} color="#111827" />
                                <span className="text-[#111827] font-bold text-[10px] whitespace-nowrap">QR Göster</span>
                            </div>
                            <div className="flex items-center justify-center gap-1 bg-white/5 border border-white/10 py-1.5 px-2 rounded-xl flex-1 cursor-pointer">
                                <Trash2 size={14} color="#9CA3AF" />
                                <span className="text-slate-400 font-bold text-[10px] whitespace-nowrap">Sil</span>
                            </div>
                        </div>
                        
                        {/* Sayfalama Noktaları */}
                        <div className="flex justify-center gap-1 mt-1">
                            <div className="w-5 h-1.5 bg-white rounded-full"></div>
                            <div className="w-1.5 h-1.5 bg-slate-600 rounded-full"></div>
                        </div>
                    </div>

                    {/* İstatistikler */}
                    <div className="flex gap-3">
                        <div className="flex-1 bg-[#2563EB] p-4 rounded-3xl flex flex-col justify-between h-28 shadow-lg shadow-blue-500/30">
                            <div className="flex justify-between items-start">
                                <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                                    <MessageCircleMore size={16} color="#FFF" />
                                </div>
                                <ArrowRight size={16} color="rgba(255,255,255,0.6)" />
                            </div>
                            <div>
                                <div className="text-white text-2xl font-black">2</div>
                                <div className="text-blue-100 text-[10px] font-medium mt-0.5">Yeni Mesaj</div>
                            </div>
                        </div>
                        
                        <div className="flex-1 bg-white border border-slate-200 p-4 rounded-3xl flex flex-col justify-between h-28 shadow-sm">
                            <div className="flex justify-between items-start">
                                <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center">
                                    <Scan size={16} className="text-[#2563EB]" />
                                </div>
                                <BarChart3 size={16} className="text-slate-400" />
                            </div>
                            <div>
                                <div className="text-slate-900 text-2xl font-black">14</div>
                                <div className="text-slate-500 text-[10px] font-medium mt-0.5">Görüntülenme</div>
                            </div>
                        </div>
                    </div>

                    {/* Son Mesaj Kartı */}
                    <div className="bg-white border border-slate-200 p-4 rounded-3xl shadow-sm flex items-start gap-3 mt-1">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0 mt-0.5">
                            <MessageSquareText size={18} className="text-[#2563EB]" />
                        </div>
                        <div className="flex-1">
                            <div className="flex justify-between items-center mb-1">
                                <div className="text-slate-900 text-[13px] font-bold">Son Mesaj</div>
                                <div className="text-slate-400 text-[10px] font-medium">Bugün 14:30</div>
                            </div>
                            <div className="text-slate-600 text-[11px] leading-snug line-clamp-2">
                                "Aracınızın farları açık kalmış, bilginiz olsun."
                            </div>
                        </div>
                    </div>

                </div>
              </div>
            </div>
            {/* Işık Efekti */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[550px] bg-blue-400/20 blur-[80px] -z-10 rounded-full"></div>
          </div>
        </div>
      </header>

      {/* --- ÖZELLİKLER --- */}
      <section id="ozellikler" className="py-24 px-6 relative bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="mb-16">
            <h2 className="text-3xl md:text-5xl font-black text-slate-900">
              Teknoloji <span className="text-[#2563EB]">ve</span> Güvenlik.
            </h2>
            <p className="text-slate-600 mt-4 text-lg max-w-2xl">
              Sıradan numaratörler tarih oldu. CamdaQR ile dijital çağın getirdiği güvenlik ve konforu yaşayın.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-white rounded-[2.5rem] p-10 relative overflow-hidden group border border-slate-100 shadow-sm hover:shadow-lg soft-transition">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full blur-[80px] opacity-60"></div>
              <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start">
                <div className="flex-1">
                    <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-[#2563EB] mb-6 ring-1 ring-blue-100">
                        <EyeOff size={32} />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900 mb-3">Görünmez Numara</h3>
                    <p className="text-slate-600 leading-relaxed">
                        Telefon numaranız camınızda yazmaz. QR kodu okutan kişi, sistemimiz üzerinden size ulaşır ancak numaranızı asla göremez.
                    </p>
                </div>
                <div className="flex-1 w-full bg-slate-50 rounded-xl p-4 border border-slate-100 flex flex-col gap-3 shadow-inner">
                    <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-100 shadow-sm">
                        <div className="w-8 h-8 rounded-full bg-slate-200"></div>
                        <div className="h-2 w-20 bg-slate-300 rounded"></div>
                        <div className="ml-auto text-xs text-emerald-600 font-mono font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">Gizli</div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-blue-50/50 rounded-lg border border-blue-100/50">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center"><ShieldCheck size={14} className="text-[#2563EB]"/></div>
                        <div className="text-xs text-[#2563EB] font-medium">Bağlantı Şifrelendi</div>
                    </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[2.5rem] p-8 relative overflow-hidden group border border-slate-100 shadow-sm hover:shadow-lg soft-transition">
                <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-500 mb-6 ring-1 ring-amber-100">
                    <Zap size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Işık Hızında</h3>
                <p className="text-slate-600 text-sm">Uygulama yüklemeden, kamera ile saniyeler içinde tarama ve arama.</p>
            </div>

            <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm hover:shadow-lg hover:border-rose-100 soft-transition">
                <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center text-rose-500 mb-4 ring-1 ring-rose-100">
                    <Droplet size={24} />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Kan Grubu Bilgisi</h3>
                <p className="text-slate-600 text-sm mt-2">Kaza anında sağlık ekipleri için hayati bilgilere erişim.</p>
            </div>

            <div className="bg-white rounded-[2.5rem] p-8 md:col-span-2 border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-8 hover:shadow-lg hover:border-emerald-100 soft-transition">
                <div className="flex-1">
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 mb-4 ring-1 ring-emerald-100">
                        <Bell size={24} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">Offline Bildirim</h3>
                    <p className="text-slate-600 text-sm mt-2">İnternetiniz olmasa bile SMS ile anında uyarı alırsınız.</p>
                </div>
                <div className="px-6 py-3 bg-slate-50 rounded-full border border-slate-200 text-sm text-slate-700 flex items-center gap-2 shadow-sm">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                    Yeni Bildirim: Aracınızın farları açık!
                </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- MAĞAZA (TAM EKRAN ŞERİT - KOYU) --- */}
      <section id="magaza" className="py-32 px-6 relative overflow-hidden bg-[#0F172A]">
        <div className="absolute top-0 left-0 w-full h-full">
            <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[#2563EB]/20 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-sky-600/10 rounded-full blur-[120px]"></div>
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.05]"></div>
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
            <h2 className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tight">
                Güvenliğe <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2563EB] to-sky-400">Geçiş Yap.</span>
            </h2>
            <p className="text-slate-300 text-lg md:text-xl mb-12 max-w-2xl mx-auto leading-relaxed">
                Aracınızın güvenliğini şansa bırakmayın. Hemen sipariş verin, dijital asistanınız 7/24 sizi korusun.
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-5">
                <button className="flex items-center cursor-pointer justify-center gap-3 bg-white text-[#0F172A] px-8 py-4 rounded-xl font-bold hover:scale-105 soft-transition shadow-xl shadow-blue-900/50 hover:shadow-white/20">
                    <ShoppingCart size={20} className="text-[#2563EB]"/> 
                    <span>Trendyol'dan Al</span>
                </button>
                <button className="flex items-center cursor-pointer justify-center gap-3 bg-white/10 backdrop-blur-md border border-white/20 text-white px-8 py-4 rounded-xl font-bold hover:bg-white/20 hover:border-white/40 soft-transition">
                    <ShoppingCart size={20} /> 
                    <span>Hepsiburada'dan Al</span>
                </button>
            </div>
        </div>
      </section>

      {/* --- İLETİŞİM FORMU --- */}
      <section id="iletisim" className="py-24 px-6 bg-white relative">
        <div className="max-w-6xl mx-auto relative z-10">
          
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-black text-slate-900">
              Sorularınız mı var? <span className="text-[#2563EB]">İletişime Geçin.</span>
            </h2>
            <p className="text-slate-600 mt-4 text-lg max-w-2xl mx-auto">
              Sistemimiz hakkında merak ettikleriniz, iş birlikleri veya destek talepleriniz için bize yazın.
            </p>
          </div>

          <div className="bg-white rounded-[2rem] shadow-2xl shadow-slate-200/60 border border-slate-100 overflow-hidden flex flex-col md:flex-row">
            
            <div className="w-full md:w-5/12 bg-[#172554] p-10 md:p-12 text-white flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-[-20%] right-[-20%] w-64 h-64 bg-[#2563EB]/30 rounded-full blur-3xl"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-48 h-48 bg-sky-500/20 rounded-full blur-3xl"></div>

                <div className="relative z-10">
                    <h3 className="text-3xl font-bold mb-4">Neden Biz?</h3>
                    <p className="text-blue-200 mb-10 leading-relaxed text-sm">
                        Müşteri memnuniyetini merkeze alan hizmet anlayışımızla her zaman yanınızdayız.
                    </p>

                    <div className="space-y-8">
                        <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-xl bg-[#2563EB]/40 flex items-center justify-center text-white shrink-0 shadow-inner border border-blue-400/20">
                                <Headset size={20} />
                            </div>
                            <div>
                                <p className="font-bold text-lg mb-1">7/24 Teknik Destek</p>
                                <p className="text-sm text-blue-200 leading-relaxed">Uygulama ve QR eşleştirme süreçlerinde kesintisiz online destek sağlıyoruz.</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-xl bg-[#2563EB]/40 flex items-center justify-center text-white shrink-0 shadow-inner border border-blue-400/20">
                                <Sparkles size={20} />
                            </div>
                            <div>
                                <p className="font-bold text-lg mb-1">Ömür Boyu Kullanım</p>
                                <p className="text-sm text-blue-200 leading-relaxed">Tek seferlik ödeme ile hiçbir aylık/yıllık abonelik ücreti ödemeden kullanın.</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-xl bg-[#2563EB]/40 flex items-center justify-center text-white shrink-0 shadow-inner border border-blue-400/20">
                                <Clock size={20} />
                            </div>
                            <div>
                                <p className="font-bold text-lg mb-1">Hızlı Geri Dönüş</p>
                                <p className="text-sm text-blue-200 leading-relaxed">Yan taraftaki formdan gönderdiğiniz tüm taleplere en kısa sürede yanıt verilir.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="w-full md:w-7/12 p-10 md:p-14 bg-white">
                <div className="mb-8">
                    <h4 className="text-2xl font-bold text-slate-900">Formu Doldurun</h4>
                    <p className="text-slate-500 text-sm mt-1">Size en kısa sürede geri dönüş yapacağız.</p>
                </div>

                <form className="space-y-6" onSubmit={handleFormSubmit}>
                    
                    {formStatus.error && (
                      <div className="bg-red-50 text-red-500 p-3 rounded-xl border border-red-100 text-sm flex items-center gap-2">
                        <AlertTriangle size={16} />
                        {formStatus.error}
                      </div>
                    )}

                    {formStatus.success && (
                      <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl border border-emerald-100 text-sm flex items-center gap-2">
                        <CheckCircle size={16} />
                        Mesajınız başarıyla gönderildi. Teşekkür ederiz!
                      </div>
                    )}

                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700">Adınız</label>
                            <input 
                              type="text" 
                              name="firstName"
                              value={formData.firstName}
                              onChange={handleInputChange}
                              placeholder="Adınız" 
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#2563EB] transition-all text-slate-700 placeholder:text-slate-400" 
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-700">Soyadınız</label>
                            <input 
                              type="text" 
                              name="lastName"
                              value={formData.lastName}
                              onChange={handleInputChange}
                              placeholder="Soyadınız" 
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#2563EB] transition-all text-slate-700 placeholder:text-slate-400" 
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">E-posta Adresi</label>
                        <input 
                          type="email" 
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="ornek@email.com" 
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#2563EB] transition-all text-slate-700 placeholder:text-slate-400" 
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-700">Mesajınız</label>
                        <textarea 
                          rows="4" 
                          name="message"
                          value={formData.message}
                          onChange={handleInputChange}
                          placeholder="Size nasıl yardımcı olabiliriz?" 
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3.5 px-4 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#2563EB] transition-all text-slate-700 placeholder:text-slate-400 resize-none"
                        ></textarea>
                    </div>

                    <button 
                      type="submit" 
                      disabled={formStatus.loading}
                      className={`w-full bg-[#2563EB] cursor-pointer text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-500/30 soft-transition flex items-center justify-center gap-2 ${
                        formStatus.loading ? 'opacity-75 cursor-not-allowed' : 'hover:bg-blue-700 hover:shadow-blue-600/40 hover:-translate-y-1'
                      }`}
                    >
                        {formStatus.loading ? (
                          <>
                            <Loader2 size={20} className="animate-spin" /> Gönderiliyor...
                          </>
                        ) : (
                          <>
                            <Send size={20} /> Mesajı Gönder
                          </>
                        )}
                    </button>
                </form>
            </div>

          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="bg-[#020617] text-slate-400 relative overflow-hidden border-t border-white/5">
        
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent"></div>
        
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[300px] h-[100px] bg-blue-600/10 blur-[50px] rounded-t-full pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col items-center justify-center relative z-10">
            
            <h3 className="text-xl md:text-2xl font-bold text-white mb-2 tracking-tight">
              Aracınız <span className="text-[#2563EB]">Güvende.</span>
            </h3>
            
            <p className="text-sm text-slate-500 mb-8 text-center max-w-md">
              Numaranızı paylaşmadan, saniyeler içinde ulaşılabilir olmanın en teknolojik yolu.
            </p>

            <div className="flex items-center gap-5 mb-8">
              <a href="#" className="w-10 h-10 rounded-full bg-slate-800/50 flex items-center justify-center hover:bg-[#2563EB] hover:text-white transition-all duration-300"><Instagram size={18} /></a>
              <a href="#" className="w-10 h-10 rounded-full bg-slate-800/50 flex items-center justify-center hover:bg-[#2563EB] hover:text-white transition-all duration-300"><Twitter size={18} /></a>
            </div>

            <div className="w-16 h-[1px] bg-slate-800 mb-8"></div>

            <div className="flex flex-col md:flex-row items-center gap-3 md:gap-6 text-[13px] opacity-70 text-center font-medium">
                <span>© {new Date().getFullYear()} CamdaQR. Tüm hakları saklıdır.</span>
                <span className="hidden md:block w-1.5 h-1.5 bg-slate-700 rounded-full"></span>
                <p className="flex items-center gap-1.5">
                  Türkiye'de <span className="text-red-500 animate-pulse text-base">♥</span> ile tasarlandı
                </p>
            </div>
        </div>
      </footer>

    </div>
  );
};

export default LandingPage;