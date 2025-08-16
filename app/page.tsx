"use client"

import type React from "react"

import { useState, useRef, useEffect, useMemo, useCallback, Suspense } from "react"
import { Canvas, useThree } from "@react-three/fiber"
import { OrbitControls, Environment, useGLTF, Preload } from "@react-three/drei"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PresetSelector } from "@/components/preset-selector"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Upload, Palette, Lightbulb, Layers, ImageIcon, Loader2 } from "lucide-react"
import * as THREE from "three" // @ts-ignore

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
}

const ImagePlacementCard = ({ onSelect }: { onSelect: (position: string) => void }) => {
  return (
    <Card className="p-4 mb-4 interactive" onClick={() => onSelect('custom')}>
      <div className="flex items-center gap-2">
        <ImageIcon className="w-5 h-5" />
        <span>Click to place image</span>
      </div>
    </Card>
  );
};

function HomePage() {
  const [selectedPreset, setSelectedPreset] = useState<string | undefined>(undefined);
  const [step, setStep] = useState<'preset' | 'customize'>('preset');
  
  const handlePresetSelect = (preset: any) => {
    setSelectedPreset(preset.id);
    // Transition to customization after a brief delay for animation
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
  const [lightIntensity, setLightIntensity] = useState([1.2]);
  const [environment, setEnvironment] = useState("studio");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const defaultCustomization = useMemo(() => ({
    leatherColor: preset === 'leaders-theme' ? "#000000" : "#8B4513",
    laceColor: preset === 'leaders-theme' ? "#FF0000" : "#000000",
    logoColor: "#FFD700",
    logoText: "SPARTACUS",
    logoPosition: { x: 0, y: 0.5, z: 0.8 },
    logoScale: 1,
  }), [preset]);

  const [customization, setCustomization] = useState<GloveCustomization>(defaultCustomization);

  const environments = useMemo(() => [
    { name: "Studio", value: "studio" },
    { name: "Gym", value: "warehouse" },
    { name: "Ring", value: "night" },
    { name: "Sunset", value: "sunset" },
    { name: "Professional", value: "lobby" },
  ], []);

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

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsLoading(true);
      setError(null);
      const url = URL.createObjectURL(file);
      setModelUrl(url);
    }
  }, []);

  const handleReset = useCallback(() => {
    setCustomization(defaultCustomization);
    setLightIntensity([1.2]);
    setEnvironment("studio");
  }, [defaultCustomization]);

  const handleSaveDesign = useCallback(() => {
    // Here you would typically save the design to a database or export it
    const designData = {
      customization,
      environment,
      lightIntensity: lightIntensity[0],
      preset,
      timestamp: new Date().toISOString(),
    };
    
    console.log("Saving design:", designData);
    // You could also trigger a download or show a success message
    alert("Design saved successfully!");
  }, [customization, environment, lightIntensity, preset]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" onClick={onBack}>← Back to Presets</Button>
        <h2 className="text-2xl font-bold">Customize Your Design</h2>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-[1fr,400px] gap-8">
        <div className="relative aspect-square bg-muted/30 rounded-lg overflow-hidden">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted/50 z-10">
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="text-sm text-muted-foreground">Loading 3D model...</p>
              </div>
            </div>
          )}
          
          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted/50 z-10">
              <div className="text-center p-4">
                <p className="text-sm text-destructive mb-2">{error}</p>
                <Button onClick={() => window.location.reload()}>Retry</Button>
              </div>
            </div>
          )}

          <Canvas
            camera={{
              position: [3, 2, 4],
              fov: 45,
              near: 0.1,
              far: 1000,
            }}
            gl={{ 
              antialias: true, 
              alpha: false, 
              powerPreference: "high-performance",
              stencil: false,
              depth: true
            }}
            dpr={[1, 2]}
          >
            <ambientLight intensity={lightIntensity[0] * 0.4} />
            <directionalLight position={[10, 10, 5]} intensity={lightIntensity[0]} />
            <directionalLight position={[-10, -10, -5]} intensity={lightIntensity[0] * 0.3} />
            <Environment preset={environment as any} />

            <Suspense fallback={null}>
              <Model
                url={modelUrl}
                customization={customization}
                onMeshesLoaded={handleMeshesLoaded}
                onError={handleModelError}
              />
            </Suspense>

            <OrbitControls
              enablePan={true}
              enableZoom={true}
              enableRotate={true}
              minDistance={1}
              maxDistance={10}
              target={[0, 0, 0]}
              enableDamping={true}
              dampingFactor={0.05}
            />
            <Preload all />
          </Canvas>

          {/* Info Panel */}
          {meshes.length > 0 && (
            <div className="absolute top-3 right-3 bg-card/95 backdrop-blur-sm rounded-lg p-3 text-sm border shadow-md">
              <div className="text-muted-foreground font-medium">Boxing Glove Customizer</div>
              <div className="font-bold text-foreground text-lg">{customization.logoText}</div>
              <div className="text-muted-foreground mt-2 text-xs flex items-center gap-2">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                {meshes.length} components loaded
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <Tabs defaultValue="colors" className="w-full">
            <TabsList className="w-full">
              <TabsTrigger value="colors" className="flex-1">
                <Palette className="mr-2" />
                Colors
              </TabsTrigger>
              <TabsTrigger value="logo" className="flex-1">
                <ImageIcon className="mr-2" />
                Logo
              </TabsTrigger>
              <TabsTrigger value="lighting" className="flex-1">
                <Lightbulb className="mr-2" />
                Lighting
              </TabsTrigger>
            </TabsList>

            <TabsContent value="colors" className="space-y-4">
              <Card className="p-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Leather Color</Label>
                    <div className="flex items-center gap-3">
                      <Input
                        type="color"
                        value={customization.leatherColor}
                        onChange={(e) =>
                          setCustomization((prev) => ({
                            ...prev,
                            leatherColor: e.target.value,
                          }))
                        }
                        className="w-16 h-12"
                      />
                      <div className="flex-1">
                        <div className="text-sm text-muted-foreground">Choose your leather color</div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Lace Color</Label>
                    <div className="flex items-center gap-3">
                      <Input
                        type="color"
                        value={customization.laceColor}
                        onChange={(e) =>
                          setCustomization((prev) => ({
                            ...prev,
                            laceColor: e.target.value,
                          }))
                        }
                        className="w-16 h-12"
                      />
                      <div className="flex-1">
                        <div className="text-sm text-muted-foreground">Choose your lace color</div>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="logo" className="space-y-4">
              <Card className="p-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Logo Text</Label>
                    <Input
                      value={customization.logoText}
                      onChange={(e) =>
                        setCustomization((prev) => ({
                          ...prev,
                          logoText: e.target.value,
                        }))
                      }
                      placeholder="Enter your brand name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Logo Color</Label>
                    <div className="flex items-center gap-3">
                      <Input
                        type="color"
                        value={customization.logoColor}
                        onChange={(e) =>
                          setCustomization((prev) => ({
                            ...prev,
                            logoColor: e.target.value,
                          }))
                        }
                        className="w-16 h-12"
                      />
                      <div className="flex-1">
                        <div className="text-sm text-muted-foreground">Choose your logo color</div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Logo Scale: {customization.logoScale.toFixed(1)}</Label>
                    <Slider
                      min={0.5}
                      max={2}
                      step={0.1}
                      value={[customization.logoScale]}
                      onValueChange={([value]) =>
                        setCustomization((prev) => ({
                          ...prev,
                          logoScale: value,
                        }))
                      }
                    />
                  </div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="lighting" className="space-y-4">
              <Card className="p-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Environment</Label>
                    <select
                      value={environment}
                      onChange={(e) => setEnvironment(e.target.value)}
                      className="w-full rounded-md border border-input bg-background px-3 py-2"
                    >
                      {environments.map((env) => (
                        <option key={env.value} value={env.value}>
                          {env.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label>Light Intensity: {lightIntensity[0].toFixed(1)}</Label>
                    <Slider
                      min={0}
                      max={2}
                      step={0.1}
                      value={lightIntensity}
                      onValueChange={setLightIntensity}
                    />
                  </div>
                </div>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="space-y-3">
            <Button className="w-full" size="lg" onClick={handleSaveDesign}>
              <Upload className="mr-2" />
              Save Design
            </Button>
            <Button variant="outline" className="w-full" onClick={handleReset}>
              Reset to Default
            </Button>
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
  const { scene } = useGLTF(url) as any
  const originalMaterialsRef = useRef<Map<string, THREE.Material>>(new Map())
  const modelRef = useRef<THREE.Group>()
  const { camera } = useThree()
  
  // Memoize material updates to prevent unnecessary re-renders
  const materialUpdates = useMemo(() => ({
    leatherColor: customization.leatherColor,
    laceColor: customization.laceColor,
    logoColor: customization.logoColor,
  }), [customization.leatherColor, customization.laceColor, customization.logoColor])

  useEffect(() => {
    if (modelRef.current && scene) {
      try {
        const box = new THREE.Box3().setFromObject(scene)
        const center = box.getCenter(new THREE.Vector3())
        const size = box.getSize(new THREE.Vector3())

        scene.position.sub(center)

        const maxDimension = Math.max(size.x, size.y, size.z)
        const optimalScale = Math.min(3 / maxDimension, 2.5)
        scene.scale.setScalar(optimalScale)

        const distance = maxDimension * optimalScale * 1.5
        camera.position.set(distance * 0.8, distance * 0.6, distance)
        camera.lookAt(0, 0, 0)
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
          if (!originalMaterialsRef.current.has(child.name)) {
            originalMaterialsRef.current.set(child.name, child.material.clone())
          }

          const meshName = child.name.toLowerCase()
          if (meshName.includes("leather") || meshName.includes("body") || meshName.includes("glove")) {
            child.material.color.set(materialUpdates.leatherColor)
          } else if (meshName.includes("lace") || meshName.includes("string")) {
            child.material.color.set(materialUpdates.laceColor)
          } else if (meshName.includes("logo") || meshName.includes("brand")) {
            child.material.color.set(materialUpdates.logoColor)
          } else {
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
