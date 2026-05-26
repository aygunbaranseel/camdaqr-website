import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, updateDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore'; 
import { db } from '../firebase'; 
import { 
  Phone, Bell, MessageSquare, Car, Palette, 
  User, Droplet, AlertTriangle, ChevronLeft, ShieldCheck, Check, Hash, X, Send, CheckCircle, Info, Ban, Loader2
} from 'lucide-react';
import { Helmet } from 'react-helmet'; 

const QUICK_MESSAGES = [
  "Aracınız çıkışımı engelliyor, lütfen çeker misiniz?",
  "Aracınızın farları açık kalmış.",
  "Aracınızın camı açık kalmış.",
  "Aracınız yanlış park edilmiş durumda.",
  "Aracınıza birisi çarptı/zarar verdi."
];

const getWeekNumber = (d) => {
    const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const dayNum = date.getUTCDay() || 7; 
    date.setUTCDate(date.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(date.getUTCFullYear(),0,1));
    return Math.ceil((((date - yearStart) / 86400000) + 1)/7);
};

const UserProfile = () => {
  const { maskedCode } = useParams();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isCheckingNotif, setIsCheckingNotif] = useState(false); 
  const [showToast, setShowToast] = useState(false); 
  
  const [alertMessage, setAlertMessage] = useState("");

  const [sessionStartTime, setSessionStartTime] = useState(Date.now());

  const isFromQRRef = useRef(new URLSearchParams(window.location.search).get('scan') === 'true');
  const isFromQR = isFromQRRef.current;

  const maskName = (name) => {
    if (!name) return "";
    const parts = name.split(' ');
    return parts.map(part => part[0] + '*'.repeat(part.length - 1)).join(' ');
  };

  const showCustomAlert = (message) => {
    setAlertMessage(message);
    setTimeout(() => {
        setAlertMessage("");
    }, 4000);
  };

  useEffect(() => {
    const formattedCode = maskedCode ? maskedCode.toUpperCase() : "";
    if (!formattedCode) return;

    const fetchFullData = async () => {
      setLoading(true);
      try {
        const codeRef = doc(db, "activation_codes", formattedCode);
        const codeSnap = await getDoc(codeRef);

        if (!codeSnap.exists() || codeSnap.data().isActive !== true || !codeSnap.data().linkedVehicleId) {
          setError(true); setLoading(false); return;
        }

        const codeData = codeSnap.data();
        const vehicleId = codeData.linkedVehicleId;

        const nowTime = Date.now();

        if (isFromQR) {
            setSessionStartTime(nowTime);
            window.history.replaceState(null, '', window.location.pathname);
        } else {
            if (!codeData.lastScannedAt) {
                console.warn("Güvenlik: QR kod hiç okutulmamış, giriş reddedildi.");
                setError(true); setLoading(false); return;
            }

            const lastScanTime = codeData.lastScannedAt.toDate().getTime();
            const diffMs = nowTime - lastScanTime;

            if (diffMs > 1800000) { 
                console.warn("Güvenlik: QR kodun 30 dakikalık erişim süresi dolmuş.");
                setError(true); setLoading(false); return;
            }

            setSessionStartTime(lastScanTime);
        }
        
        const vehicleRef = doc(db, "vehicles", vehicleId);
        const vehicleSnap = await getDoc(vehicleRef);
        const vehicleData = vehicleSnap?.data();

        if (!vehicleSnap.exists() || vehicleData.status !== 'active' || !vehicleData.ownerId) {
          setError(true); setLoading(false); return;
        }

        const ownerId = vehicleData.ownerId;
        
        const userRef = doc(db, "users", ownerId);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) { setError(true); setLoading(false); return; }
        
        const userInfo = userSnap.data();
        const prefs = userInfo.preferences || {}; 

        setUserData({
          ownerId: ownerId,
          vehicleId: vehicleId,
          pushToken: userInfo.pushToken, 
          fullName: `${userInfo.firstName} ${userInfo.lastName}`,
          bloodType: userInfo.bloodType,
          phone: userInfo.phone || "", 
          plate: prefs.showFullPlate ? vehicleData.plate : maskName(vehicleData.plate), 
          carModel: prefs.showCarModel ? vehicleData.brand : "Model Gizli",
          carColor: vehicleData.color,
          customNote: vehicleData.customNote,
          privacy: {
            showName: prefs.showName,
            showBloodType: prefs.showBloodType,
            allowCall: prefs.calls,
            allowNotification: prefs.notifications,
            allowMessage: prefs.sms 
          }
        });

        if (isFromQR) {
            const visitKey = `lastScan_${formattedCode}`;
            const lastScanStr = localStorage.getItem(visitKey);
            
            const codeUpdatePayload = {
                lastScannedAt: serverTimestamp() 
            };
            
            if (!lastScanStr || (nowTime - parseInt(lastScanStr)) > 60000) {
                
                const today = new Date();
                const currentDayIndex = today.getDay(); 
                
                let currentWeeklyStats = vehicleData.weeklyStats || { "0":0, "1":0, "2":0, "3":0, "4":0, "5":0, "6":0 };
                const lastScanDate = vehicleData.lastScanDate ? vehicleData.lastScanDate.toDate() : null;

                if (lastScanDate) {
                    const isDifferentWeek = getWeekNumber(today) !== getWeekNumber(lastScanDate);
                    if (isDifferentWeek) {
                        currentWeeklyStats = { "0":0, "1":0, "2":0, "3":0, "4":0, "5":0, "6":0 };
                    }
                }

                currentWeeklyStats[currentDayIndex] = (currentWeeklyStats[currentDayIndex] || 0) + 1;
                const newTotalCount = (vehicleData.scanCount || 0) + 1;

                const userVehicleRef = doc(db, "users", ownerId, "vehicles", vehicleId);

                const updatePayload = { 
                    scanCount: newTotalCount,
                    weeklyStats: currentWeeklyStats,
                    lastScanDate: today
                };

                codeUpdatePayload.scanCount = (codeData.scanCount || 0) + 1;

                await Promise.all([
                    updateDoc(vehicleRef, updatePayload),
                    updateDoc(userVehicleRef, updatePayload),
                    updateDoc(codeRef, codeUpdatePayload) 
                ]).catch(err => console.error("Sayaç güncellenirken hata:", err));

                localStorage.setItem(visitKey, nowTime.toString());
            } else {
                await updateDoc(codeRef, codeUpdatePayload).catch(e => console.error(e));
            }
        }

      } catch (err) {
        console.error("Hata:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchFullData();
  }, [maskedCode, isFromQR]);

  const checkSessionValid = () => {
      const now = Date.now();
      if (now - sessionStartTime > 1800000) {
          showCustomAlert("Güvenlik süreniz doldu. Lütfen QR kodu tekrar okutun.");
          return false;
      }
      return true;
  };

  const handleCall = () => { 
      if(!checkSessionValid()) return;
      if(userData?.privacy?.allowCall) window.location.href = `tel:${userData.phone}`; 
  };
  
  const handleMessage = () => { 
      if(!checkSessionValid()) return;
      if(userData?.privacy?.allowMessage) window.location.href = `sms:${userData.phone}`; 
  };
  
  const handleOpenNotificationModal = async () => { 
      if(!checkSessionValid()) return;
      if (!userData?.vehicleId) return;

      setIsCheckingNotif(true);
      
      try {
          const vehicleRef = doc(db, "vehicles", userData.vehicleId);
          const vehicleSnap = await getDoc(vehicleRef);

          if (vehicleSnap.exists()) {
              const vData = vehicleSnap.data();
              if (vData.lastNotifiedAt) {
                  const lastNotifiedTime = vData.lastNotifiedAt.toDate().getTime();
                  const now = Date.now();
                  const diffMs = now - lastNotifiedTime;

                  if (diffMs < 300000) { 
                      const minutesAgo = Math.floor(diffMs / 60000);
                      const timeText = minutesAgo === 0 ? "kısa süre" : `${minutesAgo} dakika`;
                      
                      showCustomAlert(`Araç sahibine ${timeText} önce bildirim atılmış. Lütfen bekleyin.`);
                      setIsCheckingNotif(false);
                      return;
                  }
              }
          }
          setIsNotificationModalOpen(true); 
      } catch (err) {
          console.error("Bildirim süresi kontrol edilirken hata oluştu:", err);
          setIsNotificationModalOpen(true); 
      }
      
      setIsCheckingNotif(false);
  };

  const sendNotificationMessage = async (messageText) => {
    if(!checkSessionValid()) return;
    if (!userData?.ownerId || !userData?.vehicleId) return;
    
    setIsSending(true);
    try {
        const messagesRef = collection(db, "users", userData.ownerId, "messages");
        await addDoc(messagesRef, {
            vehicleId: userData.vehicleId,
            text: messageText,
            isRead: false,
            createdAt: serverTimestamp()
        });

        if (userData.pushToken) {
            const pushMessage = {
                to: userData.pushToken,
                sound: 'default', 
                title: `🚨 ${userData.plate} için Durum Bildirimi!`,
                body: messageText,
                data: { vehicleId: userData.vehicleId },
                priority: 'high',      
                channelId: 'default',  
                badge: 1               
            };

            fetch('/expo-api/v2/push/send', {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(pushMessage),
            }).then(response => {
                if (!response.ok) {
                    console.error("Expo Sunucusu Hatası:", response.status);
                } else {
                    console.log("🚀 Bildirim başarıyla fırlatıldı!");
                }
            }).catch((err) => console.error("Push Notification gönderilemedi:", err));
        }

        const vehicleRef = doc(db, "vehicles", userData.vehicleId);
        const userVehicleRef = doc(db, "users", userData.ownerId, "vehicles", userData.vehicleId);
        
        await Promise.all([
            updateDoc(vehicleRef, { lastNotifiedAt: serverTimestamp() }),
            updateDoc(userVehicleRef, { lastNotifiedAt: serverTimestamp() })
        ]);

        setIsNotificationModalOpen(false); 
        
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000); 

    } catch (error) {
        console.error("Mesaj gönderilirken hata oluştu:", error);
        showCustomAlert("Bir hata oluştu. Lütfen bağlantınızı kontrol edin.");
    } finally {
        setIsSending(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="w-8 h-8 rounded-full border-[3px] border-slate-200 border-t-slate-800 animate-spin"></div>
    </div>
  );
  
  if (error || !userData) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-center px-6 font-sans">
      <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm border border-slate-100">
        <AlertTriangle size={24} className="text-slate-300" />
      </div>
      <h2 className="text-base font-semibold text-slate-700">Profil bulunamadı veya süresi doldu.</h2>
      <Link to="/" className="mt-8 text-xs font-semibold text-slate-900 border-b border-slate-900 pb-0.5 transition-opacity cursor-pointer">ANA SAYFA</Link>
    </div>
  );

  const privacy = userData.privacy || {};
  const hasDisabledFeatures = !privacy.allowCall || !privacy.allowMessage || !privacy.allowNotification;

  return (
    <div className="min-h-screen bg-slate-50 font-sans antialiased text-slate-700 flex flex-col items-center py-12 px-5 relative overflow-hidden">
      
      <Helmet>
        <title>{`Araç Profili: ${userData.plate || "Gizli Plaka"} | CamdaQR`}</title>
        <meta name="description" content="Kişisel numaranızı paylaşmadan araç sahibiyle iletişim kurun." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      {/* ⚡ ÇÖZÜM: Toast/Alert için flexbox kapsayıcısı eklendi */}
      {alertMessage && (
        <div className="fixed top-6 left-0 right-0 z-50 flex justify-center pointer-events-none px-4">
          <div className="animate-[slideDown_0.3s_ease-out] w-max max-w-[90%]">
            <div className="bg-slate-900/95 backdrop-blur-md px-4 py-3 rounded-2xl shadow-2xl shadow-black/10 flex items-center gap-3 border border-slate-800/50">
              <div className="w-8 h-8 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-400 shrink-0">
                <AlertTriangle size={16} strokeWidth={2.5} />
              </div>
              <p className="text-[13px] font-medium text-white leading-snug pr-2">
                {alertMessage}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="w-full max-w-[380px] flex justify-between items-center mb-8 relative z-10">
        <Link to="/" className="w-10 h-10 flex items-center justify-center bg-white rounded-full shadow-sm text-slate-400 hover:text-slate-900 transition-all cursor-pointer border border-slate-100">
            <ChevronLeft size={20} strokeWidth={2.5} />
        </Link>
        <div className="flex items-center gap-1.5 opacity-60 text-slate-500">
            <ShieldCheck size={16} strokeWidth={2} />
            <span className="text-[11px] font-semibold tracking-wider uppercase">Secure ID</span>
        </div>
        <div className="w-10"></div>
      </div>

      <div className="w-full max-w-[380px] bg-white rounded-[2rem] shadow-[0_8px_30px_-4px_rgba(0,0,0,0.04)] border border-slate-100 flex flex-col overflow-hidden relative z-10">
        
        <div className="pt-10 pb-6 flex flex-col items-center relative">
            <div className="relative mb-6 group">
                <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center text-slate-800 ring-4 ring-white shadow-inner">
                    {privacy.showName ? (
                        <span className="text-4xl font-medium tracking-tight text-slate-900">{userData.fullName?.charAt(0)}</span>
                    ) : (
                        <User size={36} strokeWidth={1} className="text-slate-500" />
                    )}
                </div>
                <div className="absolute bottom-0 right-0 bg-[#2563EB] text-white rounded-full p-1.5 ring-4 ring-white shadow-md">
                    <Check size={12} strokeWidth={4} />
                </div>
            </div>

            <h1 className="text-2xl font-semibold text-slate-950 tracking-tight text-center px-4">
                {privacy.showName ? userData.fullName : maskName(userData.fullName)}
            </h1>

            {userData.customNote ? (
                <div className="mt-4 flex items-start gap-2 max-w-[280px] justify-center bg-slate-50 p-3 px-4 rounded-2xl border border-slate-100/80">
                    <Info size={14} strokeWidth={2.5} className="text-slate-400 mt-0.5 shrink-0" />
                    <p className="text-[13px] text-slate-600 font-medium leading-relaxed text-center">
                        "{userData.customNote}"
                    </p>
                </div>
            ) : (
                <p className="mt-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-3.5 py-1 rounded-full bg-slate-100">Araç Sahibi</p>
            )}
        </div>

        <div className="px-6 pb-6">
            <div className="flex flex-col gap-3">
                <div className="flex justify-between items-center py-3.5 border-b border-slate-100 px-1">
                    <div className="flex items-center gap-2.5 text-slate-500">
                        <Car size={16} strokeWidth={1.5} />
                        <span className="text-[13px] font-semibold">Araç Modeli</span>
                    </div>
                    <p className="text-[15px] font-semibold text-slate-900 leading-tight truncate">
                        {userData.carModel}
                    </p>
                </div>
                
                <div className="flex justify-between items-center py-3.5 border-b border-slate-100 px-1">
                    <div className="flex items-center gap-2.5 text-slate-500">
                        <Hash size={16} strokeWidth={1.5} />
                        <span className="text-[13px] font-semibold">Plaka</span>
                    </div>
                    <p className="text-base font-semibold text-slate-950 leading-tight font-mono tracking-widest">
                        {userData.plate}
                    </p>
                </div>

                <div className="flex justify-between items-center py-3.5 border-b border-slate-100 px-1">
                    <div className="flex items-center gap-2.5 text-slate-500">
                        <Palette size={16} strokeWidth={1.5} />
                        <span className="text-[13px] font-semibold">Renk</span>
                    </div>
                    <div className="flex items-center gap-2.5 mt-0.5">
                        <div className="w-4 h-4 rounded-full shadow-sm ring-1 ring-slate-200" style={{backgroundColor: userData.carColor === 'Beyaz' ? '#fff' : userData.carColor === 'Siyah' ? '#000' : 'gray'}}></div>
                        <p className="text-[13px] font-semibold text-slate-800">{userData.carColor}</p>
                    </div>
                </div>

                <div className="flex justify-between items-center py-3.5 px-1">
                    <div className="flex items-center gap-2.5 text-slate-500">
                        <Droplet size={16} strokeWidth={1.5} />
                        <span className="text-[13px] font-semibold">Kan Grubu</span>
                    </div>
                    <p className={`text-[13px] font-semibold mt-0.5 ${privacy.showBloodType ? 'text-slate-900' : 'text-slate-400'}`}>
                        {privacy.showBloodType ? userData.bloodType : "Gizli"}
                    </p>
                </div>
            </div>
        </div>

        <div className="px-6 pb-8">
            {hasDisabledFeatures && (
                <div className="flex items-start gap-2 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl p-3 mb-4">
                    <Ban size={16} strokeWidth={2} className="shrink-0 mt-0.5" />
                    <p className="text-[11px] font-medium leading-relaxed">
                        Araç sahibi bazı iletişim kanallarını gizlilik nedeniyle devre dışı bırakmıştır. Sadece aktif olan yöntemlerle iletişim kurabilirsiniz.
                    </p>
                </div>
            )}

            <div className="flex items-center gap-3">
                <button 
                    onClick={privacy.allowMessage ? handleMessage : undefined} 
                    disabled={!privacy.allowMessage}
                    title={privacy.allowMessage ? "Mesaj Gönder" : "Araç sahibi mesaj alımını kapattı"}
                    className={`w-14 h-14 rounded-2xl border flex items-center justify-center transition-all ${
                    privacy.allowMessage 
                    ? 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 active:scale-95 cursor-pointer' 
                    : 'bg-slate-50 border-slate-100 text-slate-300 opacity-50 cursor-not-allowed'
                    }`}
                >
                    <MessageSquare size={20} strokeWidth={1.5} />
                </button>

                <button 
                    onClick={privacy.allowCall ? handleCall : undefined} 
                    disabled={!privacy.allowCall}
                    title={privacy.allowCall ? "Hemen Ara" : "Araç sahibi çağrı alımını kapattı"}
                    className={`flex-1 h-14 rounded-2xl font-semibold text-[13px] flex items-center justify-center gap-2.5 transition-all ${
                    privacy.allowCall 
                    ? 'bg-slate-900 text-white hover:bg-black active:scale-95 cursor-pointer shadow-md shadow-slate-900/10' 
                    : 'bg-slate-100 text-slate-400 opacity-60 cursor-not-allowed'
                    }`}
                >
                    <Phone size={18} fill="currentColor" className="opacity-90" />
                    <span className="tracking-wide">Hemen Ara</span>
                </button>

                <button 
                    onClick={privacy.allowNotification ? handleOpenNotificationModal : undefined} 
                    disabled={!privacy.allowNotification || isCheckingNotif}
                    title={privacy.allowNotification ? "Bildirim Gönder" : "Araç sahibi bildirim alımını kapattı"}
                    className={`w-14 h-14 rounded-2xl border flex items-center justify-center transition-all ${
                    privacy.allowNotification && !isCheckingNotif
                    ? 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 active:scale-95 cursor-pointer' 
                    : 'bg-slate-50 border-slate-100 text-slate-300 opacity-50 cursor-not-allowed'
                    }`}
                >
                    {isCheckingNotif ? <Loader2 size={20} className="animate-spin" /> : <Bell size={20} strokeWidth={1.5} />}
                </button>
            </div>
        </div>
      </div>

      {/* --- MODAL (HAZIR MESAJLAR) --- */}
      {isNotificationModalOpen && (
        <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center p-4 bg-black/40 backdrop-blur-sm transition-opacity">
          <div className="bg-white w-full max-w-[360px] rounded-3xl p-6 shadow-2xl relative animate-[slideUp_0.3s_ease-out]">
            
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-base font-semibold text-slate-950">Durumu Bildir</h3>
              <button 
                onClick={() => setIsNotificationModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors cursor-pointer"
                disabled={isSending}
              >
                <X size={18} strokeWidth={2} />
              </button>
            </div>

            <div className="flex flex-col gap-2.5 max-h-[60vh] overflow-y-auto pr-1">
              {QUICK_MESSAGES.map((msg, index) => (
                <button
                  key={index}
                  onClick={() => sendNotificationMessage(msg)}
                  disabled={isSending}
                  className="text-left w-full p-4 rounded-xl border border-slate-100 bg-slate-50 hover:bg-slate-100/70 hover:text-slate-950 transition-all cursor-pointer group flex items-center justify-between"
                >
                  <span className="text-[13px] font-medium text-slate-700 pr-3 leading-snug">
                    {msg}
                  </span>
                  <div className="w-7 h-7 shrink-0 rounded-full bg-white flex items-center justify-center shadow-sm text-slate-400 group-hover:text-slate-900">
                    <Send size={14} strokeWidth={2} />
                  </div>
                </button>
              ))}
            </div>

            {isSending && (
              <div className="absolute inset-0 bg-white/80 backdrop-blur-sm rounded-3xl flex flex-col items-center justify-center z-10">
                <div className="w-8 h-8 rounded-full border-2 border-slate-100 border-t-slate-800 animate-spin mb-3"></div>
                <span className="text-xs font-semibold text-slate-800">İletiliyor...</span>
              </div>
            )}

          </div>
        </div>
      )}

      {/* ⚡ ÇÖZÜM: Başarılı bildirim toast'ı için de flexbox kapsayıcısı eklendi */}
      {showToast && (
        <div className="fixed bottom-10 left-0 right-0 z-50 flex justify-center pointer-events-none px-4">
          <div className="animate-[slideUp_0.4s_ease-out]">
            <div className="bg-slate-950 px-5 py-3.5 rounded-full shadow-2xl shadow-black/20 flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                <CheckCircle size={14} strokeWidth={3} />
              </div>
              <span className="text-xs font-semibold text-white pr-1">Bildirim araç sahibine iletildi.</span>
            </div>
          </div>
        </div>
      )}

      {/* ⚡ DÜZELTME: Animasyonlardaki '-translate-x-1/2' çakışması kaldırıldı. Artık sadece Y ekseninde kayıyor */}
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-15px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

    </div>
  );
};

export default UserProfile;