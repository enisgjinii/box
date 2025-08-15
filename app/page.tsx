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
    <div className="flex flex-col lg:flex-row h-screen bg-background">
      <div className="w-full lg:w-[30%] border-b lg:border-b-0 lg:border-r border-border bg-card overflow-y-auto">
        <div className="p-3 lg:p-4 border-b border-border">
          <h1 className="text-lg lg:text-xl font-bold text-center">Boxing Glove Customizer</h1>
          <p className="text-xs lg:text-sm text-muted-foreground text-center mt-1">Spartacus Boxing</p>
        </div>

        <div className="p-2 lg:p-3">
          <Tabs defaultValue="leather" className="w-full">
            <TabsList className="grid w-full grid-cols-5 mb-3 lg:mb-4 gap-1">
              <TabsTrigger value="leather" className="p-1.5 lg:p-2 text-xs">
                <Palette className="w-3 h-3" />
              </TabsTrigger>
              <TabsTrigger value="laces" className="p-1.5 lg:p-2 text-xs">
                <Layers className="w-3 h-3" />
              </TabsTrigger>
              <TabsTrigger value="logo" className="p-1.5 lg:p-2 text-xs">
                <ImageIcon className="w-3 h-3" />
              </TabsTrigger>
              <TabsTrigger value="lighting" className="p-1.5 lg:p-2 text-xs">
                <Lightbulb className="w-3 h-3" />
              </TabsTrigger>
              <TabsTrigger value="upload" className="p-1.5 lg:p-2 text-xs">
                <Upload className="w-3 h-3" />
              </TabsTrigger>
            </TabsList>

            <TabsContent value="leather" className="space-y-2 lg:space-y-3">
              <Card className="p-2 lg:p-3">
                <h3 className="font-semibold mb-3 text-sm">Leather Color</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
                  {leatherColors.map((leather) => (
                    <Button
                      key={leather.color}
                      variant={customization.leatherColor === leather.color ? "default" : "outline"}
                      className="h-8 p-1 text-xs"
                      style={{
                        backgroundColor: customization.leatherColor === leather.color ? leather.color : "transparent",
                        borderColor: leather.color,
                        color: customization.leatherColor === leather.color ? "white" : "inherit",
                      }}
                                             onClick={() => handleLeatherColorChange(leather.color)}
                    >
                      {leather.name}
                    </Button>
                  ))}
                </div>
                <div>
                  <Label className="text-xs">Custom Color</Label>
                  <Input
                    type="color"
                    value={customization.leatherColor}
                                         onChange={(e) => handleLeatherColorChange(e.target.value)}
                    className="mt-1 h-8"
                  />
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="laces" className="space-y-2 lg:space-y-3">
              <Card className="p-2 lg:p-3">
                <h3 className="font-semibold mb-3 text-sm">Lace Color</h3>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  {laceColors.map((lace) => (
                    <Button
                      key={lace.color}
                      variant={customization.laceColor === lace.color ? "default" : "outline"}
                      className="h-8 p-1 text-xs"
                      style={{
                        backgroundColor: customization.laceColor === lace.color ? lace.color : "transparent",
                        borderColor: lace.color,
                        color:
                          customization.laceColor === lace.color
                            ? lace.color === "#000000"
                              ? "white"
                              : "black"
                            : "inherit",
                      }}
                                             onClick={() => handleLaceColorChange(lace.color)}
                    >
                      {lace.name}
                    </Button>
                  ))}
                </div>
                <div>
                  <Label className="text-xs">Custom Color</Label>
                  <Input
                    type="color"
                    value={customization.laceColor}
                                         onChange={(e) => handleLaceColorChange(e.target.value)}
                    className="mt-1 h-8"
                  />
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="logo" className="space-y-2 lg:space-y-3">
              <Card className="p-2 lg:p-3">
                <h3 className="font-semibold mb-3 text-sm">Logo & Branding</h3>
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs">Logo Text</Label>
                    <Input
                      value={customization.logoText}
                                             onChange={(e) => handleLogoTextChange(e.target.value)}
                      className="mt-1 h-8 text-xs"
                      placeholder="Enter logo text"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Logo Color</Label>
                    <Input
                      type="color"
                      value={customization.logoColor}
                                             onChange={(e) => handleLogoColorChange(e.target.value)}
                      className="mt-1 h-8"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Logo Size: {customization.logoScale.toFixed(1)}</Label>
                    <Slider
                      value={[customization.logoScale]}
                                             onValueChange={([value]) => handleLogoScaleChange(value)}
                      max={2}
                      min={0.5}
                      step={0.1}
                      className="mt-1"
                    />
                  </div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="lighting" className="space-y-2 lg:space-y-3">
              <Card className="p-2 lg:p-3">
                <h3 className="font-semibold mb-3 text-sm">Lighting & Environment</h3>
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs">Light Intensity: {lightIntensity[0].toFixed(1)}</Label>
                    <Slider
                      value={lightIntensity}
                      onValueChange={setLightIntensity}
                      max={3}
                      min={0.1}
                      step={0.1}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Environment</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1 mt-1">
                      {environments.map((env) => (
                        <Button
                          key={env.value}
                          variant={environment === env.value ? "default" : "outline"}
                          onClick={() => setEnvironment(env.value)}
                          className="justify-start h-7 text-xs"
                        >
                          {env.name}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="upload" className="space-y-2 lg:space-y-3">
              <Card className="p-2 lg:p-3">
                <h3 className="font-semibold mb-3 text-sm">Upload Model</h3>
                <div className="space-y-3">
                  <Button onClick={() => fileInputRef.current?.click()} className="w-full h-8 text-xs">
                    <Upload className="w-3 h-3 mr-1" />
                    Upload Glove Model
                  </Button>
                  <Input
                    type="file"
                    accept=".glb,.gltf"
                    onChange={handleFileUpload}
                    ref={fileInputRef}
                    className="hidden"
                  />
                  <div className="text-xs text-muted-foreground">Supported: .glb, .gltf</div>
                </div>
              </Card>

              {meshes.length > 0 && (
                <Card className="p-2 lg:p-3">
                  <h3 className="font-semibold mb-3 text-sm">Model Parts</h3>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                                       {meshes.map((mesh, index) => (
                     <div
                       key={index}
                       className="border rounded p-2 text-xs border-border"
                     >
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{mesh.name}</span>
                          <div className={`w-2 h-2 rounded-full ${mesh.visible ? "bg-green-500" : "bg-red-500"}`} />
                        </div>
                        <div className="text-muted-foreground mt-1">{mesh.vertices.toLocaleString()} vertices</div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </TabsContent>
          </Tabs>

          <div className="mt-3 lg:mt-4 space-y-2">
            <Button className="w-full h-8 text-xs bg-primary">Add to Cart - $299</Button>
            <Button variant="outline" className="w-full h-7 text-xs bg-transparent">
              Save Configuration
            </Button>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-[70%] relative h-[60vh] lg:h-full">
        <Canvas
          camera={{
            position: [3, 2, 4],
            fov: 45,
            near: 0.1,
            far: 1000,
          }}
          className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800"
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

                 <div className="absolute top-2 right-2 lg:top-4 lg:right-4 bg-card/90 backdrop-blur-sm rounded-lg p-2 lg:p-3 text-xs lg:text-sm border">
           <div className="text-muted-foreground">Boxing Glove Customizer</div>
           <div className="font-medium">{customization.logoText}</div>
           {meshes.length > 0 && <div className="text-muted-foreground mt-1 text-xs">{meshes.length} components</div>}
         </div>

                 <div className="absolute bottom-2 left-2 lg:bottom-4 lg:left-4 bg-card/90 backdrop-blur-sm rounded-lg p-2 lg:p-3 text-xs border">
           <div className="font-medium mb-1">Controls:</div>
           <div className="text-muted-foreground space-y-1">
             <div>• Drag to rotate</div>
             <div>• Scroll to zoom</div>
           </div>
         </div>
      </div>
    </div>
  )
}
