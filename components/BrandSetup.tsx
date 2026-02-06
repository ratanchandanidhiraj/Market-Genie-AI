
import React, { useState, useRef } from 'react';
import { analyzeBusiness } from '../services/geminiService';
import { BrandInfo } from '../types';

interface BrandSetupProps {
  brand: BrandInfo | null;
  onComplete: (brand: BrandInfo) => void;
}

const BrandSetup: React.FC<BrandSetupProps> = ({ brand, onComplete }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showCamera, setShowCamera] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    setShowCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setShowCamera(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(videoRef.current, 0, 0);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setImagePreview(dataUrl);
      
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      setShowCamera(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description && !websiteUrl && !imagePreview) return;

    setLoading(true);
    setError(null);
    try {
      const result = await analyzeBusiness(description, websiteUrl, imagePreview || undefined);
      onComplete(result);
    } catch (error: any) {
      console.error("Analysis failed", error);
      setError(error.message || "Failed to analyze brand. Please check your network or API quota.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-8 border-b border-slate-100 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Brand Identity Setup</h2>
          <p className="text-slate-500 mt-1">Let MarketGenie understand your business DNA.</p>
        </div>
        {brand && (
          <div className="px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-bold">
            <i className="fas fa-check-circle mr-2"></i> Identity Active
          </div>
        )}
      </div>

      <div className="p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-start gap-3">
              <i className="fas fa-exclamation-triangle mt-0.5"></i>
              <div>
                <p className="font-bold">Error</p>
                <p>{error}</p>
                {error.includes('quota') && (
                  <button 
                    type="button"
                    onClick={() => window.aistudio.openSelectKey()}
                    className="mt-2 text-red-800 font-bold underline block"
                  >
                    Switch to your own API Key
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Business Website URL (for Logo/Identity Scraping)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <i className="fas fa-link"></i>
                  </div>
                  <input
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://www.yourbrand.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  About your brand
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell us about your mission, values, and products..."
                  className="w-full h-40 p-4 rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none shadow-inner"
                  style={{ color: '#1e293b', backgroundColor: '#ffffff' }}
                  required
                />
              </div>
            </div>

            <div className="space-y-6">
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Brand Photo / Logo Reference
              </label>
              
              {!showCamera ? (
                <div className="flex flex-col gap-4">
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="group border-2 border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition-all bg-white min-h-[220px]"
                  >
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="max-h-48 object-contain rounded-lg" />
                    ) : (
                      <>
                        <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mb-3 group-hover:bg-indigo-100 group-hover:text-indigo-500">
                          <i className="fas fa-cloud-arrow-up text-xl"></i>
                        </div>
                        <p className="text-sm text-slate-600 font-medium">Upload logo or storefront</p>
                        <p className="text-xs text-slate-400 mt-1">PNG, JPG up to 10MB</p>
                      </>
                    )}
                  </div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    className="hidden" 
                    accept="image/*"
                  />
                  <button 
                    type="button"
                    onClick={startCamera}
                    className="w-full py-3 bg-slate-100 text-slate-700 rounded-xl font-medium hover:bg-slate-200 transition-colors flex items-center justify-center gap-2"
                  >
                    <i className="fas fa-camera"></i> Use Camera
                  </button>
                </div>
              ) : (
                <div className="relative rounded-xl overflow-hidden bg-black h-[280px]">
                  <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                  <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4 px-4">
                    <button 
                      type="button"
                      onClick={capturePhoto}
                      className="px-6 py-2 bg-indigo-600 text-white rounded-full font-bold shadow-lg"
                    >
                      Capture
                    </button>
                    <button 
                      type="button"
                      onClick={() => setShowCamera(false)}
                      className="px-6 py-2 bg-white/20 backdrop-blur text-white rounded-full"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg shadow-xl shadow-indigo-100 transition-all flex items-center justify-center gap-3 ${loading ? 'opacity-80 cursor-wait' : 'hover:bg-indigo-700 hover:-translate-y-0.5'}`}
            >
              {loading ? (
                <>
                  <i className="fas fa-circle-notch animate-spin"></i>
                  Scraping & Analyzing...
                </>
              ) : (
                <>
                  <i className="fas fa-sparkles"></i>
                  Sync Brand Identity
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BrandSetup;
