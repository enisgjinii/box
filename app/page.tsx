"use client"

import type React from "react"

import { useState, useRef, useEffect, useMemo, useCallback, Suspense } from "react"
import { Canvas, useThree } from "@react-three/fiber"
import { OrbitControls, Environment, useGLTF, Preload } from "@react-three/drei"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Upload, Palette, Lightbulb, Layers, ImageIcon } from "lucide-react"
import * as THREE from "three"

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

function Model({
  url,
  customization,
  onMeshesLoaded,
}: {
  url: string
  customization: GloveCustomization
  onMeshesLoaded: (meshes: MeshInfo[]) => void
}) {
  const { scene } = useGLTF(url)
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
    }
  }, [scene, camera])

  useEffect(() => {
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
  }, [scene, materialUpdates, onMeshesLoaded])



  return (
    <group ref={modelRef}>
      <primitive object={scene} />
    </group>
  )
}

export default function BoxingGloveCustomizer() {
  const [modelUrl, setModelUrl] = useState("/assets/3d/lead-series-lace-up-x1.5b8af14d.glb")
  const [meshes, setMeshes] = useState<MeshInfo[]>([])
  const [lightIntensity, setLightIntensity] = useState([1.2])
  const [environment, setEnvironment] = useState("studio")
  const [isLoading, setIsLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  // Memoize static data to prevent unnecessary re-renders
  const environments = useMemo(() => [
    { name: "Studio", value: "studio" },
    { name: "Gym", value: "warehouse" },
    { name: "Ring", value: "night" },
    { name: "Sunset", value: "sunset" },
    { name: "Professional", value: "lobby" },
  ], [])

  const leatherColors = useMemo(() => [
    { name: "Classic Brown", color: "#8B4513" },
    { name: "Black", color: "#1a1a1a" },
    { name: "Red", color: "#DC143C" },
    { name: "Blue", color: "#1E3A8A" },
    { name: "White", color: "#F8F8FF" },
    { name: "Gold", color: "#DAA520" },
  ], [])

  const laceColors = useMemo(() => [
    { name: "Black", color: "#000000" },
    { name: "White", color: "#FFFFFF" },
    { name: "Red", color: "#FF0000" },
    { name: "Gold", color: "#FFD700" },
  ], [])

  const [customization, setCustomization] = useState<GloveCustomization>({
    leatherColor: "#8B4513",
    laceColor: "#000000",
    logoColor: "#FFD700",
    logoText: "SPARTACUS",
    logoPosition: { x: 0, y: 0.5, z: 0.8 },
    logoScale: 1,
  })

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setIsLoading(true)
      const url = URL.createObjectURL(file)
      setModelUrl(url)
    }
  }, [])

  const handleMeshesLoaded = useCallback((loadedMeshes: MeshInfo[]) => {
    setMeshes(loadedMeshes)
    setIsLoading(false)
  }, [])



  // Optimized color change handlers
  const handleLeatherColorChange = useCallback((color: string) => {
    setCustomization((prev) => ({ ...prev, leatherColor: color }))
  }, [])

  const handleLaceColorChange = useCallback((color: string) => {
    setCustomization((prev) => ({ ...prev, laceColor: color }))
  }, [])

  const handleLogoColorChange = useCallback((color: string) => {
    setCustomization((prev) => ({ ...prev, logoColor: color }))
  }, [])

  const handleLogoTextChange = useCallback((text: string) => {
    setCustomization((prev) => ({ ...prev, logoText: text }))
  }, [])

  const handleLogoScaleChange = useCallback((scale: number) => {
    setCustomization((prev) => ({ ...prev, logoScale: scale }))
  }, [])

  return (
    <div className="flex flex-col xl:flex-row h-screen bg-background">
      {/* 3D Model Section - Top on mobile/tablet, right on desktop */}
      <div className="w-full xl:w-[70%] relative h-[40vh] md:h-[50vh] xl:h-full order-1 xl:order-2 overflow-hidden">
        <Canvas
          camera={{
            position: [3, 2, 4],
            fov: 45,
            near: 0.1,
            far: 1000,
          }}
          className="bg-muted/50"
          onCreated={({ camera, size }) => {
            camera.aspect = size.width / size.height
            camera.updateProjectionMatrix()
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
            enableKeys={false}
          />
          <Preload all />
        </Canvas>

        {/* Info Panel - Top Right */}
        <div className="absolute top-3 right-3 md:top-4 md:right-4 xl:top-6 xl:right-6 bg-card/95 backdrop-blur-sm rounded-lg p-3 md:p-4 text-sm md:text-base border shadow-md">
          <div className="text-muted-foreground font-medium">Boxing Glove Customizer</div>
          <div className="font-bold text-foreground text-lg md:text-xl">{customization.logoText}</div>
          {meshes.length > 0 && (
            <div className="text-muted-foreground mt-2 text-xs md:text-sm flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full"></div>
              {meshes.length} components loaded
            </div>
          )}
        </div>

        {/* Controls Panel - Bottom Left */}
        <div className="absolute bottom-3 left-3 md:bottom-4 md:left-4 xl:bottom-6 xl:left-6 bg-card/95 backdrop-blur-sm rounded-lg p-3 md:p-4 text-sm border shadow-md">
          <div className="font-bold mb-2 text-foreground">Controls:</div>
          <div className="text-muted-foreground space-y-1 text-xs md:text-sm">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-primary rounded-full"></div>
              Drag to rotate
            </div>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-primary rounded-full"></div>
              Scroll to zoom
            </div>
          </div>
        </div>
      </div>

      {/* Customization Panel - Bottom on mobile/tablet, left on desktop */}
      <div className="w-full xl:w-[30%] border-t xl:border-t-0 xl:border-r border-border bg-card overflow-y-auto order-2 xl:order-1">
        <div className="sticky top-0 z-20 bg-card border-b border-border">
          <div className="p-3 md:p-4 xl:p-5">
            <div className="flex items-center justify-center gap-2 mb-1">
              <div className="w-6 h-6 md:w-8 md:h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-xs md:text-sm">S</span>
              </div>
              <h1 className="text-lg md:text-xl xl:text-2xl font-bold text-center text-foreground">
                Boxing Glove Customizer
              </h1>
            </div>
            <p className="text-xs md:text-sm xl:text-base text-muted-foreground text-center font-medium">Spartacus Boxing</p>
          </div>
        </div>

        <div className="p-3 md:p-4 xl:p-5 space-y-4">
          <Tabs defaultValue="leather" className="w-full">
            <TabsList className="flex w-full mb-6 xl:mb-8 gap-1 p-1 bg-muted rounded-lg overflow-hidden">
              <TabsTrigger value="leather" className="flex-1 p-2 md:p-2.5 xl:p-3 text-xs rounded-md transition-all duration-200 hover:bg-muted-foreground/10 min-w-0">
                <Palette className="w-3 h-3 md:w-4 md:h-4 xl:w-5 xl:h-5 flex-shrink-0" />
              </TabsTrigger>
              <TabsTrigger value="laces" className="flex-1 p-2 md:p-2.5 xl:p-3 text-xs rounded-md transition-all duration-200 hover:bg-muted-foreground/10 min-w-0">
                <Layers className="w-3 h-3 md:w-4 md:h-4 xl:w-5 xl:h-5 flex-shrink-0" />
              </TabsTrigger>
              <TabsTrigger value="logo" className="flex-1 p-2 md:p-2.5 xl:p-3 text-xs rounded-md transition-all duration-200 hover:bg-muted-foreground/10 min-w-0">
                <ImageIcon className="w-3 h-3 md:w-4 md:h-4 xl:w-5 xl:h-5 flex-shrink-0" />
              </TabsTrigger>
              <TabsTrigger value="lighting" className="flex-1 p-2 md:p-2.5 xl:p-3 text-xs rounded-md transition-all duration-200 hover:bg-muted-foreground/10 min-w-0">
                <Lightbulb className="w-3 h-3 md:w-4 md:h-4 xl:w-5 xl:h-5 flex-shrink-0" />
              </TabsTrigger>
              <TabsTrigger value="upload" className="flex-1 p-2 md:p-2.5 xl:p-3 text-xs rounded-md transition-all duration-200 hover:bg-muted-foreground/10 min-w-0">
                <Upload className="w-3 h-3 md:w-4 md:h-4 xl:w-5 xl:h-5 flex-shrink-0" />
              </TabsTrigger>
            </TabsList>

            <TabsContent value="leather" className="space-y-4">
              <Card className="p-4 md:p-5 xl:p-6">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <div className="w-6 h-6 md:w-8 md:h-8 bg-primary rounded-lg flex items-center justify-center">
                    <Palette className="w-3 h-3 md:w-4 md:h-4 text-primary-foreground" />
                  </div>
                  <h3 className="font-bold text-base md:text-lg xl:text-xl text-center text-foreground">Leather Color</h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
                  {leatherColors.map((leather) => (
                    <Button
                      key={leather.color}
                      variant={customization.leatherColor === leather.color ? "default" : "outline"}
                      className="h-10 md:h-12 xl:h-14 p-2 text-xs md:text-sm font-semibold transition-all duration-200 hover:scale-105 active:scale-95 rounded-lg"
                      style={{
                        backgroundColor: customization.leatherColor === leather.color ? leather.color : "transparent",
                        borderColor: leather.color,
                        color: customization.leatherColor === leather.color ? "white" : leather.color,
                      }}
                      onClick={() => handleLeatherColorChange(leather.color)}
                    >
                      {leather.name}
                    </Button>
                  ))}
                </div>
                <div className="space-y-2">
                  <Label className="text-xs md:text-sm xl:text-base font-semibold text-foreground">Custom Color</Label>
                  <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                    <Input
                      type="color"
                      value={customization.leatherColor}
                      onChange={(e) => handleLeatherColorChange(e.target.value)}
                      className="h-12 w-16 rounded-lg cursor-pointer hover:scale-105 transition-all duration-200"
                    />
                    <div className="flex-1">
                      <div className="text-xs md:text-sm text-muted-foreground font-medium">
                        Choose your perfect leather shade
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Click to open color picker
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="laces" className="space-y-4">
              <Card className="p-4 md:p-5 xl:p-6">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <div className="w-6 h-6 md:w-8 md:h-8 bg-primary rounded-lg flex items-center justify-center">
                    <Layers className="w-3 h-3 md:w-4 md:h-4 text-primary-foreground" />
                  </div>
                  <h3 className="font-bold text-base md:text-lg xl:text-xl text-center text-foreground">Lace Color</h3>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  {laceColors.map((lace) => (
                    <Button
                      key={lace.color}
                      variant={customization.laceColor === lace.color ? "default" : "outline"}
                      className="h-10 md:h-12 xl:h-14 p-2 text-xs md:text-sm font-semibold transition-all duration-200 hover:scale-105 active:scale-95 rounded-lg"
                      style={{
                        backgroundColor: customization.laceColor === lace.color ? lace.color : "transparent",
                        borderColor: lace.color,
                        color:
                          customization.laceColor === lace.color
                            ? lace.color === "#000000"
                              ? "white"
                              : "black"
                            : lace.color,
                      }}
                      onClick={() => handleLaceColorChange(lace.color)}
                    >
                      {lace.name}
                    </Button>
                  ))}
                </div>
                <div className="space-y-2">
                  <Label className="text-xs md:text-sm xl:text-base font-semibold text-foreground">Custom Color</Label>
                  <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                    <Input
                      type="color"
                      value={customization.laceColor}
                      onChange={(e) => handleLaceColorChange(e.target.value)}
                      className="h-12 w-16 rounded-lg cursor-pointer hover:scale-105 transition-all duration-200"
                    />
                    <div className="flex-1">
                      <div className="text-xs md:text-sm text-muted-foreground font-medium">
                        Select your preferred lace color
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Click to open color picker
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="logo" className="space-y-4">
              <Card className="p-4 md:p-5 xl:p-6">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <div className="w-6 h-6 md:w-8 md:h-8 bg-primary rounded-lg flex items-center justify-center">
                    <ImageIcon className="w-3 h-3 md:w-4 md:h-4 text-primary-foreground" />
                  </div>
                  <h3 className="font-bold text-base md:text-lg xl:text-xl text-center text-foreground">Logo & Branding</h3>
                </div>
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label className="text-xs md:text-sm xl:text-base font-semibold text-foreground">Logo Text</Label>
                    <Input
                      value={customization.logoText}
                      onChange={(e) => handleLogoTextChange(e.target.value)}
                      className="h-10 md:h-12 xl:h-14 text-xs md:text-sm xl:text-base rounded-lg px-3"
                      placeholder="Enter your brand name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs md:text-sm xl:text-base font-semibold text-foreground">Logo Color</Label>
                    <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                      <Input
                        type="color"
                        value={customization.logoColor}
                        onChange={(e) => handleLogoColorChange(e.target.value)}
                        className="h-12 w-16 rounded-lg cursor-pointer hover:scale-105 transition-all duration-200"
                      />
                      <div className="flex-1">
                        <div className="text-xs md:text-sm text-muted-foreground font-medium">
                          Choose your brand color
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Click to open color picker
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs md:text-sm xl:text-base font-semibold text-foreground">Logo Size: {customization.logoScale.toFixed(1)}</Label>
                    <div className="p-3 bg-muted rounded-lg">
                      <Slider
                        value={[customization.logoScale]}
                        onValueChange={([value]) => handleLogoScaleChange(value)}
                        max={2}
                        min={0.5}
                        step={0.1}
                        className="mt-2"
                      />
                      <div className="text-xs text-muted-foreground text-center mt-2">
                        Adjust the size of your logo
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="lighting" className="space-y-4">
              <Card className="p-4 md:p-5 xl:p-6">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <div className="w-6 h-6 md:w-8 md:h-8 bg-primary rounded-lg flex items-center justify-center">
                    <Lightbulb className="w-3 h-3 md:w-4 md:h-4 text-primary-foreground" />
                  </div>
                  <h3 className="font-bold text-base md:text-lg xl:text-xl text-center text-foreground">Lighting & Environment</h3>
                </div>
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label className="text-xs md:text-sm xl:text-base font-semibold text-foreground">Light Intensity: {lightIntensity[0].toFixed(1)}</Label>
                    <div className="p-3 bg-muted rounded-lg">
                      <Slider
                        value={lightIntensity}
                        onValueChange={setLightIntensity}
                        max={3}
                        min={0.1}
                        step={0.1}
                        className="mt-2"
                      />
                      <div className="text-xs text-muted-foreground text-center mt-2">
                        Adjust the brightness of the scene
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs md:text-sm xl:text-base font-semibold text-foreground">Environment</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {environments.map((env) => (
                        <Button
                          key={env.value}
                          variant={environment === env.value ? "default" : "outline"}
                          onClick={() => setEnvironment(env.value)}
                          className="justify-start h-10 md:h-12 xl:h-14 text-xs md:text-sm xl:text-base font-semibold transition-all duration-200 hover:scale-105 active:scale-95 rounded-lg"
                        >
                          {env.name}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="upload" className="space-y-4">
              <Card className="p-4 md:p-5 xl:p-6">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <div className="w-6 h-6 md:w-8 md:h-8 bg-primary rounded-lg flex items-center justify-center">
                    <Upload className="w-3 h-3 md:w-4 md:h-4 text-primary-foreground" />
                  </div>
                  <h3 className="font-bold text-base md:text-lg xl:text-xl text-center text-foreground">Upload Model</h3>
                </div>
                <div className="space-y-3">
                  <Button 
                    onClick={() => fileInputRef.current?.click()} 
                    className="w-full h-12 md:h-14 xl:h-16 text-xs md:text-sm xl:text-base font-bold"
                  >
                    <Upload className="w-4 h-4 md:w-5 md:h-5 xl:w-6 xl:h-6 mr-2" />
                    Upload Glove Model
                  </Button>
                  <Input
                    type="file"
                    accept=".glb,.gltf"
                    onChange={handleFileUpload}
                    ref={fileInputRef}
                    className="hidden"
                  />
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-xs md:text-sm text-muted-foreground font-medium mb-2">Supported formats:</div>
                    <div className="flex justify-center gap-3">
                      <span className="px-2 py-1 bg-background rounded-md text-xs font-semibold text-foreground">.glb</span>
                      <span className="px-2 py-1 bg-background rounded-md text-xs font-semibold text-foreground">.gltf</span>
                    </div>
                  </div>
                </div>
              </Card>

              {meshes.length > 0 && (
                <Card className="p-4 md:p-5 xl:p-6">
                  <div className="flex items-center justify-center gap-2 mb-3">
                    <div className="w-6 h-6 md:w-8 md:h-8 bg-primary rounded-lg flex items-center justify-center">
                      <Layers className="w-3 h-3 md:w-4 md:h-4 text-primary-foreground" />
                    </div>
                    <h3 className="font-bold text-base md:text-lg xl:text-xl text-center text-foreground">Model Parts</h3>
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {meshes.map((mesh, index) => (
                      <div
                        key={index}
                        className="border rounded-lg p-3 text-xs border-border hover:border-primary/50 transition-all duration-200 bg-card hover:shadow-sm"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-bold text-xs md:text-sm xl:text-base text-foreground">{mesh.name}</span>
                          <div className={`w-3 h-3 rounded-full ${mesh.visible ? "bg-primary" : "bg-destructive"}`} />
                        </div>
                        <div className="text-muted-foreground text-xs font-medium">{mesh.vertices.toLocaleString()} vertices</div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </TabsContent>
          </Tabs>

          <div className="mt-6 xl:mt-8 space-y-3">
            <Button className="w-full h-12 md:h-14 xl:h-16 text-xs md:text-sm xl:text-base font-bold">
              Add to Cart - $299
            </Button>
            <Button variant="outline" className="w-full h-10 md:h-12 xl:h-14 text-xs md:text-sm xl:text-base font-semibold">
              Save Configuration
            </Button>
          </div>
        </div>
      </div>

      
    </div>
  )
}
