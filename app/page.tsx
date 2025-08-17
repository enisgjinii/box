"use client"

import type React from "react"

import { useState, useRef, useEffect, useMemo, useCallback, Suspense } from "react"
import { Canvas, useThree } from "@react-three/fiber"
import { OrbitControls, Environment, useGLTF, Preload } from "@react-three/drei"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { PresetSelector } from "@/components/preset-selector"
import { Upload, Palette, Lightbulb, Layers, ImageIcon, Loader2, RotateCcw, Camera, ShoppingCart } from "lucide-react"
import * as THREE from "three"

// Custom hook to access renderer
function useRenderer() {
  const { gl } = useThree()
  return gl
}

interface MeshInfo {
  name: string
  type: string
  vertices: number
  faces: number
  material: string
  visible: boolean
  object: THREE.Mesh
}

interface GloveCustomization {
  leatherColor: string
  laceColor: string
  logoColor: string
  logoText: string
  logoPosition: { x: number; y: number; z: number }
  logoScale: number
  topColor?: string
}

// Component to handle screenshot functionality
function ScreenshotHandler({ onScreenshot }: { onScreenshot: (dataUrl: string) => void }) {
  const renderer = useRenderer()
  
  useEffect(() => {
    const handleScreenshot = () => {
      if (renderer && renderer.domElement) {
        try {
          const canvas = renderer.domElement
          const dataUrl = canvas.toDataURL('image/png')
          onScreenshot(dataUrl)
        } catch (error) {
          console.error('Screenshot error:', error)
        }
      }
    }

    // Expose the screenshot function globally
    (window as any).takeScreenshot = handleScreenshot
  }, [renderer, onScreenshot])

  return null
}

function HomePage() {
  const [selectedPreset, setSelectedPreset] = useState<string | undefined>(undefined);
  const [step, setStep] = useState<'preset' | 'customize'>('preset');
  
  const handlePresetSelect = (preset: any) => {
    setSelectedPreset(preset.id);
    setTimeout(() => setStep('customize'), 300);
  };

  if (step === 'preset') {
    return <PresetSelector onSelect={handlePresetSelect} selectedId={selectedPreset} />;
  }

  return (
    <div className="w-full">
      <CustomizerView preset={selectedPreset} onBack={() => setStep('preset')} />
    </div>
  );
}

