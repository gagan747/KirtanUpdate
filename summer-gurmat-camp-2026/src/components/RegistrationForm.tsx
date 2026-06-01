import React, { useState, useEffect, useRef } from "react";
import { 
  MapPin, 
  Calendar, 
  Clock, 
  Users, 
  Camera, 
  Upload, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  PhoneCall, 
  FileCheck, 
  Printer, 
  Heart,
  Share2
} from "lucide-react";
import NishanSahibFlag from "./NishanSahibFlag";
import AkjLogo from "./AkjLogo";
import KhandaSymbol from "./KhandaSymbol";
import { RegistrationFormData, SubmissionResponse } from "../types";

export default function RegistrationForm() {
  // Form State
  const [formData, setFormData] = useState<RegistrationFormData>({
    name: "",
    age: "",
    gender: "",
    address: "",
    fatherName: "",
    motherName: "",
    contactNumber: "",
    parentSignature: "",
    emergencyContactNumber: "",
    medicalCondition: "",
    passportPhoto: null
  });

  // UI Flow States
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionSuccess, setSubmissionSuccess] = useState<SubmissionResponse | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle Text inputs and select modifications
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle Photo selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    setFileError(null);

    if (files && files[0]) {
      const file = files[0];
      const maxSizeBytes = 5 * 1024 * 1024; // 5 MB

      if (file.size > maxSizeBytes) {
        setFileError("Photo file size exceeds 5MB limit. Please select a smaller photo.");
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }

      setFormData((prev) => ({
        ...prev,
        passportPhoto: file
      }));

      // Generate preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Drag and drop events for file upload
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setFileError(null);
    const files = e.dataTransfer.files;

    if (files && files[0]) {
      const file = files[0];
      const maxSizeBytes = 5 * 1024 * 1024;

      if (!file.type.startsWith("image/")) {
        setFileError("Only image files are allowed.");
        return;
      }

      if (file.size > maxSizeBytes) {
        setFileError("Photo file size exceeds 5MB limit. Please select a smaller photo.");
        return;
      }

      setFormData((prev) => ({
        ...prev,
        passportPhoto: file
      }));

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setFormData((prev) => ({ ...prev, passportPhoto: null }));
    setImagePreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Trigger form submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);

    // Validate mandatory fields manually to ensure double-safety
    const { 
      name, age, gender, address, fatherName, motherName, contactNumber, parentSignature 
    } = formData;

    if (!name || !age || !gender || !address || !fatherName || !motherName || !contactNumber || !parentSignature) {
      setSubmitError("Please fill in all mandatory fields highlighted in red.");
      setIsSubmitting(false);
      return;
    }

    try {
      const payload = new FormData();
      payload.append("name", name);
      payload.append("age", age);
      payload.append("gender", gender);
      payload.append("address", address);
      payload.append("fatherName", fatherName);
      payload.append("motherName", motherName);
      payload.append("contactNumber", contactNumber);
      payload.append("parentSignature", parentSignature);
      payload.append("emergencyContactNumber", formData.emergencyContactNumber);
      payload.append("medicalCondition", formData.medicalCondition);

      if (formData.passportPhoto) {
        payload.append("passportPhoto", formData.passportPhoto);
      }

      const response = await fetch("/api/register", {
        method: "POST",
        body: payload,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to submit registration. Please try again.");
      }

      setSubmissionSuccess(result.data);
      // Reset form
      setFormData({
        name: "",
        age: "",
        gender: "",
        address: "",
        fatherName: "",
        motherName: "",
        contactNumber: "",
        parentSignature: "",
        emergencyContactNumber: "",
        medicalCondition: "",
        passportPhoto: null
      });
      setImagePreviewUrl(null);
    } catch (err: any) {
      console.error(err);
      setSubmitError(err.message || "An error occurred while transmitting registration details.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // print ID card card helper
  const handlePrint = () => {
    window.print();
  };

  // Render registration years
  const ageOptions = [];
  for (let i = 4; i <= 30; i++) {
    ageOptions.push(i);
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-2 sm:px-4 py-4 md:py-10">
      
      {/* ----------------- SUBMISSION SUCCESS STATE PANEL ----------------- */}
      {submissionSuccess ? (
        <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border-4 border-emerald-500 overflow-hidden animate-fade-in p-4 sm:p-10 text-center">
          <div className="flex flex-col items-center mb-6">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mb-4 scale-up">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">REGISTRATION SUCCESSFUL!</h2>
            <p className="text-gray-600 mt-2 max-w-lg">
              Waheguru Ji Ka Khalsa, Waheguru Ji Ki Fateh! Your registration has been received successfully for the camp of 2026.
            </p>
          </div>

          {/* Golden Gate Camp Pass Card Details  */}
          <div 
            id="printable-pass" 
            className="border-2 sm:border-4 border-dashed border-[#0f2240] rounded-2xl p-4 sm:p-6 bg-gradient-to-br from-amber-50/50 via-white to-orange-50/40 text-left max-w-xl mx-auto my-6 relative overflow-hidden shadow-md"
          >
            {/* Watermark Khanda */}
            <div className="absolute right-[-10px] bottom-[-20px] opacity-[0.06] text-[#0f2240] pointer-events-none">
              <KhandaSymbol className="w-64 h-64" />
            </div>

            {/* Header of Pass */}
            <div className="flex justify-between items-center border-b border-gray-200 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <AkjLogo className="w-8 h-8" color="#0f2240" />
                <div>
                  <h4 className="text-xs font-black text-[#0f2240] tracking-wide">AKJ DEHRADUN PRESENTS</h4>
                  <p className="text-[10px] font-bold text-orange-600">SUMMER GURMAT CAMP 2026</p>
                </div>
              </div>
              <div className="bg-[#f37021] text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full tracking-wide">
                CAMP PASS
              </div>
            </div>

            {/* Body contents of Pass */}
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
              {/* Photo */}
              <div className="flex flex-col items-center sm:w-28 flex-shrink-0">
                {submissionSuccess.passportPhotoUrl ? (
                  <img 
                    src={submissionSuccess.passportPhotoUrl} 
                    alt={submissionSuccess.name} 
                    className="w-24 h-28 object-cover rounded-md border-2 border-[#0f2240] shadow-sm bg-gray-100"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-24 h-28 object-cover rounded-md border-2 border-dashed border-[#0f2240] flex flex-col items-center justify-center bg-gray-50 text-gray-400 p-2 text-center">
                    <Users className="w-8 h-8 mb-1" />
                    <span className="text-[8px] font-semibold leading-tight">No Photo Attached</span>
                  </div>
                )}
                <div className="mt-2 text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest text-center">
                  ID: #{submissionSuccess._id.slice(-6).toUpperCase()}
                </div>
              </div>

              {/* Data text */}
              <div className="flex-grow space-y-1.5 text-xs text-gray-800">
                <div>
                  <span className="text-gray-500 font-medium block text-[9px] uppercase tracking-wide leading-none">Participant Name</span>
                  <strong className="text-base text-[#0f2240] font-black uppercase">{submissionSuccess.name}</strong>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-gray-500 block text-[9px] uppercase tracking-wide leading-none">Age</span>
                    <strong className="font-bold">{submissionSuccess.age} Years</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[9px] uppercase tracking-wide leading-none">Gender</span>
                    <strong className="font-bold">{submissionSuccess.gender}</strong>
                  </div>
                </div>

                <div>
                  <span className="text-gray-500 block text-[9px] uppercase tracking-wide leading-none">Father's Name</span>
                  <span className="font-semibold uppercase">{submissionSuccess.fatherName}</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-gray-500 block text-[9px] uppercase tracking-wide leading-none">Contact</span>
                    <span className="font-semibold text-mono">{submissionSuccess.contactNumber}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-[9px] uppercase tracking-wide leading-none">Parent's Signature (Signed)</span>
                    <span className="font-handwriting italic text-indigo-700 font-extrabold text-[#031e9a] block text-sm overflow-hidden text-ellipsis truncate max-w-[150px]">{submissionSuccess.parentSignature}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Address & Venue Details under the pass */}
            <div className="mt-4 pt-3 border-t border-gray-100 grid grid-cols-2 gap-2 text-[10px] text-gray-600">
              <div>
                <span className="font-bold text-gray-800 block">CAMP VENUE:</span>
                Gurdwara Nanaksar Thath, Dehradun
              </div>
              <div>
                <span className="font-bold text-gray-800 block">CAMP DATES:</span>
                13th June to 20th June 2026 (3:00 - 9:00 pm)
              </div>
            </div>

            <div className="mt-3 text-center py-1 bg-amber-100/50 rounded-lg">
              <span className="font-serif italic text-[11px] text-[#f37021] font-bold">
                Let's spend this summer in Sikhi, Seva & Simran.
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-8 print:hidden">
            <button 
              onClick={handlePrint}
              className="w-full sm:w-auto px-6 py-3 bg-[#0f2240] text-white hover:bg-opacity-90 font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 transition duration-200"
            >
              <Printer className="w-5 h-5" />
              Print / Save Camp Pass
            </button>
            <button 
              onClick={() => setSubmissionSuccess(null)}
              className="w-full sm:w-auto px-6 py-3 bg-slate-100 hover:bg-slate-200 text-gray-700 font-semibold rounded-xl flex items-center justify-center gap-2 transition duration-200"
            >
              Register Another Student
            </button>
          </div>
        </div>
      ) : (

        /* ----------------- REGISTRATION COMPONENT FORM ----------------- */
        <div className="bg-white rounded-2xl sm:rounded-3xl shadow-xl overflow-hidden border border-slate-200">
          
          {/* Header Masthead Block matches Image Banner 100% */}
          <div className="relative bg-gradient-to-b from-sky-50 to-white pt-6 pb-4 px-3 sm:px-4 overflow-hidden border-b border-slate-100">
            {/* Top Navy Present Marker */}
            <div className="absolute top-0 left-0 w-full bg-[#0f2240] py-1.5 flex justify-center items-center gap-2 shadow-sm">
              <KhandaSymbol className="w-5 h-5" color="white" />
              <span className="text-[10px] md:text-xs font-black tracking-[0.25em] text-white uppercase font-sans">
                AKJ DEHRADUN PRESENTS
              </span>
              <KhandaSymbol className="w-5 h-5" color="white" />
            </div>

            {/* Main Header Grid Row with logos and outline typography adaptive for mobile */}
            <div className="mt-6 max-w-3xl mx-auto px-1 select-none">
              
              {/* Desktop layout: Side-by-side three columns */}
              <div className="hidden sm:grid grid-cols-12 items-center gap-4">
                {/* Left Nishan Sahib Flag Column */}
                <div className="sm:col-span-2 flex justify-center items-center">
                  <NishanSahibFlag className="h-36 md:h-44 lg:h-48" />
                </div>

                {/* Centered Banner titles Column */}
                <div className="sm:col-span-8 text-center flex flex-col items-center justify-center min-w-0">
                  {/* Outlined text with styled stroke for "SUMMER GURMAT" */}
                  <h1 className="leading-none tracking-tight flex flex-col items-center w-full">
                    <span 
                      className="text-4xl md:text-[4.8rem] lg:text-[5.5rem] font-[1000] text-[#0f2240] tracking-wide leading-none select-none uppercase"
                      style={{
                        WebkitTextStroke: "1.25px #0f2240",
                        textShadow: "0 2px 4px rgba(15, 34, 64, 0.15)",
                        fontFamily: "'Outfit', 'Inter', sans-serif"
                      }}
                    >
                      SUMMER
                    </span>
                    <span 
                      className="text-4xl md:text-[4.8rem] lg:text-[5.5rem] font-[1000] text-[#0f2240] tracking-wide leading-none select-none uppercase -mt-1 md:-mt-2"
                      style={{
                        WebkitTextStroke: "1.25px #0f2240",
                        textShadow: "0 2px 4px rgba(15, 34, 64, 0.15)",
                        fontFamily: "'Outfit', 'Inter', sans-serif"
                      }}
                    >
                      GURMAT
                    </span>
                  </h1>

                  {/* Subtitle Orange "CAMP 2026" */}
                  <h2 className="text-3xl md:text-[4rem] lg:text-[4.5rem] font-[1000] text-[#f37021] uppercase tracking-wider leading-none mt-1 select-none">
                    CAMP 2026
                  </h2>
                </div>

                {/* Right AKJ Blue Circular Emblem Column */}
                <div className="sm:col-span-2 flex justify-center items-center">
                  <AkjLogo className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 lg:w-36 lg:h-36" color="#031e9a" />
                </div>
              </div>

              {/* Mobile layout: Emblems side-by-side above, with full-width centered title block below */}
              <div className="flex flex-col items-center sm:hidden gap-3">
                <div className="flex items-center justify-around w-full max-w-xs px-1">
                  <NishanSahibFlag className="h-20" />
                  <AkjLogo className="w-16 h-16" color="#031e9a" />
                </div>
                
                <div className="text-center w-full px-2">
                  <h1 className="leading-none tracking-tight flex flex-col items-center w-full">
                    <span 
                      className="text-3xl min-[370px]:text-4xl font-[1000] text-[#0f2240] tracking-widest leading-none select-none uppercase"
                      style={{
                        WebkitTextStroke: "1px #0f2240",
                        textShadow: "0 2px 4px rgba(15, 34, 64, 0.10)",
                        fontFamily: "'Outfit', 'Inter', sans-serif"
                      }}
                    >
                      SUMMER
                    </span>
                    <span 
                      className="text-3xl min-[370px]:text-4xl font-[1000] text-[#0f2240] tracking-widest leading-none select-none uppercase -mt-0.5"
                      style={{
                        WebkitTextStroke: "1px #0f2240",
                        textShadow: "0 2px 4px rgba(15, 34, 64, 0.10)",
                        fontFamily: "'Outfit', 'Inter', sans-serif"
                      }}
                    >
                      GURMAT
                    </span>
                  </h1>
                  <h2 className="text-2xl font-[1000] text-[#f37021] uppercase tracking-wider leading-none mt-1 select-none">
                    CAMP 2026
                  </h2>
                </div>
              </div>

            </div>

            {/* REGISTRATION FORM diagonally cut navy strip banner */}
            <div className="relative mt-4 flex justify-center">
              <div className="bg-[#0f2240] text-yellow-400 font-extrabold px-8 md:px-16 py-1.5 rounded-full shadow-md text-base sm:text-lg md:text-xl tracking-widest flex items-center gap-3 border border-yellow-500/20">
                <span className="text-[10px] text-yellow-400">◆</span>
                <span className="font-extrabold uppercase text-white font-sans">REGISTRATION FORM</span>
                <span className="text-[10px] text-yellow-400">◆</span>
              </div>
            </div>

            {/* Theme Taglines */}
            <div className="text-center mt-3">
              <p className="text-base sm:text-lg text-[#0f2240] font-bold font-serif italic tracking-wide">
                Learn ✦ Grow ✦ Serve ✦ Inspire
              </p>
              <p className="text-xs sm:text-sm font-semibold tracking-wider text-[#f37021] uppercase mt-0.5">
                ✦ A Journey of Faith, Knowledge & Values ✦
              </p>
            </div>
          </div>

          {/* Form Block Area with Double border styling exactly like printed card */}
          <form onSubmit={handleSubmit} className="p-3 sm:p-8 bg-slate-50/50">
            {submitError && (
              <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-xl flex items-start gap-2 shadow-sm text-sm">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Error:</span> {submitError}
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-slate-200 hover:border-slate-300 p-3 sm:p-6 transition duration-200 relative">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 sm:gap-6">
                
                {/* LEFT Side Form Grid Items */}
                <div className="md:col-span-3 space-y-4 sm:space-y-5">
                  
                  {/* Name field, Age Dropdown, Gender Dropdown responsive structure */}
                  <div className="grid grid-cols-1 lg:grid-cols-6 gap-4">
                    {/* Participant Name */}
                    <div className="lg:col-span-4">
                      <label htmlFor="name" className="block text-sm font-bold text-gray-800 mb-1 flex items-center justify-between">
                        <span>Name: <span className="text-red-500">*</span></span>
                      </label>
                      <input
                        type="text"
                        name="name"
                        id="name"
                        required
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Enter student's full name"
                        className="w-full text-sm font-semibold text-gray-800 bg-white border-2 border-gray-900 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors uppercase"
                      />
                    </div>

                    {/* Age and Gender side-by-side grouped on Mobile and tablet, integrated on desktop */}
                    <div className="lg:col-span-2 grid grid-cols-2 gap-4">
                      {/* Age Selection Dropdown */}
                      <div>
                        <label htmlFor="age" className="block text-sm font-bold text-gray-800 mb-1">
                          Age: <span className="text-red-500">*</span>
                        </label>
                        <select
                          name="age"
                          id="age"
                          required
                          value={formData.age}
                          onChange={handleInputChange}
                          className="w-full text-sm font-bold text-gray-800 bg-white border-2 border-gray-900 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors"
                        >
                          <option value="">Select</option>
                          {ageOptions.map((ageVal) => (
                            <option key={ageVal} value={ageVal}>
                              {ageVal}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Gender Selection Dropdown */}
                      <div>
                        <label htmlFor="gender" className="block text-sm font-bold text-gray-800 mb-1">
                          Gender: <span className="text-red-500">*</span>
                        </label>
                        <select
                          name="gender"
                          id="gender"
                          required
                          value={formData.gender}
                          onChange={handleInputChange}
                          className="w-full text-sm font-bold text-gray-800 bg-white border-2 border-gray-900 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors"
                        >
                          <option value="">Select</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Complete Address Field */}
                  <div>
                    <label htmlFor="address" className="block text-sm font-bold text-gray-800 mb-1">
                      Address: <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="address"
                      id="address"
                      required
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="Street, City, Postal Code, State"
                      className="w-full text-sm font-semibold text-gray-800 bg-white border-2 border-gray-900 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors"
                    />
                  </div>

                  {/* Parents Name row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="fatherName" className="block text-sm font-bold text-gray-800 mb-1">
                        Father's Name: <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="fatherName"
                        id="fatherName"
                        required
                        value={formData.fatherName}
                        onChange={handleInputChange}
                        placeholder="Father's full name"
                        className="w-full text-sm font-semibold text-gray-800 bg-white border-2 border-gray-900 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors"
                      />
                    </div>
                    <div>
                      <label htmlFor="motherName" className="block text-sm font-bold text-gray-800 mb-1">
                        Mother's Name: <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="motherName"
                        id="motherName"
                        required
                        value={formData.motherName}
                        onChange={handleInputChange}
                        placeholder="Mother's full name"
                        className="w-full text-sm font-semibold text-gray-800 bg-white border-2 border-gray-900 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Contact details & textual signature */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contactNumber" className="block text-sm font-bold text-gray-800 mb-1">
                        Contact Number: <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        name="contactNumber"
                        id="contactNumber"
                        required
                        pattern="[0-9+ ]{10,15}"
                        value={formData.contactNumber}
                        onChange={handleInputChange}
                        placeholder="Primary mobile phone"
                        className="w-full text-sm font-bold text-gray-800 bg-white border-2 border-gray-900 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors text-mono"
                      />
                    </div>
                    <div>
                      <label htmlFor="parentSignature" className="block text-sm font-bold text-gray-800 mb-1">
                        Parent's Signature (Type Full Name): <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          name="parentSignature"
                          id="parentSignature"
                          required
                          value={formData.parentSignature}
                          onChange={handleInputChange}
                          placeholder="Parent / Guardian's authorizing signature"
                          className="w-full text-sm text-gray-800 bg-white border-2 border-gray-900 rounded-lg pl-3 pr-24 py-2.5 outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors"
                        />
                        <div className="absolute right-2 top-1/2 -translate-y-1/2 bg-slate-100 border border-gray-300 rounded px-2 py-0.5 text-[9px] font-mono tracking-widest text-slate-500 select-none uppercase">
                          AUTHORIZED
                        </div>
                      </div>
                      {/* Styled signature live preview indicator */}
                      {formData.parentSignature && (
                        <div className="mt-1.5 flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-md">
                          <span className="text-[10px] text-indigo-500 font-bold uppercase tracking-wide">Signature Style Representation:</span>
                          <span className="font-handwriting italic text-sm text-indigo-700 font-extrabold ml-1 select-none">
                            {formData.parentSignature}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Optional Emergency Contact */}
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label htmlFor="emergencyContactNumber" className="block text-sm font-bold text-gray-800 mb-1">
                        Emergency Contact Number: <span className="text-xs text-gray-400 font-normal">(Optional)</span>
                      </label>
                      <input
                        type="tel"
                        name="emergencyContactNumber"
                        id="emergencyContactNumber"
                        value={formData.emergencyContactNumber}
                        onChange={handleInputChange}
                        placeholder="Alternative emergency number"
                        className="w-full text-sm font-semibold text-gray-800 bg-white border-2 border-gray-900 rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors"
                      />
                    </div>
                  </div>

                </div>

                {/* RIGHT Side: Passport Photo Box matches paper boundary */}
                <div className="md:col-span-1 flex flex-col items-center justify-start py-2">
                  <span className="text-sm font-bold text-gray-800 mb-2 text-center block">
                    Passport Photo: <span className="text-xs text-gray-400 font-normal">(Optional)</span>
                  </span>

                  <div 
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    className="w-40 h-48 border-2 border-dashed border-gray-900 rounded-xl bg-slate-50/50 hover:bg-slate-50 flex flex-col items-center justify-center p-3 text-center transition cursor-pointer group relative overflow-hidden"
                    onClick={() => !imagePreviewUrl && fileInputRef.current?.click()}
                  >
                    {imagePreviewUrl ? (
                      <div className="absolute inset-0 w-full h-full bg-white flex flex-col">
                        <img 
                          src={imagePreviewUrl} 
                          alt="Passport Size Upload Preview" 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removePhoto();
                          }}
                          className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 shadow-md hover:bg-red-700 transition"
                          title="Remove Photo"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="w-12 h-12 rounded-full bg-slate-100 group-hover:bg-orange-50 flex items-center justify-center text-slate-500 group-hover:text-orange-500 transition mb-2">
                          <Camera className="w-6 h-6" />
                        </div>
                        <span className="text-[11px] font-extrabold text-slate-700 leading-tight">
                          Passport Size Photo
                        </span>
                        <span className="text-[9px] text-slate-400 mt-1.5 block">
                          Drag & Drop or <span className="text-[#f37021] font-bold">Browse</span>
                        </span>
                        <span className="text-[8px] text-gray-400 font-medium mt-1 leading-none">
                          Max size: 5MB
                        </span>
                      </>
                    )}
                  </div>

                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                  />

                  {fileError && (
                    <p className="text-[10px] text-rose-500 font-medium text-center mt-2 max-w-[170px] leading-tight">
                      {fileError}
                    </p>
                  )}
                </div>

              </div>

              {/* Note about allergy/medical conditions: Includes functional Allergy box inside the note section */}
              <div className="border-t border-slate-200 mt-6 pt-4">
                <div className="bg-orange-50/70 border border-orange-100 rounded-xl p-3 flex flex-col gap-2.5">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-[#f37021] text-white flex items-center justify-center text-xs font-black">
                      +
                    </div>
                    <p className="text-xs font-extrabold text-[#f37021] leading-tight select-none">
                      Note: In case of any medical condition or allergy, please inform the organizers.
                    </p>
                  </div>
                  
                  {/* Medical condition textbox */}
                  <div>
                    <input
                      type="text"
                      name="medicalCondition"
                      id="medicalCondition"
                      value={formData.medicalCondition}
                      onChange={handleInputChange}
                      placeholder="Briefly describe allergies, special requirements, or medicines (Optional)"
                      className="w-full text-xs font-semibold text-gray-800 bg-white border border-gray-900 rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-orange-500/20 focus:border-orange-500"
                    />
                  </div>
                </div>
              </div>

            </div>

            {/* Orange centered submit button */}
            <div className="flex justify-center mt-8">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-80 py-4 bg-[#f37021] text-white text-base font-black uppercase tracking-wider rounded-xl shadow-lg hover:bg-[#e05b00] active:scale-[0.98] transition-all flex items-center justify-center gap-2 border-b-4 border-[#bc4f1a] disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing Registration...
                  </>
                ) : (
                  <>
                    <FileCheck className="w-5 h-5" />
                    SUBMIT CAMP REGISTRATION
                  </>
                )}
              </button>
            </div>
          </form>

          {/* ----------------- INFOGRAPHIC BADGES BAR 100% MATCHED ----------------- */}
          <div className="border-t border-slate-100 bg-white grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 lg:divide-x divide-slate-100 p-4 sm:p-6 gap-2 md:gap-4 select-none">
            
            {/* VENUE BADGE */}
            <div className="flex items-start gap-3.5 px-2 py-4 md:py-2 first:pt-0">
              <div className="w-12 h-12 rounded-full border-2 border-[#0f2240] flex items-center justify-center bg-indigo-50 text-[#0f2240] flex-shrink-0">
                <MapPin className="w-6 h-6 animate-pulse" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-black text-[#0f2240] uppercase tracking-wider">VENUE:</h4>
                <p className="text-xs font-semibold text-gray-700 leading-normal">
                  Gurdwara Nanaksar Thath, 5 Chander Road, Dalanwala, Dehradun.
                </p>
              </div>
            </div>

            {/* DATES BADGE */}
            <div className="flex items-start gap-3.5 px-2 py-4 md:py-2">
              <div className="w-12 h-12 rounded-full border-2 border-[#f37021] flex items-center justify-center bg-orange-50 text-[#f37021] flex-shrink-0">
                <Calendar className="w-6 h-6" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-black text-[#f37021] uppercase tracking-wider">DATES:</h4>
                <p className="text-xs font-semibold text-gray-700 leading-normal">
                  From <b className="font-extrabold text-[#0f2240]">13th June</b> to <b className="font-extrabold text-[#0f2240]">20th June 2026</b>
                </p>
              </div>
            </div>

            {/* TIMINGS BADGE */}
            <div className="flex items-start gap-3.5 px-2 py-4 md:py-2">
              <div className="w-12 h-12 rounded-full border-2 border-[#0f2240] flex items-center justify-center bg-indigo-50 text-[#0f2240] flex-shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-black text-[#0f2240] uppercase tracking-wider">TIMINGS:</h4>
                <p className="text-xs font-semibold text-gray-700 leading-normal">
                  <b className="font-extrabold">3:00 pm</b> to <b className="font-extrabold">9:00 pm</b>
                </p>
              </div>
            </div>

            {/* AGE LIMIT BADGE */}
            <div className="flex items-start gap-3.5 px-2 py-4 md:py-2 last:pb-0">
              <div className="w-12 h-12 rounded-full border-2 border-[#f37021] flex items-center justify-center bg-orange-50 text-[#f37021] flex-shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-black text-[#f37021] uppercase tracking-wider">AGE LIMIT:</h4>
                <p className="text-xs font-extrabold text-orange-600 block leading-none">
                  4 to 30 Years
                </p>
                <p className="text-[10px] font-medium text-gray-500 leading-normal">
                  All age conditions strictly verified.
                </p>
              </div>
            </div>

          </div>

          {/* ✦ ✦ ✦ INSTRUCTIONS PANEL matches bottom layout ✦ ✦ ✦ */}
          <div className="bg-[#0f2240] text-white p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center border-t border-yellow-500/10">
            {/* L: Instructions list */}
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-yellow-400 flex items-center justify-center text-gray-900 flex-shrink-0">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-black text-yellow-400 uppercase tracking-widest">
                  CAMP RULES & DIRECTIVES
                </h4>
                <ul className="text-xs font-semibold text-slate-200 list-disc list-inside space-y-1">
                  <li>Age limit: Verified of range 4 to 30 Years</li>
                  <li>Submit finished form by <span className="text-yellow-400 font-bold">10th June 2026</span></li>
                  <li>A journey of pure Gurmat Knowledge, Seva, and values.</li>
                </ul>
              </div>
            </div>

            {/* R: Callout script matches screenshot cursive slogan */}
            <div className="flex items-center justify-center md:justify-end gap-3.5 px-4">
              <div className="text-right">
                <span className="font-serif italic text-lg sm:text-xl text-[#ffbc6c] font-black leading-tight block">
                  Let's spend this summer
                </span>
                <span className="font-serif italic text-lg sm:text-xl text-yellow-400 font-black leading-tight block">
                  in Sikhi, Seva & Simran.
                </span>
              </div>
              <div className="w-12 h-12 rounded-full bg-yellow-400 flex items-center justify-center text-gray-950 flex-shrink-0 animate-scale-loop">
                <KhandaSymbol className="w-7 h-7" color="#0f2240" />
              </div>
            </div>
          </div>

          {/* CONTACT INFO WITH TELEPHONE BUTTONS */}
          <div className="bg-[#fcf8f2] border-t border-slate-100 p-4 text-center">
            <span className="inline-block bg-[#f37021] text-white text-xs font-black uppercase px-6 py-1.5 rounded-full mb-3 shadow-sm select-none tracking-widest">
              CONTACT ORGANIZERS
            </span>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 sm:gap-10 text-slate-800 font-black text-lg">
              <a 
                href="tel:7017773924" 
                className="flex items-center gap-2 hover:text-[#f37021] bg-white border border-slate-200 px-5 py-2 rounded-xl shadow-sm transition group"
              >
                <PhoneCall className="w-5 h-5 text-[#f37021] group-hover:scale-110 transition" />
                <span>701777-3924</span>
              </a>
              <a 
                href="tel:7060050630" 
                className="flex items-center gap-2 hover:text-[#f37021] bg-white border border-slate-200 px-5 py-2 rounded-xl shadow-sm transition group"
              >
                <PhoneCall className="w-5 h-5 text-[#f37021] group-hover:scale-110 transition" />
                <span>706005-0630</span>
              </a>
            </div>
          </div>

          {/* Bottom Dark Blue Ring with continuous motto */}
          <div className="bg-[#0b1b36] py-3.5 text-center px-4">
            <p className="text-white text-xs font-black tracking-widest uppercase flex items-center justify-center gap-1.5 md:gap-3 flex-wrap">
              <span>✦</span>
              <span>JOIN US FOR AN ENRICHING GURMAT EXPERIENCE THIS SUMMER!</span>
              <span>✦</span>
            </p>
          </div>

        </div>
      )}

    </div>
  );
}
