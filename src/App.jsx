import React, { useState, useEffect, useRef } from "react";
import { db } from "./firebase";
import { collection, addDoc, onSnapshot, query, orderBy, doc, updateDoc } from "firebase/firestore";
import {
  ShieldAlert, Satellite, MapPin, Phone, User, ChevronRight,
  Activity, Siren, Mountain, Users, Signal, Wifi, CheckCircle2,
  AlertTriangle, Radio, Globe, X, Navigation, Volume2, VolumeX, Square, ChevronDown,
  Compass, Crosshair, Trees, HeartPulse, CloudLightning, Camera, MessageSquare
} from "lucide-react";

function IdCardIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <circle cx="8" cy="11" r="2" />
      <path d="M5 17c0-1.66 1.34-3 3-3s3 1.34 3 3" />
      <path d="M14 9h6" />
      <path d="M14 13h6" />
      <path d="M14 17h4" />
    </svg>
  );
}

const PHONE_TRANSLATIONS = {
  EN: { title: "HIMAL GUARD ", subtitle: "Verified Government Gateway Sync", nidBtn: "National Identity (NID)", passportBtn: "International Passport", syncData: "Sync Document Record", placeholderNid: "Enter NID (e.g. 107-261-904-1)", placeholderPass: "Enter Passport Number", broadcasting: "Bypassing absent cellular network. Locking down satellite sub-orbital frequency... Pushing live tracking grids to HQ Command base.", stopSos: "Terminate SOS Beacon" }
};

const DASH_TRANSLATIONS = {
  EN: { hqPanel: "HQ COMMAND PANEL", hqSubtitle: "National ID Federated Search & Rescue Grid Network", systemClock: "SYSTEM CLOCK", activeSignals: "Active Signals", deploymentPosts: "Deployment Posts", registryGateway: "Registry Gateway", liveDesk: "LIVE EMERGENCY OPERATIONS DESK", noDistress: "No distress nodes tracked on the sub-orbital satellite telemetry vector.", citizenDetail: "Target Profile", locationCoords: "Location Vector", statusMonitoring: "Automation Matrix", actionExecution: "Execution Room" },
  NP: { hqPanel: "मुख्यालय कमान प्यानल", hqSubtitle: "राष्ट्रिय परिचयपत्र एकीकृत खोज तथा उद्धार ग्रिड नेटवर्क", systemClock: "प्रणाली घडी", activeSignals: "सक्रिय संकेतहरू", deploymentPosts: "तैनाथी पोष्टहरू", registryGateway: "रजिस्ट्री गेटवे", liveDesk: "लाइभ आपतकालीन सञ्चालन डेस्क", noDistress: "उपग्रह टेलिमेट्री भेक्टरमा कुनै पनि संकट नोडहरू ट्र्याक गरिएको छैन।", citizenDetail: "नागरिक विवरण", locationCoords: "स्थान भेक्टर", statusMonitoring: "स्वचालन म्याट्रिक्स", actionExecution: "कार्यान्वयन कोठा" }
};

const MOCK_GOVERNMENT_REGISTRY = {
  nid: {
    "107-261-904-1": { fullName: "PRINCE ADHIKARI", dob: "2009-07-06", gender: "MALE", nationality: "NEPALI", blood: "O+", guardianPhone: "+9779703671800" },
    "204-512-883-2": { fullName: "AARAV SHARMA", dob: "1995-12-14", gender: "MALE", nationality: "NEPALI", blood: "A+", guardianPhone: "+9779703671800" },
    "319-402-115-9": { fullName: "REYA THAPA", dob: "1998-04-23", gender: "FEMALE", nationality: "NEPALI", blood: "B-", guardianPhone: "+9779703671800" }
  },
  passport: {
    "PC1234567": { fullName: "JOHN SMITH", dob: "1991-03-22", gender: "MALE", nationality: "AMERICAN", homeCountry: "United States", countryCode: "+1", visaNo: "V-9923841", blood: "A-", guardianPhone: "+15550199" },
    "UK7762190": { fullName: "EMMA WATSON", dob: "1994-07-08", gender: "FEMALE", nationality: "BRITISH", homeCountry: "United Kingdom", countryCode: "+44", visaNo: "V-1140922", blood: "AB+", guardianPhone: "+447911123456" },
    "JP3384012": { fullName: "YUTO SATO", dob: "1989-11-02", gender: "MALE", nationality: "JAPANESE", homeCountry: "Japan", countryCode: "+81", visaNo: "V-8830192", blood: "O-", guardianPhone: "+819012345678" }
  }
};

const LOCAL_HACKATHON_SPOTS = [
  { name: "Nepal Engineering College", lat: 27.7019, lng: 85.4217, type: "Base Camp" },
  { name: "Changunarayan", lat: 27.7161, lng: 85.4278, type: "Ranger Station" },
  { name: "Nagarkot", lat: 27.7174, lng: 85.5204, type: "Rescue Base" }
];

