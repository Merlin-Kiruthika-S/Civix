import React, { useEffect, useRef, useState } from 'react';
import * as THREE from '../vendor/three.module.js';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { VRButton } from '../vendor/VRButton.js';
import { 
  Eye, 
  Sun, 
  Moon, 
  Layers, 
  Maximize2, 
  Navigation, 
  ShieldAlert, 
  MapPin, 
  X, 
  Sparkles,
  Compass,
  Cpu
} from 'lucide-react';

export default function VrDigitalTwin({ tickets = [], height = "650px", onSelectTicket }) {
  const mountRef = useRef(null);
  const selectedTicketRef = useRef(null);

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [isNight, setIsNight] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [showWireframe, setShowWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [viewMode, setViewMode] = useState('orbit'); // 'orbit', 'birdsEye', 'drone', 'ground'
  const [filterPriority, setFilterPriority] = useState('ALL');
  const [isVrSupported, setIsVrSupported] = useState(false);
  const [vrStatus, setVrStatus] = useState('Checking WebXR support...');

  // State refs for animation loop
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const controlsRef = useRef(null);
  const markersGroupRef = useRef(new THREE.Group());
  const heatmapGroupRef = useRef(new THREE.Group());
  const buildingsGroupRef = useRef(new THREE.Group());
  const lightsGroupRef = useRef(new THREE.Group());
  const gridHelperRef = useRef(null);
  const ambientLightRef = useRef(null);
  const dirLightRef = useRef(null);

  // Keep state refs in sync for raycasting and loop
  useEffect(() => {
    selectedTicketRef.current = selectedTicket;
  }, [selectedTicket]);

  // Check WebXR hardware support
  useEffect(() => {
    if ('xr' in navigator) {
      navigator.xr.isSessionSupported('immersive-vr').then((supported) => {
        setIsVrSupported(supported);
        setVrStatus(supported ? 'WebXR VR Headset Ready' : 'VR Simulation Mode (No VR Headset Connected)');
      }).catch(() => {
        setIsVrSupported(false);
        setVrStatus('VR Spatial Mode Active');
      });
    } else {
      setIsVrSupported(false);
      setVrStatus('VR Spatial Simulation (Browser 3D View)');
    }
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const heightPx = container.clientHeight || 600;

    // 1. Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(isNight ? 0x050b14 : 0x87ceeb);
    scene.fog = new THREE.FogExp2(isNight ? 0x050b14 : 0xcce0ff, 0.008);

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(55, width / heightPx, 0.1, 1000);
    cameraRef.current = camera;
    camera.position.set(45, 35, 55);

    // 3. Renderer setup with WebXR enabled
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    rendererRef.current = renderer;
    renderer.setSize(width, heightPx);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.xr.enabled = true;

    // Append WebGL Canvas
    container.replaceChildren();
    container.appendChild(renderer.domElement);

    // Append standard VR Button element into container floating UI
    const vrBtnElement = VRButton.createButton(renderer);
    vrBtnElement.style.position = 'absolute';
    vrBtnElement.style.bottom = '16px';
    vrBtnElement.style.right = '16px';
    vrBtnElement.style.zIndex = '30';
    vrBtnElement.style.background = 'linear-gradient(135deg, #6366f1, #0284c7)';
    vrBtnElement.style.color = '#fff';
    vrBtnElement.style.border = '1px solid rgba(255,255,255,0.3)';
    vrBtnElement.style.borderRadius = '12px';
    vrBtnElement.style.padding = '8px 16px';
    vrBtnElement.style.fontSize = '12px';
    vrBtnElement.style.fontWeight = 'bold';
    vrBtnElement.style.cursor = 'pointer';
    vrBtnElement.style.boxShadow = '0 10px 25px -5px rgba(99, 102, 241, 0.5)';
    container.appendChild(vrBtnElement);

    // 4. Controls setup
    const controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;
    controls.enableDamping = true;
    controls.autoRotate = false; // Automatic rotation disabled by default
    controls.autoRotateSpeed = 1.0;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.02; // Don't go below ground
    controls.minDistance = 5;
    controls.maxDistance = 180;
    controls.target.set(0, 0, 0);

    // 5. Lighting
    const ambientLight = new THREE.AmbientLight(isNight ? 0x1e293b : 0xffffff, isNight ? 0.6 : 1.2);
    ambientLightRef.current = ambientLight;
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(isNight ? 0x38bdf8 : 0xfffaed, isNight ? 0.8 : 1.5);
    dirLight.position.set(40, 60, 20);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 200;
    const d = 60;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLightRef.current = dirLight;
    scene.add(dirLight);

    // Add glowing accent lights for city night mode
    const lightsGroup = new THREE.Group();
    lightsGroupRef.current = lightsGroup;
    const accentColors = [0x0284c7, 0x6366f1, 0xf43f5e, 0x10b981];
    accentColors.forEach((col, idx) => {
      const pLight = new THREE.PointLight(col, 2, 40);
      const angle = (idx / accentColors.length) * Math.PI * 2;
      pLight.position.set(Math.cos(angle) * 25, 4, Math.sin(angle) * 25);
      lightsGroup.add(pLight);
    });
    scene.add(lightsGroup);

    // 6. Ground & City Grid layout
    const groundGeo = new THREE.PlaneGeometry(160, 160);
    const groundMat = new THREE.MeshStandardMaterial({
      color: isNight ? 0x090d16 : 0x1e293b,
      roughness: 0.8,
      metalness: 0.2
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Digital Grid overlay
    const gridHelper = new THREE.GridHelper(160, 40, isNight ? 0x38bdf8 : 0x64748b, isNight ? 0x1e293b : 0x94a3b8);
    gridHelper.position.y = 0.05;
    gridHelperRef.current = gridHelper;
    scene.add(gridHelper);

    // 7. Procedural 3D City Buildings & Blocks
    scene.add(buildingsGroupRef.current);
    scene.add(markersGroupRef.current);
    scene.add(heatmapGroupRef.current);

    generateCityLayout(scene, buildingsGroupRef.current, isNight, showWireframe);

    // 8. Dynamic Raycasting for 3D Marker & Heatmap Zone Clicks
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const getIntersectedTicket = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);

      const targets = [];
      if (markersGroupRef.current) targets.push(...markersGroupRef.current.children);
      if (heatmapGroupRef.current) targets.push(...heatmapGroupRef.current.children);

      const intersects = raycaster.intersectObjects(targets, true);

      if (intersects.length > 0) {
        let obj = intersects[0].object;
        while (obj && !obj.userData.ticket && obj.parent) {
          obj = obj.parent;
        }
        if (obj && obj.userData.ticket) {
          return obj.userData.ticket;
        }
      }
      return null;
    };

    const handlePointerDown = (event) => {
      const ticket = getIntersectedTicket(event);
      if (ticket) {
        setSelectedTicket(ticket);
        if (onSelectTicket) onSelectTicket(ticket);
      }
    };

    const handlePointerMove = (event) => {
      const ticket = getIntersectedTicket(event);
      if (renderer.domElement) {
        renderer.domElement.style.cursor = ticket ? 'pointer' : 'grab';
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);

    // 9. Resize listener
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // 10. WebXR / Three.js Render Loop
    let clock = new THREE.Clock();
    renderer.setAnimationLoop(() => {
      const elapsedTime = clock.getElapsedTime();

      // Damping orbit controls if not in WebXR session
      if (!renderer.xr.isPresenting) {
        controls.update();
      }

      // Animate floating 3D ticket markers
      markersGroupRef.current.children.forEach((markerObj, i) => {
        markerObj.position.y = markerObj.userData.baseY + Math.sin(elapsedTime * 2.5 + i) * 0.4;
        markerObj.rotation.y += 0.015;
      });

      // Pulse risk heatmaps
      heatmapGroupRef.current.children.forEach((hMesh, i) => {
        const s = 1 + Math.sin(elapsedTime * 1.8 + i) * 0.08;
        hMesh.scale.set(s, s, s);
      });

      renderer.render(scene, camera);
    });

    // Cleanup function
    return () => {
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement) {
        renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
        renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      }
      renderer.setAnimationLoop(null);
      renderer.dispose();
    };
  }, []);

  // Update Night / Day lighting & materials dynamically
  useEffect(() => {
    if (!sceneRef.current) return;
    sceneRef.current.background = new THREE.Color(isNight ? 0x050b14 : 0x87ceeb);
    sceneRef.current.fog.color = new THREE.Color(isNight ? 0x050b14 : 0xcce0ff);

    if (ambientLightRef.current) {
      ambientLightRef.current.color = new THREE.Color(isNight ? 0x1e293b : 0xffffff);
      ambientLightRef.current.intensity = isNight ? 0.6 : 1.2;
    }
    if (dirLightRef.current) {
      dirLightRef.current.color = new THREE.Color(isNight ? 0x38bdf8 : 0xfffaed);
      dirLightRef.current.intensity = isNight ? 0.8 : 1.5;
    }
    if (lightsGroupRef.current) {
      lightsGroupRef.current.visible = isNight;
    }

    // Update building materials for night/day
    buildingsGroupRef.current.children.forEach((building) => {
      if (building.material) {
        building.material.wireframe = showWireframe;
        building.material.color = new THREE.Color(
          showWireframe ? 0x38bdf8 : (isNight ? 0x0f172a : 0x334155)
        );
        building.material.emissive = new THREE.Color(
          showWireframe ? 0x0284c7 : (isNight ? 0x0284c7 : 0x000000)
        );
        building.material.emissiveIntensity = showWireframe ? 0.4 : (isNight ? 0.15 : 0);
      }
    });
  }, [isNight, showWireframe]);

  // Sync Auto-Rotation preference with OrbitControls
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  // Update 3D Complaint Markers when tickets or filter changes
  useEffect(() => {
    if (!markersGroupRef.current) return;
    const group = markersGroupRef.current;
    
    // Clear old markers
    while (group.children.length > 0) {
      const obj = group.children[0];
      group.remove(obj);
    }

    const filtered = tickets.filter(t => {
      if (filterPriority === 'ALL') return true;
      return t.priority === filterPriority;
    });

    // Generate 3D markers for tickets mapped across city coordinates
    filtered.forEach((ticket, index) => {
      const x = ticket.lat ? (ticket.lng - 77.59) * 800 : ((index % 5) - 2) * 16 + (Math.sin(index) * 5);
      const z = ticket.lat ? (ticket.lat - 12.97) * 800 : (Math.floor(index / 5) - 2) * 16 + (Math.cos(index) * 5);
      const yBase = 6 + Math.random() * 4;

      const markerObj = create3DMarker(ticket, isNight);
      markerObj.position.set(x, yBase, z);
      markerObj.userData = { ticket, baseY: yBase };
      group.add(markerObj);
    });

    // Rebuild 3D Heatmaps
    if (heatmapGroupRef.current) {
      const hGroup = heatmapGroupRef.current;
      while (hGroup.children.length > 0) hGroup.remove(hGroup.children[0]);

      if (showHeatmap) {
        filtered.forEach((t, i) => {
          const x = t.lat ? (t.lng - 77.59) * 800 : ((i % 5) - 2) * 16;
          const z = t.lat ? (t.lat - 12.97) * 800 : (Math.floor(i / 5) - 2) * 16;
          const hGeo = new THREE.SphereGeometry(6, 16, 16);
          const hMat = new THREE.MeshBasicMaterial({
            color: t.priority === 'Emergency' ? 0xf43f5e : (t.priority === 'High' ? 0xf59e0b : 0x0284c7),
            transparent: true,
            opacity: 0.35,
            wireframe: true
          });
          const hMesh = new THREE.Mesh(hGeo, hMat);
          hMesh.position.set(x, 2, z);
          hMesh.userData = { ticket: t };
          hGroup.add(hMesh);
        });
      }
    }

  }, [tickets, filterPriority, isNight, showHeatmap]);

  // Handle Camera Flythrough Modes
  const handleViewModeChange = (mode) => {
    setViewMode(mode);
    if (!cameraRef.current || !controlsRef.current) return;
    const camera = cameraRef.current;
    const controls = controlsRef.current;

    if (mode === 'birdsEye') {
      camera.position.set(0, 95, 1);
      controls.target.set(0, 0, 0);
    } else if (mode === 'drone') {
      camera.position.set(30, 18, 30);
      controls.target.set(0, 4, 0);
    } else if (mode === 'ground') {
      camera.position.set(0, 3, 25);
      controls.target.set(0, 3, 0);
    } else { // Orbit
      camera.position.set(45, 35, 55);
      controls.target.set(0, 0, 0);
    }
  };

  return (
    <div className="relative w-full rounded-3xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-950">
      
      {/* 3D WebGL Canvas Container */}
      <div ref={mountRef} style={{ height, width: "100%" }} className="cursor-grab active:cursor-grabbing" />

      {/* Floating Header Overlay */}
      <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 pointer-events-none z-20">
        
        {/* VR Status Badge */}
        <div className="pointer-events-auto glass-panel px-4 py-2 rounded-2xl border border-slate-700/80 flex items-center gap-2.5 backdrop-blur-md shadow-xl">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></div>
          <div>
            <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-sky-400" />
              <span>3D Spatial Digital Twin</span>
            </div>
            <p className="text-[10px] text-slate-400 font-semibold">{vrStatus}</p>
          </div>
        </div>

        {/* Priority Quick Filter */}
        <div className="pointer-events-auto glass-panel p-1.5 rounded-2xl border border-slate-700/80 flex items-center gap-1 backdrop-blur-md">
          {['ALL', 'Emergency', 'High', 'Standard'].map((pri) => (
            <button
              key={pri}
              onClick={() => setFilterPriority(pri)}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                filterPriority === pri
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              {pri}
            </button>
          ))}
        </div>

      </div>

      {/* Floating Toolbar Controls */}
      <div className="absolute bottom-4 left-4 flex flex-wrap items-center gap-2 z-20">
        
        {/* Day / Night Toggle */}
        <button
          onClick={() => setIsNight(!isNight)}
          className="glass-card p-2.5 rounded-xl border border-slate-700 text-slate-200 hover:text-white hover:bg-slate-800 transition-colors shadow-lg flex items-center gap-1.5 text-xs font-semibold"
          title="Toggle Day/Night Simulation"
        >
          {isNight ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
          <span className="hidden sm:inline">{isNight ? 'Day Mode' : 'Night Mode'}</span>
        </button>

        {/* Holographic Wireframe Grid Toggle */}
        <button
          onClick={() => setShowWireframe(!showWireframe)}
          className={`glass-card p-2.5 rounded-xl border transition-colors shadow-lg flex items-center gap-1.5 text-xs font-semibold ${
            showWireframe ? 'border-sky-500 text-sky-400 bg-sky-950/60' : 'border-slate-700 text-slate-300 hover:bg-slate-800'
          }`}
          title="Toggle Digital Twin Cyber Wireframe"
        >
          <Sparkles className="w-4 h-4" />
          <span className="hidden sm:inline">Wireframe Matrix</span>
        </button>

        {/* Heatmap Layer Toggle */}
        <button
          onClick={() => setShowHeatmap(!showHeatmap)}
          className={`glass-card p-2.5 rounded-xl border transition-colors shadow-lg flex items-center gap-1.5 text-xs font-semibold ${
            showHeatmap ? 'border-rose-500 text-rose-400 bg-rose-950/60' : 'border-slate-700 text-slate-300 hover:bg-slate-800'
          }`}
          title="Toggle 3D Risk Heatmap"
        >
          <Layers className="w-4 h-4" />
          <span className="hidden sm:inline">Risk Heatmap</span>
        </button>

        {/* Auto Rotate Toggle (Disabled by default) */}
        <button
          onClick={() => setAutoRotate(!autoRotate)}
          className={`glass-card p-2.5 rounded-xl border transition-colors shadow-lg flex items-center gap-1.5 text-xs font-semibold ${
            autoRotate ? 'border-emerald-500 text-emerald-400 bg-emerald-950/60' : 'border-slate-700 text-slate-300 hover:bg-slate-800'
          }`}
          title="Toggle Automatic 360 Scene Rotation"
        >
          <Compass className="w-4 h-4" />
          <span className="hidden sm:inline">Auto Rotate: {autoRotate ? 'ON' : 'OFF'}</span>
        </button>

        {/* Camera Views Selector */}
        <div className="glass-panel p-1 rounded-xl border border-slate-700/80 flex items-center gap-1">
          <button
            onClick={() => handleViewModeChange('orbit')}
            className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${viewMode === 'orbit' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
            title="360 Orbit View"
          >
            <Compass className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Orbit</span>
          </button>
          <button
            onClick={() => handleViewModeChange('birdsEye')}
            className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${viewMode === 'birdsEye' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
            title="Bird's Eye Overhead View"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Bird's Eye</span>
          </button>
          <button
            onClick={() => handleViewModeChange('drone')}
            className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${viewMode === 'drone' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
            title="Drone Inspection Flythrough"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Drone VR</span>
          </button>
        </div>

      </div>

      {/* Floating Holographic Ticket HUD Modal */}
      {selectedTicket && (
        <div className="absolute top-16 right-4 w-80 max-w-[calc(100vw-2rem)] glass-panel p-5 rounded-3xl border border-sky-500/40 shadow-2xl z-30 space-y-3 animate-in fade-in slide-in-from-right-4 duration-300">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-500/30">
                3D Spatial HUD
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                selectedTicket.priority === 'Emergency' ? 'bg-rose-950 text-rose-300 border border-rose-500/30' :
                selectedTicket.priority === 'High' ? 'bg-amber-950 text-amber-300 border border-amber-500/30' :
                'bg-slate-800 text-slate-300'
              }`}>
                {selectedTicket.priority} Priority
              </span>
            </div>
            <button
              onClick={() => setSelectedTicket(null)}
              className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div>
            <h4 className="text-sm font-extrabold text-white leading-tight">{selectedTicket.title}</h4>
            <p className="text-xs text-slate-400 mt-1 line-clamp-2">{selectedTicket.description}</p>
          </div>

          {/* Ticket Image Preview */}
          {selectedTicket.image_url && (
            <div className="w-full h-32 rounded-xl overflow-hidden border border-slate-800 bg-slate-900 relative">
              <img src={selectedTicket.image_url} alt="Complaint" className="w-full h-full object-cover" />
              <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-slate-950/80 text-[10px] font-mono text-sky-300 border border-sky-500/30">
                {selectedTicket.department}
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1 text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-sky-400" />
              <span>Ward: {selectedTicket.ward || 'Central Ward'}</span>
            </div>
            <span className="font-bold text-emerald-400 capitalize">{selectedTicket.status || 'Reported'}</span>
          </div>

        </div>
      )}

    </div>
  );
}

// Helper: Procedural 3D City Layout Generation
function generateCityLayout(scene, buildingsGroup, isNight, showWireframe) {
  const gridSize = 6;
  const blockSpacing = 16;

  for (let x = -gridSize; x <= gridSize; x++) {
    for (let z = -gridSize; z <= gridSize; z++) {
      // Leave main road avenues open
      if (Math.abs(x) === 1 || Math.abs(z) === 1 || (x % 2 === 0 && z % 2 === 0)) continue;

      const posX = x * blockSpacing;
      const posZ = z * blockSpacing;

      // Procedural height and geometry
      const height = 8 + Math.floor(Math.abs(Math.sin(x * 12.3 + z * 4.5)) * 28);
      const width = 10 + (Math.sin(x) * 2);
      const depth = 10 + (Math.cos(z) * 2);

      const geometry = new THREE.BoxGeometry(width, height, depth);
      const material = new THREE.MeshStandardMaterial({
        color: showWireframe ? 0x38bdf8 : (isNight ? 0x0f172a : 0x334155),
        roughness: 0.4,
        metalness: 0.6,
        wireframe: showWireframe,
        emissive: showWireframe ? 0x0284c7 : (isNight ? 0x0284c7 : 0x000000),
        emissiveIntensity: showWireframe ? 0.4 : (isNight ? 0.15 : 0)
      });

      const building = new THREE.Mesh(geometry, material);
      building.position.set(posX, height / 2, posZ);
      building.castShadow = true;
      building.receiveShadow = true;
      buildingsGroup.add(building);

      // Add roof accent lights for high-rises
      if (height > 20) {
        const beaconGeo = new THREE.BoxGeometry(1.5, 0.8, 1.5);
        const beaconMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
        const beacon = new THREE.Mesh(beaconGeo, beaconMat);
        beacon.position.set(posX, height + 0.4, posZ);
        buildingsGroup.add(beacon);
      }
    }
  }
}

// Helper: Create Glowing 3D Complaint Markers
function create3DMarker(ticket, isNight) {
  const markerGroup = new THREE.Group();
  markerGroup.userData = { ticket };

  // Color by priority
  let colorHex = 0x0284c7; // Standard
  if (ticket.priority === 'Emergency') colorHex = 0xf43f5e;
  else if (ticket.priority === 'High') colorHex = 0xf59e0b;

  // 1. Diamond/Octahedron Pin
  const pinGeo = new THREE.OctahedronGeometry(1.4, 0);
  const pinMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.7,
    roughness: 0.2,
    metalness: 0.8
  });
  const pinMesh = new THREE.Mesh(pinGeo, pinMat);
  pinMesh.userData = { ticket };
  markerGroup.add(pinMesh);

  // 2. Vertical Light Beacon Beam
  const beamGeo = new THREE.CylinderGeometry(0.08, 0.4, 8, 8);
  const beamMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.4
  });
  const beamMesh = new THREE.Mesh(beamGeo, beamMat);
  beamMesh.position.y = -4;
  beamMesh.userData = { ticket };
  markerGroup.add(beamMesh);

  // 3. Ground Ripple Ring
  const ringGeo = new THREE.RingGeometry(0.5, 2.5, 16);
  const ringMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.6
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.y = -7.9;
  ringMesh.userData = { ticket };
  markerGroup.add(ringMesh);

  return markerGroup;
}