function CustomizerView({ preset, onBack }: { preset: string | undefined; onBack: () => void }) {
  const [modelUrl, setModelUrl] = useState("/assets/3d/lead-series-lace-up-x1.5b8af14d.glb");
  const [meshes, setMeshes] = useState<MeshInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'plain' | 'metallic' | 'matte' | 'fluorescent'>('plain');
  const [isAutoRotating, setIsAutoRotating] = useState(false);
  const [selectedHand, setSelectedHand] = useState<'left' | 'right'>('right');
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [basePrice] = useState(110);
  const [addonsPrice, setAddonsPrice] = useState(0);
  const [renderer, setRenderer] = useState<THREE.WebGLRenderer | null>(null);

  const [customization, setCustomization] = useState<GloveCustomization>({
    leatherColor: "#CD7F32", // Copper/brown color for palm back
    laceColor: "#FFFFFF", // White laces
    logoColor: "#FFFFFF", // White logo
    logoText: "SPARTACUS",
    logoPosition: { x: 0, y: 0.5, z: 0.8 },
    logoScale: 1,
    topColor: "#CD7F32", // Copper top color
  });

  const handleMeshesLoaded = useCallback((loadedMeshes: MeshInfo[]) => {
    setMeshes(loadedMeshes);
    setIsLoading(false);
    setError(null);
  }, []);

  const handleModelError = useCallback((error: Error) => {
    setError("Failed to load 3D model. Please try again.");
    setIsLoading(false);
    console.error("Model loading error:", error);
  }, []);

  const handleTakeScreenshot = useCallback(() => {
    // Use the global screenshot function
    if ((window as any).takeScreenshot) {
      (window as any).takeScreenshot();
    } else {
      console.error('Screenshot function not available');
    }
  }, []);

  const handleScreenshotTaken = useCallback((dataUrl: string) => {
    setScreenshot(dataUrl);
    console.log('Screenshot taken successfully');
  }, []);

  const handleAutoRotate = useCallback(() => {
    setIsAutoRotating(prev => !prev);
  }, []);

  const handleHandChange = useCallback((direction: 'left' | 'right') => {
    setSelectedHand(direction);
  }, []);

  const handleAddToCart = useCallback(() => {
    console.log("Adding to cart:", {
      preset,
      customization,
      totalPrice: basePrice + addonsPrice
    });
    // Here you would integrate with your cart system
    alert("Added to cart! Total: $" + (basePrice + addonsPrice));
  }, [preset, customization, basePrice, addonsPrice]);

  const totalPrice = basePrice + addonsPrice;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack} className="text-gray-600 font-medium">
              ← Back to LeadSeries
            </Button>
            <h1 className="font-bold text-red-700 text-xl tracking-wide">LeadSeries</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" className="p-2">
              <ImageIcon className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" className="p-2">
              <Upload className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" className="font-medium">
              SHOW MENU
            </Button>
          </div>
        </div>
      </div>

      {/* Main 3-Column Grid */}
      <div className="grid grid-cols-12 h-[calc(100vh-72px)]">
        
        {/* Left Column - Controls */}
        <div className="col-span-3 bg-white border-r border-gray-200 overflow-y-auto">
          <div className="p-6">
            {/* Back Button */}
            <Button 
              variant="outline" 
              onClick={onBack}
              className="w-full mb-6 text-gray-600 hover:text-gray-800"
            >
              ← Back to LeadSeries
            </Button>

            {/* Material Tabs */}
            <div className="mb-6">
              <h3 className="font-semibold text-gray-800 mb-3">Material Type</h3>
              <div className="grid grid-cols-2 gap-1">
                <Button
                  variant={activeTab === 'plain' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setActiveTab('plain')}
                  className="text-xs h-8"
                >
                  Plain
                </Button>
                <Button
                  variant={activeTab === 'metallic' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setActiveTab('metallic')}
                  className="text-xs h-8"
                >
                  Metallic
                </Button>
                <Button
                  variant={activeTab === 'matte' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setActiveTab('matte')}
                  className="text-xs h-8"
                >
                  Matte
                </Button>
                <Button
                  variant={activeTab === 'fluorescent' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setActiveTab('fluorescent')}
                  className="text-xs h-8"
                >
                  Fluorescent
                </Button>
              </div>
            </div>

            {/* Color Selection */}
            <div className="mb-6">
              <h3 className="font-semibold text-gray-800 mb-3">Color Selection</h3>
              <div className="grid grid-cols-6 gap-2">
                {[
                  '#1E40AF', '#059669', '#DC2626', '#9CA3AF', '#F59E0B', '#CD7F32',
                  '#0EA5E9', '#7C3AED', '#EF4444', '#8B5CF6', '#B91C1C', '#64748B',
                  '#10B981', '#1F2937', '#3B82F6', '#6B7280', '#7C2D12', '#374151'
                ].map((color, index) => (
                  <button
                    key={index}
                    className={`w-8 h-8 border-2 border-gray-300 rounded-md transition-all ${
                      customization.leatherColor === color 
                        ? 'ring-2 ring-blue-500 scale-110' 
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setCustomization(prev => ({ ...prev, leatherColor: color }))}
                  />
                ))}
              </div>
            </div>

            {/* Hand Selection */}
            <div className="mb-6">
              <h3 className="font-semibold text-gray-800 mb-3">Hand Selection</h3>
              <div className="flex items-center justify-center gap-3">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="p-2"
                  onClick={() => handleHandChange('left')}
                >
                  <span className="text-blue-500 text-sm">←</span>
                </Button>
                <div className="w-16 h-16 bg-blue-100 rounded-lg border-2 border-blue-300 flex items-center justify-center">
                  <div className="w-10 h-8 bg-blue-500 rounded-sm"></div>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="p-2"
                  onClick={() => handleHandChange('right')}
                >
                  <span className="text-blue-500 text-sm">→</span>
                </Button>
              </div>
              <p className="text-center text-sm text-gray-600 mt-2">{selectedHand === 'right' ? 'Right' : 'Left'} Hand</p>
            </div>
          </div>
        </div>

        {/* Center Column - 3D Model */}
        <div className="col-span-6 relative bg-gray-100">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
                <p className="text-gray-700 font-medium">Loading 3D model...</p>
              </div>
            </div>
          )}
          
          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
              <div className="text-center p-6">
                <p className="text-red-600 mb-4">{error}</p>
                <Button onClick={() => window.location.reload()}>Retry</Button>
              </div>
            </div>
          )}

          <Canvas
            camera={{
              position: [2, 1.5, 3],
              fov: 50,
              near: 0.1,
              far: 1000,
            }}
            gl={{ 
              antialias: true, 
              alpha: true, 
              powerPreference: "high-performance"
            }}
            className="w-full h-full"
          >
            <ambientLight intensity={0.9} />
            <directionalLight position={[5, 5, 5]} intensity={1.5} />
            <directionalLight position={[-5, -5, -5]} intensity={0.7} />
            <Environment preset="studio" />

            <Suspense fallback={null}>
              <Model
                url={modelUrl}
                customization={customization}
                onMeshesLoaded={handleMeshesLoaded}
                onError={handleModelError}
              />
              <ScreenshotHandler onScreenshot={handleScreenshotTaken} />
            </Suspense>

            <OrbitControls
              enablePan={true}
              enableZoom={true}
              enableRotate={true}
              minDistance={1}
              maxDistance={8}
              target={[0, 0, 0]}
              enableDamping={true}
              dampingFactor={0.05}
              autoRotate={isAutoRotating}
              autoRotateSpeed={2}
            />
            <Preload all />
          </Canvas>
        </div>

        {/* Right Column - Actions & Pricing */}
        <div className="col-span-3 bg-white border-l border-gray-200 overflow-y-auto">
          <div className="p-6">
            {/* Screenshot Section */}
            <div className="mb-6">
              <h3 className="font-semibold text-gray-800 mb-3">Screenshot</h3>
              <div className="bg-gray-100 rounded-lg p-4 border-2 border-dashed border-gray-300">
                {screenshot ? (
                  <img src={screenshot} alt="Screenshot" className="w-full h-32 object-cover rounded" />
                ) : (
                  <div className="w-full h-32 bg-gray-200 rounded flex items-center justify-center">
                    <Camera className="w-8 h-8 text-gray-400" />
                  </div>
                )}
                <Button className="w-full mt-3" variant="outline" onClick={handleTakeScreenshot}>
                  <Camera className="w-4 h-4 mr-2" />
                  {screenshot ? 'Take New Screenshot' : 'Take Screenshot'}
                </Button>
              </div>
            </div>

            {/* Rotate Animation */}
            <div className="mb-6">
              <h3 className="font-semibold text-gray-800 mb-3">Animation</h3>
              <Button 
                className="w-full" 
                variant={isAutoRotating ? 'default' : 'outline'}
                onClick={handleAutoRotate}
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                {isAutoRotating ? 'Stop Rotation' : 'Auto Rotate'}
              </Button>
            </div>

            {/* Pricing Section */}
            <div className="mb-6">
              <h3 className="font-semibold text-gray-800 mb-3">Pricing</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Base Price</span>
                  <span className="font-semibold text-blue-600">${basePrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Addons</span>
                  <span className="font-semibold text-green-600">+${addonsPrice.toFixed(2)}</span>
                </div>
                <div className="border-t pt-3 flex justify-between items-center font-bold text-lg">
                  <span>Total</span>
                  <span className="text-blue-600">${totalPrice.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Add to Cart Button */}
            <Button 
              className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3"
              onClick={handleAddToCart}
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              Add to Cart / Review
            </Button>

            {/* Additional Info */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">Product Info</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Premium leather construction</li>
                <li>• Customizable colors</li>
                <li>• Professional grade</li>
                <li>• Free shipping</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Model({
  url,
  customization,
  onMeshesLoaded,
  onError,
}: {
  url: string
  customization: GloveCustomization
  onMeshesLoaded: (meshes: MeshInfo[]) => void
  onError?: (error: Error) => void
}) {
  const gltf = useGLTF(url)
  const { scene } = gltf
  const modelRef = useRef<THREE.Group>(null)
  const { camera } = useThree()
  
  const materialUpdates = useMemo(() => ({
    leatherColor: customization.leatherColor,
    laceColor: customization.laceColor,
    logoColor: customization.logoColor,
    topColor: customization.topColor || "#CD7F32",
  }), [customization.leatherColor, customization.laceColor, customization.logoColor, customization.topColor])

  useEffect(() => {
    if (modelRef.current && scene) {
      try {
        const box = new THREE.Box3().setFromObject(scene)
        const center = box.getCenter(new THREE.Vector3())
        const size = box.getSize(new THREE.Vector3())

        scene.position.sub(center)

        const maxDimension = Math.max(size.x, size.y, size.z)
        const optimalScale = Math.min(2.5 / maxDimension, 2)
        scene.scale.setScalar(optimalScale)

        const distance = maxDimension * optimalScale * 1.3
        camera.position.set(distance * 0.7, distance * 0.5, distance * 1.1)
        camera.lookAt(0, 0.1, 0)
        camera.updateProjectionMatrix()
      } catch (error) {
        onError?.(error as Error)
      }
    }
  }, [scene, camera, onError])

  useEffect(() => {
    try {
      const meshes: MeshInfo[] = []

      scene.traverse((child: any) => {
        if (child.isMesh) {
          const meshName = child.name.toLowerCase()
          
          // Apply colors to match the black/white/copper design
          if (meshName.includes("palm") || meshName.includes("back") || meshName.includes("cuff") || meshName.includes("wrist")) {
            // Copper/brown color for the palm back
            child.material.color.set("#CD7F32")
          } else if (meshName.includes("thumb") || meshName.includes("side") || meshName.includes("white")) {
            // White color for the thumb side
            child.material.color.set("#FFFFFF")
          } else if (meshName.includes("front") || meshName.includes("main") || meshName.includes("black")) {
            // Black color for the front/main area
            child.material.color.set("#000000")
          } else if (meshName.includes("lace") || meshName.includes("string")) {
            // White laces
            child.material.color.set("#FFFFFF")
          } else if (meshName.includes("logo") || meshName.includes("brand")) {
            // White logo
            child.material.color.set("#FFFFFF")
          } else {
            // Default to selected color
            child.material.color.set(materialUpdates.leatherColor)
          }

          meshes.push({
            name: child.name || `Mesh_${meshes.length + 1}`,
            type: child.geometry.type || "Unknown",
            vertices: child.geometry.attributes.position?.count || 0,
            faces: child.geometry.index
              ? child.geometry.index.count / 3
              : child.geometry.attributes.position?.count / 3 || 0,
            material: child.material.name || child.material.type || "Unknown",
            visible: child.visible,
            object: child,
          })
        }
      })

      onMeshesLoaded(meshes)
    } catch (error) {
      onError?.(error as Error)
    }
  }, [scene, materialUpdates, onMeshesLoaded, onError])

  return (
    <group ref={modelRef}>
      <primitive object={scene} />
    </group>
  )
}

export default HomePage;