import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, MapPin, Mic, Image as ImageIcon, Sparkles, CheckCircle2, AlertCircle, Loader2, Navigation, Search } from 'lucide-react';
import { analyzeImage } from '../services/api';
import AiBadge from '../components/AiBadge';

export default function CitizenReportPage() {
  const navigate = useNavigate();

  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [description, setDescription] = useState('');
  const [locationName, setLocationName] = useState('742 Market Street, Metro City');
  const [landmark, setLandmark] = useState('');
  const [lat, setLat] = useState(37.7749);
  const [lng, setLng] = useState(-122.4194);
  const [gpsStatus, setGpsStatus] = useState('detecting'); // detecting, granted, denied, geocoded
  const [isLocating, setIsLocating] = useState(false);
  const [isSearchingLocation, setIsSearchingLocation] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // 1. Fetch real-time GPS location via browser Geolocation API
  const detectGpsLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus('denied');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        setLat(latitude);
        setLng(longitude);
        setGpsStatus('granted');
        setIsLocating(false);

        // Perform reverse-geocoding to get human-readable street address
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const geoData = await res.json();
          if (geoData && geoData.display_name) {
            setLocationName(geoData.display_name);
          } else {
            setLocationName(`GPS Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`);
          }
        } catch (e) {
          setLocationName(`GPS Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`);
        }
      },
      (error) => {
        console.warn('GPS Permission denied or unavailable:', error.message);
        setGpsStatus('denied');
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Run GPS auto-detection on initial page mount
  useEffect(() => {
    detectGpsLocation();
  }, []);

  // 2. Forward Geocoding: Look up coordinates for entered place name/landmark
  const handleSearchLocation = async () => {
    const query = [locationName, landmark].filter(Boolean).join(', ');
    if (!query || query.length < 3) return;

    setIsSearchingLocation(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
      const results = await res.json();
      if (results && results.length > 0) {
        setLat(parseFloat(results[0].lat));
        setLng(parseFloat(results[0].lon));
        setGpsStatus('geocoded');
        if (results[0].display_name) {
          setLocationName(results[0].display_name);
        }
      }
    } catch (e) {
      console.warn("Geocoding failed:", e);
    } finally {
      setIsSearchingLocation(false);
    }
  };

  // 3. Handle image file selection & preview
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // 4. Submit for Gemini / Fallback AI Analysis
  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMsg('Please upload a street image to proceed.');
      return;
    }

    setErrorMsg('');
    setIsAnalyzing(true);

    const combinedLocation = [locationName, landmark ? `(Landmark: ${landmark})` : ''].filter(Boolean).join(' ');

    try {
      const formData = new FormData();
      formData.append('image', selectedFile);
      formData.append('description', description);
      formData.append('latitude', lat);
      formData.append('longitude', lng);

      const result = await analyzeImage(formData);

      // Save payload in session storage for AnalysisResultPage
      sessionStorage.setItem('civix_analysis_result', JSON.stringify({
        ...result,
        location_name: combinedLocation,
        text_description: description,
        latitude: lat,
        longitude: lng,
        image_preview_url: imagePreview
      }));

      setIsAnalyzing(false);
      navigate('/analysis-result');

    } catch (err) {
      console.error(err);
      setIsAnalyzing(false);
      setErrorMsg(err.response?.data?.detail || 'Analysis failed. Please check backend status.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2">
          <AiBadge provider="Smart AI Vision Engine" />
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Report a Civic Issue</h1>
        <p className="text-sm text-slate-400">
          Snap or upload a photo. Smart AI Vision will automatically detect multiple problems, assess severity, and alert municipal teams.
        </p>
      </div>

      <form onSubmit={handleAnalyze} className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6 shadow-2xl border border-slate-800">
        {/* Step 1: Upload Image */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
            1. Upload Street Photo <span className="text-rose-400">*</span>
          </label>

          <div className="relative group border-2 border-dashed border-slate-700 hover:border-sky-500/60 rounded-2xl p-6 text-center transition-all bg-slate-900/50">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            {imagePreview ? (
              <div className="space-y-3">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="max-h-64 mx-auto rounded-xl shadow-lg border border-slate-700 object-cover"
                />
                <p className="text-xs text-sky-400 font-semibold">Click or drag to change image</p>
              </div>
            ) : (
              <div className="space-y-3 py-4">
                <div className="w-12 h-12 rounded-full bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 mx-auto group-hover:scale-110 transition-transform">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-200">Drag & drop or click to upload</p>
                  <p className="text-xs text-slate-400 mt-1">Supports JPEG, PNG, WEBP (Single photo with multiple issues)</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Step 2: Location & GPS Access */}
        <div className="space-y-4 p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
              2. Location Details & Real-Time GPS
            </label>

            {/* Real-time GPS Trigger Button */}
            <button
              type="button"
              onClick={detectGpsLocation}
              disabled={isLocating}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-500/40 text-sky-300 text-xs font-semibold transition-all disabled:opacity-50"
            >
              <Navigation className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
              <span>{isLocating ? 'Fetching GPS...' : 'Detect Real-Time GPS'}</span>
            </button>
          </div>

          <div className="space-y-3">
            {/* Street / Area / Place Name Input */}
            <div className="relative">
              <MapPin className="w-4 h-4 text-sky-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="Enter street name, area, or city (e.g. 742 Market St, Central Ward)"
                className="w-full pl-10 pr-24 py-3 rounded-xl bg-slate-900 border border-slate-700 text-xs font-medium text-slate-200 focus:outline-none focus:border-sky-500"
              />
              <button
                type="button"
                onClick={handleSearchLocation}
                disabled={isSearchingLocation}
                className="absolute right-2 top-2 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] font-semibold text-slate-300 flex items-center gap-1"
              >
                <Search className="w-3 h-3" />
                <span>{isSearchingLocation ? 'Locating...' : 'Geocode'}</span>
              </button>
            </div>

            {/* Landmark / Specific Spot Input */}
            <div className="relative">
              <input
                type="text"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="Nearby Landmark / Specific Spot (e.g. Opposite City Hospital Gate 2, near bus stop)"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 text-xs font-medium text-slate-300 focus:outline-none focus:border-sky-500"
              />
            </div>

            {/* GPS Coordinates Badge */}
            <div className="flex flex-wrap items-center justify-between text-xs gap-2 pt-1">
              <div className="flex items-center gap-2">
                <span className="text-slate-400 font-mono text-[11px]">
                  Coordinates: <strong className="text-sky-300">{lat.toFixed(4)}° N, {lng.toFixed(4)}° E</strong>
                </span>
              </div>

              {gpsStatus === 'granted' && (
                <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-semibold bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                  <CheckCircle2 className="w-3 h-3" /> Real-Time GPS Active
                </span>
              )}
              {gpsStatus === 'geocoded' && (
                <span className="text-[11px] text-sky-400 flex items-center gap-1 font-semibold bg-sky-950/60 px-2.5 py-1 rounded-lg border border-sky-500/30">
                  <CheckCircle2 className="w-3 h-3" /> Geocoded from Place Name
                </span>
              )}
              {gpsStatus === 'denied' && (
                <span className="text-[11px] text-amber-300 flex items-center gap-1 font-medium bg-amber-950/60 px-2.5 py-1 rounded-lg border border-amber-500/30">
                  Manual Entry Active
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Step 3: Text Description */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
            3. Text Description (Optional Context)
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what happened (e.g. Exposed dangling electrical wire near bus stop and deep pothole...)"
            className="w-full px-4 py-3 rounded-xl bg-slate-900/80 border border-slate-700 text-xs font-medium text-slate-200 focus:outline-none focus:border-sky-500 resize-none"
          />
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isAnalyzing}
          className="w-full py-4 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-sky-500 via-indigo-600 to-purple-600 hover:from-sky-400 hover:to-purple-500 shadow-xl shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Analyzing Image with AI Vision...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span>Run Multimodal AI Analysis</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}