const LANGUAGE_OPTIONS = [
  { code: "EN", name: "English", flag: "https://flagcdn.com/w20/gb.png" },
  { code: "NP", name: "Nepali", flag: "https://flagcdn.com/w20/np.png" },
  { code: "IN", name: "Hindi", flag: "https://flagcdn.com/w20/in.png" },
  { code: "FR", name: "French", flag: "https://flagcdn.com/w20/fr.png" },
  { code: "CN", name: "Mandarin", flag: "https://flagcdn.com/w20/cn.png" },
  { code: "ES", name: "Spanish", flag: "https://flagcdn.com/w20/es.png" }
];

const HQ_LANGUAGE_OPTIONS = [
  { code: "EN", name: "English", flag: "https://flagcdn.com/w20/gb.png" },
  { code: "NP", name: "Nepali", flag: "https://flagcdn.com/w20/np.png" }
];

export default function App() {
  const [sosAlerts, setSosAlerts] = useState([]);
  const [now, setNow] = useState(Date.now());
  const [phoneLang, setPhoneLang] = useState("EN");
  const [dashLang, setDashLang] = useState("EN");
  const [phoneLangOpen, setPhoneLangOpen] = useState(false);
  const [dashLangOpen, setDashLangOpen] = useState(false);

  const [smsLogs, setSmsLogs] = useState([]);
  const [phoneState, setPhoneState] = useState("auth_choice"); 
  const [docType, setDocType] = useState("NID");
  const [idInput, setIdInput] = useState("");
  const [localEmergencyContact, setLocalEmergencyContact] = useState("+977 9703671800"); 
  const [authError, setAuthError] = useState("");
  const [activeTrekker, setActiveTrekker] = useState(null);
  const [activeSosId, setActiveSosId] = useState(null);
  const [audioMuted, setAudioMuted] = useState(false);

  const [selectedHazard, setSelectedHazard] = useState(""); 
  const [customMessage, setCustomMessage] = useState("");
  const [operatorConfirmed, setOperatorConfirmed] = useState(false);
  const [liveCoords, setLiveCoords] = useState({ lat: 27.7019, lng: 85.4217, isCustom: false });

  const [frontCamAllowed, setFrontCamAllowed] = useState(false);
  const [backCamAllowed, setBackCamAllowed] = useState(false);
  const frontVideoRef = useRef(null);
  const backVideoRef = useRef(null);
  
  const audioCtxRef = useRef(null);
  const toneIntervalRef = useRef(null);

  const pt = PHONE_TRANSLATIONS["EN"]; 
  const dt = DASH_TRANSLATIONS[dashLang] || DASH_TRANSLATIONS["EN"];

  const currentSelectedLangObj = LANGUAGE_OPTIONS.find(l => l.code === phoneLang) || LANGUAGE_OPTIONS[0];
  const currentHQSelectedLangObj = HQ_LANGUAGE_OPTIONS.find(l => l.code === dashLang) || HQ_LANGUAGE_OPTIONS[0];

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!db) return;
    const q = query(collection(db, "sos_alerts"), orderBy("startedAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSosAlerts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => console.error(err));
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLiveCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude, isCustom: true }),
        () => console.log("Defaulting to location metrics"),
        { enableHighAccuracy: true }
      );
    }

    async function configureCameraHardware() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 }, audio: false });
        setFrontCamAllowed(true);
        setBackCamAllowed(true);
        if (frontVideoRef.current) frontVideoRef.current.srcObject = stream;
        if (backVideoRef.current) backVideoRef.current.srcObject = stream;
      } catch (err) {
        console.log("Media device pipeline access fault context", err);
      }
    }
    configureCameraHardware();
  }, []);

  const startSirenLoop = () => {
    if (audioMuted) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      let toggle = true;
      toneIntervalRef.current = setInterval(() => {
        if (!ctx || ctx.state === "closed") return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(toggle ? 880 : 660, ctx.currentTime);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + 0.4);
        toggle = !toggle;
      }, 500);
    } catch (e) {}
  };

  const stopSirenLoop = () => {
    if (toneIntervalRef.current) clearInterval(toneIntervalRef.current);
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close().catch(() => {});
    }
  };

  useEffect(() => {
    const criticalAlerts = sosAlerts.filter(a => a.status === "CRITICAL");
    if (criticalAlerts.length > 0 && !audioMuted) {
      stopSirenLoop();
      startSirenLoop();
    } else {
      stopSirenLoop();
    }
    return () => stopSirenLoop();
  }, [sosAlerts, audioMuted]);

  const executeRealSmsBypass = (trekker, hazardType) => {
    const cleanLocalNumber = localEmergencyContact.replace(/\s+/g, "");
    const cleanGuardianNumber = trekker.guardianPhone.replace(/\s+/g, "");
    const targetRecipient = cleanLocalNumber || cleanGuardianNumber || "+9779703671800";

    const displayHazard = hazardType ? hazardType.toUpperCase() : "GENERAL UNKNOWN CRISIS";
    let msgPayload = `HIMAL GUARD SOS! [${displayHazard}] ${trekker.name} Loc: ${liveCoords.lat.toFixed(4)}N, ${liveCoords.lng.toFixed(4)}E. Map Grid Link: http://maps.google.com/?q=${liveCoords.lat},${liveCoords.lng}`;

    const consoleLogEntry = `// [SMS HARDWARE ENGINE] Executing real device intent to target: ${targetRecipient} | Payload: "${msgPayload}"`;
    setSmsLogs(prev => [consoleLogEntry, ...prev]);

    const smsUri = `sms:${targetRecipient}?body=${encodeURIComponent(msgPayload)}`;
    window.location.href = smsUri;
  };

  const handleGovernmentValidation = async () => {
    setAuthError("");
    const targetRegistry = MOCK_GOVERNMENT_REGISTRY[docType.toLowerCase()];
    const identityProfile = targetRegistry[idInput.trim()];

    if (identityProfile) {
      const currentTrackedSpot = { name: "Live Handheld Vector Position", lat: liveCoords.lat, lng: liveCoords.lng };
      const trekkerPayload = {
        name: identityProfile.fullName,
        dob: identityProfile.dob,
        gender: identityProfile.gender,
        nationality: identityProfile.nationality,
        blood: identityProfile.blood,
        guardianPhone: identityProfile.guardianPhone,
        docType,
        docId: idInput.trim(),
        spot: currentTrackedSpot,
        homeCountry: identityProfile.homeCountry || "N/A",
        countryCode: identityProfile.countryCode || "N/A",
        visaNo: identityProfile.visaNo || "N/A",
        timestamp: Date.now()
      };

      try {
        await addDoc(collection(db, "trekkers"), trekkerPayload);
      } catch (err) { console.error("Could not upload trekker record backup row: ", err); }

      setActiveTrekker(trekkerPayload);
      setPhoneState("logged_in");
    } else {
      setAuthError(`Record mismatch. Try: ${docType === 'NID' ? '107-261-904-1' : 'PC1234567'}`);
    }
  };

  const captureDualPerspectivePhotoBase64 = () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 320; 
      canvas.height = 240;
      const ctx = canvas.getContext("2d");
      
      const targetVideo = frontVideoRef.current || backVideoRef.current;
      if (targetVideo && targetVideo.readyState >= 2) {
        // Direct pixel buffer layout matrix sampling conversion
        ctx.drawImage(targetVideo, 0, 0, 320, 240);
        return canvas.toDataURL("image/jpeg", 0.8);
      }
    } catch (e) { 
      console.log("Dual frame capture conversion failure context", e); 
    }
    return "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80"; 
  };

  const triggerSosBroadcast = async () => {
    if (!activeTrekker) return;
    
    const imagePayloadBase64Str = captureDualPerspectivePhotoBase64();

    let autoAssetDispatch = "General Tactical Response Forces";
    if (selectedHazard === "forest") autoAssetDispatch = "Forest Ranger + Alpine Rescue Core";
    else if (selectedHazard === "lost") autoAssetDispatch = "Local Search & Guide Team";
    else if (selectedHazard === "medical") autoAssetDispatch = "Medical Heli-Ambulance Core";
    else if (selectedHazard === "weather") autoAssetDispatch = "Severe Weather Response Squad";
    else if (selectedHazard === "other") autoAssetDispatch = `Custom Tactical Force: ${customMessage || "Special Units"}`;

    const sosPayload = {
      name: activeTrekker.name,
      blood: activeTrekker.blood,
      docType: activeTrekker.docType,
      docId: activeTrekker.docId,
      spot: { 
        name: "Live Satellite Tracking Grid Position Vector", 
        lat: liveCoords.lat, 
        lng: liveCoords.lng,
        mapsLink: `http://maps.google.com/?q=${liveCoords.lat},${liveCoords.lng}`
      },
      status: "CRITICAL",
      hazardMode: selectedHazard || "unspecified",
      customMessage: customMessage || "None Provided",
      allocatedForce: autoAssetDispatch,
      operatorReviewDone: false,
      startedAt: Date.now(),
      homeCountry: activeTrekker.homeCountry,
      visaNo: activeTrekker.visaNo,
      countryCode: activeTrekker.countryCode,
      localContactProvided: localEmergencyContact,
      capturedPhoto: imagePayloadBase64Str,
      distanceAwayKm: (Math.random() * 6 + 2).toFixed(1)
    };

    try {
      const docRef = await addDoc(collection(db, "sos_alerts"), sosPayload);
      setActiveSosId(docRef.id);
      setPhoneState("sos_mode");
      executeRealSmsBypass(activeTrekker, selectedHazard);
    } catch (err) {
      console.error(err);
    }
  };

  const killSosSignal = async () => {
    if (activeSosId) {
      try {
        await updateDoc(doc(db, "sos_alerts", activeSosId), { status: "RESOLVED", resolvedAt: Date.now() });
      } catch (e) {}
    }
    setPhoneState("logged_in");
    setActiveSosId(null);
    setOperatorConfirmed(false);
  };

  const dispatchRescueOfficers = async (alertObj, forceType) => {
    const finalForce = forceType || alertObj.allocatedForce || "Emergency Response Units";
    const coordinatesStr = `${alertObj.spot?.lat?.toFixed(4)}°N, ${alertObj.spot?.lng?.toFixed(4)}°E`;
    
    const terminalDispatchMessage = `// [HQ DISPATCH PROTOCOL] ${finalForce} has been dispatched for ${alertObj.name} at [${coordinatesStr}], assuring the local guardian is informed about the incident and informing them now.`;
    setSmsLogs(prev => [terminalDispatchMessage, ...prev]);

    try {
      const updates = { status: "DISPATCHED", operatorReviewDone: true, distanceAwayKm: "3.4" };
      if (forceType) updates.allocatedForce = forceType;
      await updateDoc(doc(db, "sos_alerts", alertObj.id), updates);
    } catch (e) {}
  };

  const activeCurrentSignalNode = sosAlerts.find(a => a.id === activeSosId);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-200 font-sans p-6 md:p-8 flex flex-col lg:flex-row gap-8 items-start justify-center">
      
      {/* Invisible video layout wrapper so standard HTML5 canvases can sample live pixel buffers properly */}
     
     {/* Invisible fixed layout ensuring standard HTML5 canvases can sample live stream layers properly */}
      <div style={{ position: "fixed", top: 0, left: 0, width: "320px", height: "240px", opacity: "0.01", pointerEvents: "none", zIndex: -9999 }}>
        <video ref={frontVideoRef} autoPlay playsInline muted width="320" height="240" onLoadedMetadata={(e) => e.target.play()} />
        <video ref={backVideoRef} autoPlay playsInline muted width="320" height="240" onLoadedMetadata={(e) => e.target.play()} />
      </div>

      {/* ==================== COMPACT PHONE VIEWPORT ==================== */}
      <div className="w-full max-w-[360px] shrink-0 mx-auto lg:mx-0">
        <div className="border-[6px] border-zinc-900 rounded-[40px] bg-zinc-900 h-[670px] flex flex-col relative overflow-hidden shadow-2xl">
          
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-30 w-[90px] h-[22px] bg-black rounded-full" />

          <div className="px-5 pt-5 pb-2 flex justify-between items-center text-[11px] text-zinc-400 font-medium">
            <span>{new Date(now).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
            <div className="relative">
              <button onClick={() => setPhoneLangOpen(!phoneLangOpen)} className="flex items-center gap-1.5 bg-zinc-800 border border-zinc-700 px-2 py-0.5 rounded text-zinc-300 hover:bg-zinc-700 transition text-[10px]">
                <img src={currentSelectedLangObj.flag} alt="" className="w-3.5 h-2.5 object-cover rounded-sm" />
                <span>{currentSelectedLangObj.code}</span>
                <ChevronDown className="w-3 h-3 text-zinc-500" />
              </button>
              {phoneLangOpen && (
                <div className="absolute right-0 mt-1 bg-zinc-800 border border-zinc-700 rounded shadow-xl py-1 z-50 w-28 max-h-48 overflow-y-auto">
                  {LANGUAGE_OPTIONS.map((lang) => (
                    <button 
                      key={lang.code}
                      onClick={() => { setPhoneLang(lang.code); setPhoneLangOpen(false); }} 
                      className="w-full text-left px-2 py-1 text-[10px] hover:bg-zinc-700 flex items-center gap-1.5 text-zinc-200"
                    >
                      <img src={lang.flag} alt="" className="w-3.5 h-2.5 object-cover rounded-sm" /> {lang.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bg-zinc-950 px-5 py-1.5 text-[10px] text-zinc-500 border-b border-zinc-800/50 flex justify-between items-center font-mono">
            <span>HIMAL-NET SIMULATION</span>
            <span className="text-emerald-500 flex items-center gap-1"><Wifi className="w-3 h-3" /> CONNECTED</span>
          </div>

          <div className="flex-1 p-5 flex flex-col justify-between overflow-y-auto bg-zinc-950/40">
            
            {phoneState === "auth_choice" && (
              <div className="my-auto space-y-6 text-center">
                <div className="w-14 h-14 bg-zinc-800 border border-zinc-700 rounded-xl flex items-center justify-center mx-auto text-emerald-400">
                  <Mountain className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-white">{pt.title}</h2>
                  <p className="text-xs text-zinc-400 mt-1">{pt.subtitle}</p>
                </div>
                <div className="space-y-2.5 pt-4">
                  <button onClick={() => { setDocType("NID"); setPhoneState("verify_form"); }} className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl text-xs font-semibold flex items-center justify-center gap-2.5 transition text-zinc-200">
                    <img src="https://flagcdn.com/w20/np.png" alt="" className="w-4 h-3 object-cover rounded-sm" /> {pt.nidBtn}
                  </button>
                  <button onClick={() => { setDocType("Passport"); setPhoneState("verify_form"); }} className="w-full py-3 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-xl text-xs font-semibold flex items-center justify-center gap-2.5 transition text-zinc-200">
                    <Globe className="w-4 h-4 text-emerald-400" /> {pt.passportBtn}
                  </button>
                </div>
              </div>
            )}

            {phoneState === "verify_form" && (
              <div className="my-auto space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
                  <IdCardIcon className="w-4 h-4 text-emerald-400" /> {docType} Gateway Sync
                </h3>
                
                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] uppercase font-bold tracking-wider text-zinc-500 block mb-1">Document Number</label>
                    <input
                      type="text"
                      placeholder={docType === "NID" ? pt.placeholderNid : pt.placeholderPass}
                      value={idInput}
                      onChange={(e) => setIdInput(e.target.value)}
                      className="w-full p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 focus:outline-none focus:border-zinc-600 text-xs text-zinc-200 placeholder:text-zinc-700 font-mono text-center transition-all"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold tracking-wider text-zinc-500 block mb-1">Local Emergency Contact SMS Recipient</label>
                    <input
                      type="text"
                      placeholder="e.g. +977 9703671800"
                      value={localEmergencyContact}
                      onChange={(e) => setLocalEmergencyContact(e.target.value)}
                      className="w-full p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 focus:outline-none focus:border-zinc-600 text-xs text-zinc-200 placeholder:text-zinc-700 font-mono text-center transition-all text-emerald-400"
                    />
                  </div>
                </div>

                {authError && <p className="text-[11px] text-rose-400 font-medium text-center">{authError}</p>}
                
                <div className="flex gap-2 pt-2">
                  <button onClick={() => { setPhoneState("auth_choice"); setIdInput(""); setAuthError(""); }} className="flex-1 py-2.5 bg-zinc-900 text-zinc-400 rounded-lg text-xs hover:bg-zinc-800 transition">Cancel</button>
                  <button onClick={handleGovernmentValidation} className="flex-1 py-2.5 bg-zinc-200 hover:bg-white text-zinc-950 font-bold rounded-lg text-xs transition">{pt.syncData}</button>
                </div>
              </div>
            )}

            {phoneState === "logged_in" && activeTrekker && (
              <div className="flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-3">
                  <div className="bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl">
                    <span className="text-[9px] text-emerald-400 font-bold tracking-wider uppercase block mb-0.5">Authenticated Profile</span>
                    <h4 className="text-xs font-bold text-white">{activeTrekker.name}</h4>
                    <p className="text-[10px] text-zinc-400">{activeTrekker.nationality} • Blood Type {activeTrekker.blood}</p>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider flex items-center justify-between">
                      <span className="flex items-center gap-1"><Navigation className="w-3 h-3 text-emerald-400" /> Telemetry Frame</span>
                      <span className="text-[8px] font-mono text-emerald-500 font-bold">LIVE FRAME ARMED</span>
                    </div>
                    <div className="w-full h-[90px] bg-zinc-950 rounded-xl border border-zinc-900 overflow-hidden relative">
                      <iframe
                        key={`${liveCoords.lat}-${liveCoords.lng}`}
                        title="Simulated Tracking Map"
                        src={`https://maps.google.com/maps?q=${liveCoords.lat},${liveCoords.lng}&z=14&output=embed`}
                        className="w-full h-full opacity-50 filter grayscale invert contrast-125 border-0"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Crisis Event Selection</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button onClick={() => setSelectedHazard(selectedHazard === "lost" ? "" : "lost")} className={`p-1.5 rounded-lg border text-left transition-all ${selectedHazard === 'lost' ? 'bg-sky-950/80 border-sky-500 text-sky-200' : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:bg-sky-950/40 hover:border-sky-500'}`}>
                        <Compass className="w-3.5 h-3.5 mb-0.5 text-sky-400" />
                        <span className="text-[10px] font-medium block">Lost / Stray</span>
                      </button>
                      <button onClick={() => setSelectedHazard(selectedHazard === "medical" ? "" : "medical")} className={`p-1.5 rounded-lg border text-left transition-all ${selectedHazard === 'medical' ? 'bg-rose-950/80 border-rose-500 text-rose-200' : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:bg-rose-950/40 hover:border-rose-500'}`}>
                        <HeartPulse className="w-3.5 h-3.5 mb-0.5 text-rose-400" />
                        <span className="text-[10px] font-medium block">Injury / Medical</span>
                      </button>
                      <button onClick={() => setSelectedHazard(selectedHazard === "forest" ? "" : "forest")} className={`p-1.5 rounded-lg border text-left transition-all ${selectedHazard === 'forest' ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200' : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:bg-emerald-950/40 hover:border-emerald-500'}`}>
                        <Trees className="w-3.5 h-3.5 mb-0.5 text-emerald-400" />
                        <span className="text-[10px] font-medium block">Forest Wilds</span>
                      </button>
                      <button onClick={() => setSelectedHazard(selectedHazard === "weather" ? "" : "weather")} className={`p-1.5 rounded-lg border text-left transition-all ${selectedHazard === 'weather' ? 'bg-amber-950/80 border-amber-500 text-amber-200' : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:bg-amber-950/40 hover:border-amber-500'}`}>
                        <CloudLightning className="w-3.5 h-3.5 mb-0.5 text-amber-400" />
                        <span className="text-[10px] font-medium block">Storm Crisis</span>
                      </button>
                    </div>
                    <div className="pt-1">
                      <button onClick={() => setSelectedHazard(selectedHazard === "other" ? "" : "other")} className={`w-full p-1.5 rounded-lg border text-left transition-all flex items-center gap-2 ${selectedHazard === 'other' ? 'bg-purple-950/80 border-purple-500 text-purple-200' : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:bg-purple-950/40 hover:border-purple-500'}`}>
                        <MessageSquare className="w-3.5 h-3.5 text-purple-400" />
                        <span className="text-[10px] font-medium block">Other Situation / Custom Notes</span>
                      </button>
                    </div>
                  </div>

                  {selectedHazard === "other" && (
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-bold text-zinc-500">Specify Situation Details</label>
                      <textarea
                        rows={2}
                        value={customMessage}
                        onChange={(e) => setCustomMessage(e.target.value)}
                        placeholder="Type any specific distress details or notes here..."
                        className="w-full p-2 bg-zinc-900 text-xs rounded-lg border border-zinc-800 text-zinc-200 placeholder:text-zinc-700 focus:outline-none focus:border-zinc-600 resize-none"
                      />
                    </div>
                  )}
                </div>

                <button onClick={triggerSosBroadcast} className="w-14 h-14 bg-red-600 rounded-full mx-auto flex flex-col items-center justify-center text-white border-4 border-zinc-900 shadow-xl hover:bg-red-500 hover:scale-105 transition-all">
                  <Siren className="w-4 h-4 animate-bounce" />
                  <span className="text-[9px] font-bold tracking-wider mt-0.5">SOS</span>
                </button>
              </div>
            )}

            {phoneState === "sos_mode" && activeTrekker && (
              <div className="flex-1 flex flex-col justify-between text-center py-4">
                <div className="space-y-3">
                  <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center mx-auto animate-pulse">
                    <Radio className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xs font-bold text-red-500 tracking-wider uppercase">BROADCASTING DUAL IMAGES</h3>
                  
                  {activeCurrentSignalNode?.status === "DISPATCHED" ? (
                    <div className="bg-emerald-950 border border-emerald-800 rounded-xl p-3 text-center my-2 animate-pulse">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
                      <div className="text-xs font-bold text-white">RESCUE VEHICLE DISPATCHED</div>
                      <div className="text-[10px] text-emerald-300 font-mono mt-1">
                        ★ Helper is <span className="underline font-bold text-white">{activeCurrentSignalNode.distanceAwayKm || "3.4"} km</span> away!
                      </div>
                    </div>
                  ) : (
                    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-2.5 text-center text-[10px] text-zinc-400">
                      Telemetry link established. Waiting for HQ Manual dispatch confirmation vector...
                    </div>
                  )}

                  <p className="text-[10px] text-zinc-400 leading-normal">{pt.broadcasting}</p>
                </div>
                <button onClick={killSosSignal} className="w-full py-2 bg-zinc-900 border border-zinc-800 text-red-400 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 hover:bg-zinc-800 transition-all">
                  <Square className="w-3 h-3 fill-red-500 text-red-500" /> {pt.stopSos}
                </button>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* ==================== HQ CONTROL PANEL PLATFORM ==================== */}
      <div className="flex-1 w-full bg-zinc-900 border border-zinc-800 rounded-[24px] p-6 flex flex-col justify-between shadow-2xl min-h-[670px]">
        
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-emerald-400">
                <Mountain className="w-4 h-4" />
              </div>
              <div>
                <h1 className="text-sm font-bold tracking-wider flex items-center gap-2 text-white">
                  HIMAL GUARD <span className="text-[10px] font-mono bg-zinc-950 px-2 py-0.5 rounded text-zinc-400">{dt.hqPanel}</span>
                </h1>
                <p className="text-xs text-zinc-400 mt-0.5">{dt.hqSubtitle}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setAudioMuted(!audioMuted)} 
                className="p-2 rounded-lg bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 transition-all text-zinc-300 flex items-center gap-1.5 text-xs font-semibold"
              >
                {audioMuted ? (
                  <>
                    <VolumeX className="w-4 h-4 text-zinc-500" />
                    <span>Station Siren Muted</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-emerald-400 animate-pulse" />
                    <span className="text-zinc-200">Station Siren Active</span>
                  </>
                )}
              </button>

              <div className="relative">
                <button onClick={() => setDashLangOpen(!dashLangOpen)} className="flex items-center gap-1.5 bg-zinc-800 border border-zinc-700 px-3 py-1.5 rounded-lg text-zinc-300 hover:bg-zinc-700 text-xs font-medium transition-all">
                  <img src={currentHQSelectedLangObj.flag} alt="" className="w-4 h-3 object-cover rounded-sm" />
                  <span>{currentHQSelectedLangObj.name}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
                </button>
                {dashLangOpen && (
                  <div className="absolute right-0 mt-1 bg-zinc-800 border border-zinc-700 rounded-lg shadow-xl py-1 z-50 w-28">
                    {HQ_LANGUAGE_OPTIONS.map((lang) => (
                      <button 
                        key={lang.code}
                        onClick={() => { setDashLang(lang.code); setDashLangOpen(false); }} 
                        className="w-full text-left px-3 py-1.5 text-xs hover:bg-zinc-700 flex items-center gap-1.5 text-zinc-300"
                      >
                        <img src={lang.flag} alt="" className="w-4 h-3 object-cover rounded-sm" /> {lang.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="text-[11px] font-mono bg-zinc-950 border border-zinc-800 px-3 py-1.5 rounded-lg text-zinc-400">
                {dt.systemClock}: {new Date(now).toLocaleTimeString()}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-zinc-950 border border-zinc-800/80 p-4 rounded-xl flex items-center gap-3">
              <ShieldAlert className="w-5 h-5 text-rose-500" />
              <div>
                <div className="text-[10px] text-zinc-400 uppercase tracking-wider">{dt.activeSignals}</div>
                <div className="text-xs font-bold text-zinc-200">{sosAlerts.filter(r => r.status !== "RESOLVED").length} Active Flares</div>
              </div>
            </div>
            <div className="bg-zinc-950 border border-zinc-800/80 p-4 rounded-xl flex items-center gap-3">
              <Users className="w-5 h-5 text-zinc-400" />
              <div>
                <div className="text-[10px] text-zinc-400 uppercase tracking-wider">{dt.deploymentPosts}</div>
                <div className="text-xs font-bold text-zinc-200">3 Base Camps</div>
              </div>
            </div>
            <div className="bg-zinc-950 border border-zinc-800/80 p-4 rounded-xl flex items-center gap-3">
              <Activity className="w-5 h-5 text-emerald-400" />
              <div>
                <div className="text-[10px] text-zinc-400 uppercase tracking-wider">{dt.registryGateway}</div>
                <div className="text-xs font-mono font-bold text-emerald-400">FEDERATED LIVE</div>
              </div>
            </div>
          </div>

          <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-3">{dt.liveDesk}</h3>
          
          <div className="overflow-y-auto h-[210px] border border-zinc-800 rounded-xl bg-zinc-950/40 mb-6">
            {sosAlerts.filter(r => r.status !== "RESOLVED").length === 0 ? (
              <div className="text-center py-16 text-zinc-500 text-xs flex flex-col items-center gap-1">
                <Radio className="w-4 h-4 text-zinc-700 mb-1" /> {dt.noDistress}
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-zinc-950 text-[10px] text-zinc-400 border-b border-zinc-800 font-bold uppercase tracking-wider">
                    <th className="p-3">Live Camera Snapshot Feed</th>
                    <th className="p-3">{dt.citizenDetail}</th>
                    <th className="p-3">{dt.locationCoords}</th>
                    <th className="p-3">Automatic Force Recommendation</th>
                    <th className="p-3 text-right">Manual Route Assignment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {sosAlerts.filter(r => r.status !== "RESOLVED").map((alert) => (
                    <tr key={alert.id} className="bg-zinc-900/40 align-top">
                      <td className="p-3">
                        {alert.capturedPhoto && alert.capturedPhoto.startsWith("data:") ? (
                          <div className="relative group w-32 h-16 bg-zinc-950 rounded-lg border border-zinc-800 overflow-hidden">
                            <img src={alert.capturedPhoto} alt="Evidence Frame" className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <div className="w-32 h-16 bg-zinc-950 rounded-lg border border-zinc-800 flex flex-col items-center justify-center text-zinc-600 text-[9px]">
                            <Camera className="w-3 h-3 mb-0.5" /> Camera Payload Error
                          </div>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-zinc-100">{alert.name}</div>
                        <div className="text-[10px] text-zinc-400">
                          {alert.docType}: {alert.docId}
                        </div>
                        {alert.customMessage && alert.customMessage !== "None Provided" && (
                          <div className="text-[10px] bg-zinc-950 p-1 rounded border border-zinc-800 text-purple-300 font-mono mt-1">
                            Note: "{alert.customMessage}"
                          </div>
                        )}
                      </td>
                      <td className="p-3 font-mono text-[11px] text-zinc-300">
                        <div>{alert.spot?.lat?.toFixed(4)}°N, {alert.spot?.lng?.toFixed(4)}°E</div>
                        {alert.spot?.mapsLink && (
                          <a href={alert.spot.mapsLink} target="_blank" rel="noreferrer" className="text-[10px] text-emerald-400 hover:underline block mt-1 font-sans font-semibold">
                            ➔ View Live Route Map
                          </a>
                        )}
                      </td>
                      <td className="p-3">
                        <span className="px-1.5 py-0.5 text-[9px] font-bold bg-zinc-950 rounded border border-zinc-800 text-zinc-300 uppercase">
                          {alert.hazardMode || "unspecified"}
                        </span>
                        <div className="text-[11px] text-amber-400 mt-1">➔ {alert.allocatedForce}</div>
                      </td>
                      <td className="p-3 text-right">
                        {alert.status !== "DISPATCHED" ? (
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-end gap-1.5">
                              <label className="text-[9px] text-zinc-400 flex items-center gap-1 cursor-pointer select-none">
                                <input type="checkbox" checked={operatorConfirmed} onChange={(e) => setOperatorConfirmed(e.target.checked)} className="rounded bg-zinc-950 border-zinc-800 text-emerald-600 focus:ring-0 w-3 h-3" />
                                Confirmed Match
                              </label>
                              <button 
                                disabled={!operatorConfirmed} 
                                onClick={() => dispatchRescueOfficers(alert, null)} 
                                className={`px-2 py-1 rounded text-[10px] font-bold uppercase transition-all ${operatorConfirmed ? 'bg-zinc-200 text-zinc-950 hover:bg-white' : 'bg-zinc-800 text-zinc-500'}`}
                              >
                                Auto Dispatch
                              </button>
                            </div>
                            <div className="flex gap-1 justify-end">
                              <button disabled={!operatorConfirmed} onClick={() => dispatchRescueOfficers(alert, "Air Heli Ambulance Squad")} className="px-1.5 py-0.5 rounded text-[8px] bg-zinc-800 border border-zinc-700 hover:border-zinc-500 text-zinc-300 disabled:opacity-40">
                                + Air Heli
                              </button>
                              <button disabled={!operatorConfirmed} onClick={() => dispatchRescueOfficers(alert, "Ground Ranger Core Team")} className="px-1.5 py-0.5 rounded text-[8px] bg-zinc-800 border border-zinc-700 hover:border-zinc-500 text-zinc-300 disabled:opacity-40">
                                + Rangers
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="text-right space-y-1">
                            <span className="text-[10px] text-emerald-400 font-bold bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800 inline-block">
                              ✓ ACTIVATED DISPATCH
                            </span>
                            <div className="text-[9px] text-zinc-500 font-mono">Helper Track: {alert.distanceAwayKm || "3.4"} km out</div>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="border border-zinc-800 bg-zinc-950/60 p-4 rounded-xl mb-4">
          <div className="text-[10px] font-bold text-zinc-400 mb-3 uppercase tracking-wider flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-emerald-400" /> ACTIVE GEOGRAPHIC SECURITY COMMAND STATIONS
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            {LOCAL_HACKATHON_SPOTS.map((spot, i) => (
              <div key={i} className="bg-zinc-900/60 border border-zinc-800 p-3 rounded-lg flex justify-between items-center">
                <div>
                  <div className="font-bold text-zinc-200">{spot.name}</div>
                  <div className="text-[10px] text-zinc-500 font-mono mt-0.5">{spot.lat}° N, {spot.lng}° E</div>
                </div>
                <span className="text-[9px] text-zinc-400 bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-800 font-medium">{spot.type}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 h-[95px] font-mono text-[11px] text-zinc-500 overflow-y-auto select-all">
          {smsLogs.length === 0 ? (
            <span>// TELECOMMUNICATION NATIVE DEVICE GATEWAY CORE <br/>// Standing by. Submit your profile inputs on the left interface layout, select a tracking vector, and execute an SOS beacon to deploy native cellular messages.</span>
          ) : (
            smsLogs.map((log, i) => <div key={i} className="text-emerald-400 mb-1">{log}</div>)
          )}
        </div>

      </div>
    </div>
  );
}