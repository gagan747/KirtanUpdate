import React, { useState, useEffect } from "react";
import { 
  Users, 
  Search, 
  Trash2, 
  FileSpreadsheet, 
  Activity, 
  Lock, 
  LogOut, 
  ArrowLeft, 
  RefreshCw,
  Database,
  ShieldAlert
} from "lucide-react";
import RegistrationForm from "./components/RegistrationForm";
import KhandaSymbol from "./components/KhandaSymbol";
import NishanSahibFlag from "./components/NishanSahibFlag";
import AkjLogo from "./components/AkjLogo";
import { SubmissionResponse } from "./types";

export default function App() {
  // Client-side state routing representing either "/" (Registration page) or "/admin" (Admin portal)
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  
  // Admin Login states
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [adminToken, setAdminToken] = useState<string | null>(
    localStorage.getItem("gurmat_camp_admin_token")
  );
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Database submissions states
  const [submissions, setSubmissions] = useState<SubmissionResponse[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [isLoadingSubmissions, setIsLoadingSubmissions] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Sync state router on browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Safe router navigation helper
  const navigateTo = (path: string) => {
    window.history.pushState({}, "", path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Fetch registrations once authenticated
  useEffect(() => {
    if (currentPath !== "/admin" || !adminToken) return;

    setIsLoadingSubmissions(true);
    fetch("/api/submissions", {
      headers: {
        "Authorization": `Bearer ${adminToken}`
      }
    })
      .then((res) => {
        if (res.status === 401) {
          // Token expired or invalid
          setAdminToken(null);
          localStorage.removeItem("gurmat_camp_admin_token");
          throw new Error("Session expired. Please log in again.");
        }
        return res.json();
      })
      .then((data: SubmissionResponse[]) => {
        setSubmissions(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error("Error retrieving campers database:", err);
      })
      .finally(() => setIsLoadingSubmissions(false));
  }, [currentPath, adminToken, refreshTrigger]);

  // Handle Login submission
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsLoggingIn(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        setAdminToken(result.token);
        localStorage.setItem("gurmat_camp_admin_token", result.token);
        setUsername("");
        setPassword("");
      } else {
        setLoginError(result.error || "Credentials verification failed. Please try again.");
      }
    } catch (err: any) {
      setLoginError("Could not connect to authentication services.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Handle Logout
  const handleLogout = () => {
    setAdminToken(null);
    localStorage.removeItem("gurmat_camp_admin_token");
  };

  // Secure administrative deletion endpoint logic
  const handleDelete = async (id: string, camperName: string) => {
    if (!confirm(`Are you sure you want to permanently remove registration record for "${camperName}"? This will delete their database entry and photo.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/submissions/${id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${adminToken}`
        }
      });

      if (res.ok) {
        // Remove locally from UI state
        setSubmissions((prev) => prev.filter((item) => item._id !== id));
      } else {
        const errData = await res.json();
        alert(`Failed to delete record: ${errData.error}`);
      }
    } catch (err) {
      console.error("Error hitting deletion API:", err);
      alert("Network error: Could not complete registration deletion.");
    }
  };

  // Search filter matching
  const filteredSubmissions = submissions.filter((item) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = 
      item.name.toLowerCase().includes(query) ||
      item.fatherName.toLowerCase().includes(query) ||
      item.contactNumber.includes(query) ||
      (item.emergencyContactNumber && item.emergencyContactNumber.includes(query));
    
    const matchesGender = genderFilter ? item.gender === genderFilter : true;
    return matchesSearch && matchesGender;
  });

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-between selection:bg-orange-500 selection:text-white font-sans">
      
      {/* Background ambient gradient decoration */}
      <div className="absolute top-0 left-0 w-full h-[550px] bg-gradient-to-b from-sky-100/40 via-amber-20/20 to-transparent pointer-events-none -z-10" />

      {/* ----------------- RENDER PUBLIC REGISTRATION PATH ----------------- */}
      {currentPath !== "/admin" ? (
        <>
          <main className="flex-grow container mx-auto px-4 py-4 md:py-8">
            <RegistrationForm />
          </main>

          {/* Simple, dignified Footer */}
          <footer className="bg-slate-900 text-slate-300 py-8 px-4 text-center border-t border-slate-800 print:hidden mt-12">
            <div className="max-w-4xl mx-auto flex items-center justify-center font-medium text-xs text-slate-400">
              <p>© 2026 Dehradun Summer Gurmat Camp. Dedicated to promoting Sikh history, faith, and Gurmat values.</p>
            </div>
          </footer>
        </>
      ) : (
        /* ----------------- RENDER ADMIN PATH ("/admin") ----------------- */
        <main className="flex-grow container mx-auto px-4 py-6 md:py-10 max-w-7xl">
          
          {/* Header Panel with Navigation Back option */}
          <div className="flex flex-col sm:flex-row justify-between items-center bg-white border border-slate-200 rounded-2xl p-4 shadow-sm mb-8 gap-4">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => navigateTo("/")}
                className="p-2 hover:bg-slate-100 rounded-xl text-gray-500 hover:text-gray-900 transition flex items-center justify-center border border-slate-100"
                title="Go to Registration Form"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-xl font-black text-[#0f2240] tracking-tight flex items-center gap-2">
                  <KhandaSymbol className="w-6 h-6" color="#0f2240" />
                  <span>Summer Gurmat Camp Dashboard</span>
                </h1>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Dehradun Camp Database Administration</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => navigateTo("/")}
                className="px-4 py-2 text-xs font-black text-[#0f2240] bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition"
              >
                ◀ Main Registration Page
              </button>
              {adminToken && (
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 text-xs font-black text-white bg-rose-600 hover:bg-rose-700 rounded-xl flex items-center gap-1.5 transition shadow"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out Admin</span>
                </button>
              )}
            </div>
          </div>

          {/* Prompt Login Gate if token not present */}
          {!adminToken ? (
            <div className="max-w-md mx-auto py-12">
              <div className="bg-white border border-slate-200 rounded-3xl shadow-xl overflow-hidden">
                {/* Visual Emblem Header */}
                <div className="bg-gradient-to-b from-[#0f2240] to-[#04132b] p-6 text-center text-white flex flex-col items-center select-none">
                  {/* Symmetrical Header Flags */}
                  <div className="flex justify-center items-center gap-6 mb-4">
                    <NishanSahibFlag className="h-16" />
                    <AkjLogo className="w-14 h-14" color="white" />
                    <NishanSahibFlag className="h-16" />
                  </div>
                  <h2 className="text-lg font-black tracking-widest text-[#f37021] uppercase">Organizer Verification Gate</h2>
                  <p className="text-[10px] text-slate-300 tracking-wider font-semibold mt-1">LOG IN TO ACCES REGISTERED CAMPERS DATA</p>
                </div>

                <form onSubmit={handleLogin} className="p-6 md:p-8 space-y-4 bg-slate-50/50">
                  {loginError && (
                    <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 flex-shrink-0 text-rose-500" />
                      <span>{loginError}</span>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block uppercase">Admin Username</label>
                    <input 
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter username"
                      className="w-full text-sm font-semibold bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 outline-none focus:border-orange-500 text-slate-800"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 block uppercase">Admin Password</label>
                    <input 
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full text-sm font-semibold bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 outline-none focus:border-orange-500 text-slate-800"
                    />
                  </div>

                  <button 
                    type="submit"
                    disabled={isLoggingIn}
                    className="w-full py-3 bg-[#f37021] hover:bg-[#d6570f] disabled:bg-slate-400 text-white font-extrabold text-sm rounded-xl tracking-wider uppercase transition shadow-md flex items-center justify-center gap-2"
                  >
                    {isLoggingIn ? (
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      <Lock className="w-4 h-4" />
                    )}
                    <span>Verify Credentials</span>
                  </button>

                  <div className="border-t border-slate-200/60 pt-4 text-center text-[10px] text-gray-500 font-bold max-w-xs mx-auto">
                    Admin credentials are brand-configured via environment values securely on our hosting server nodes.
                  </div>
                </form>
              </div>
            </div>
          ) : (
            
            /* ----------------- AUTHORIZED DATABASE CONTENT PANEL ----------------- */
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-md animate-fade-in space-y-6">
              
              {/* Header metrics panel */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-5">
                <div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                    <Users className="w-5.5 h-5.5 text-[#f37021]" />
                    <span>Registered Campers Database</span>
                  </h3>
                  <p className="text-xs text-gray-500 font-medium">
                    Manage active participant profiles, verify emergency contacts, review parental signatures, and examine high-resolution passport photographs of registered students directly below.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setRefreshTrigger(prev => prev + 1)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-lg shadow-sm transition flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Refresh Data</span>
                  </button>
                </div>
              </div>

              {/* Filters Panel */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Search query */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by name, father, mother or contact..."
                    className="w-full text-xs font-semibold text-gray-800 bg-white border border-gray-300 rounded-lg pl-9 pr-3 py-2.5 outline-none focus:border-orange-500"
                  />
                </div>

                {/* Gender filter */}
                <div>
                  <select
                    value={genderFilter}
                    onChange={(e) => setGenderFilter(e.target.value)}
                    className="w-full text-xs font-bold text-gray-800 bg-white border border-gray-300 rounded-lg px-3 py-2.5 outline-none focus:border-orange-500"
                  >
                    <option value="">All Genders</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Stats badge counter */}
                <div className="flex items-center justify-end font-bold text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5">
                  Showing {filteredSubmissions.length} of {submissions.length} total participants
                </div>
              </div>

              {/* Data Table Grid List */}
              {isLoadingSubmissions ? (
                <div className="flex flex-col items-center justify-center py-24 text-gray-400">
                  <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0f2240]">Connecting to Secure Database...</span>
                </div>
              ) : filteredSubmissions.length === 0 ? (
                <div className="border border-dashed border-slate-200 rounded-2xl py-20 text-center text-gray-400 bg-slate-50/50">
                  <FileSpreadsheet className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                  <p className="text-xs font-semibold">No active participant profiles match your criteria.</p>
                  <p className="text-[10px] text-gray-400 mt-1 max-w-sm mx-auto">
                    Any successfully registered campers submitted via the main page form will immediately render inside this view once synced.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredSubmissions.map((camper) => (
                    <div 
                      key={camper._id}
                      className="bg-white rounded-2xl border-2 border-slate-100 hover:border-slate-200 shadow-sm relative overflow-hidden transition duration-200 group flex flex-col justify-between"
                    >
                      {/* Top accent line */}
                      <div className="h-2 bg-[#0f2240]" />
                      
                      <div className="p-4 sm:p-5 flex-grow">
                        <div className="flex gap-4 items-start mb-4">
                          {camper.passportPhotoUrl ? (
                            <img 
                              src={camper.passportPhotoUrl} 
                              alt={camper.name} 
                              className="w-20 h-24 object-cover rounded-lg border border-gray-300 shadow-sm flex-shrink-0"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-20 h-24 rounded-lg border-2 border-dashed border-gray-200 bg-slate-50 text-slate-400 flex flex-col items-center justify-center flex-shrink-0 text-[10px] font-bold">
                              No image
                            </div>
                          )}

                          <div className="space-y-1">
                            <span className="text-[9px] font-mono font-black text-orange-600 tracking-wider">
                              ID: #{camper._id.slice(-6).toUpperCase()}
                            </span>
                            <h4 className="text-base font-black text-slate-900 leading-tight uppercase">
                              {camper.name}
                            </h4>
                            <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-extrabold text-slate-500">
                              <span className="bg-slate-100 px-1.5 py-0.5 rounded text-[10px]">
                                AGE: {camper.age}
                              </span>
                              <span className="bg-slate-100 px-1.5 py-0.5 rounded text-[10px]">
                                {camper.gender}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Mid statistics profile layout */}
                        <div className="space-y-2 text-xs text-slate-700 pt-3 border-t border-slate-100">
                          <div>
                            <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider block">Home Address:</span>
                            <span className="font-semibold">{camper.address}</span>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider block">Father Name:</span>
                              <span className="font-semibold">{camper.fatherName}</span>
                            </div>
                            <div>
                              <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider block">Mother Name:</span>
                              <span className="font-semibold">{camper.motherName}</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider block">Contact Number:</span>
                              <span className="font-extrabold text-[#0f2240]">{camper.contactNumber}</span>
                            </div>
                            <div>
                              <span className="text-gray-400 text-[10px] uppercase font-bold tracking-wider block">Emergency No:</span>
                              <span className="font-semibold">{camper.emergencyContactNumber || "Not Provided"}</span>
                            </div>
                          </div>

                          {camper.medicalCondition && (
                            <div className="mt-2 p-2 bg-rose-50 border border-rose-100 rounded-lg text-[11px] text-rose-700 font-semibold flex items-center gap-1.5">
                              <Activity className="w-4 h-4 text-rose-500 flex-shrink-0 animate-pulse" />
                              <span>{camper.medicalCondition}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Card Action Controls */}
                      <div className="bg-slate-50 p-3 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-400 font-bold mt-auto">
                        <span>
                          Registered: {new Date(camper.createdAt).toLocaleDateString()}
                        </span>
                        
                        <div className="flex items-center gap-2">
                          <div className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded text-[9px] font-mono">
                            ✍︎ {camper.parentSignature}
                          </div>

                          <button 
                            type="button"
                            onClick={() => handleDelete(camper._id, camper.name)}
                            className="p-1 px-2 bg-white hover:bg-rose-50 border border-rose-200 text-rose-500 rounded-lg transition"
                            title="Permanently Delete Camper Profile"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      )}
    </div>
  );
}
