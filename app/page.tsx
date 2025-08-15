"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Canvas, useThree } from "@react-three/fiber"
import { OrbitControls, Environment, useGLTF } from "@react-three/drei"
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
  hoveredMesh,
  onMeshHover,
}: {
  url: string
  customization: GloveCustomization
  onMeshesLoaded: (meshes: MeshInfo[]) => void
  hoveredMesh: string | null
  onMeshHover: (meshName: string | null) => void
}) {
  const { scene } = useGLTF(url)
  const originalMaterialsRef = useRef<Map<string, THREE.Material>>(new Map())
  const modelRef = useRef<THREE.Group>()
  const { camera, size } = useThree()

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
          child.material.color.set(customization.leatherColor)
        } else if (meshName.includes("lace") || meshName.includes("string")) {
          child.material.color.set(customization.laceColor)
        } else if (meshName.includes("logo") || meshName.includes("brand")) {
          child.material.color.set(customization.logoColor)
        } else {
          child.material.color.set(customization.leatherColor)
        }

        if (hoveredMesh === child.name) {
          child.material.emissive.set(0x444444)
        } else {
          child.material.emissive.set(0x000000)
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
  }, [scene, customization, hoveredMesh, onMeshesLoaded])

  const { gl } = useThree()
  const raycaster = new THREE.Raycaster()
  const mouse = new THREE.Vector2()

  const handlePointerMove = (event: any) => {
    const rect = gl.domElement.getBoundingClientRect()
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

    raycaster.setFromCamera(mouse, camera)
    const intersects = raycaster.intersectObject(scene, true)

    if (intersects.length > 0) {
      const intersectedObject = intersects[0].object as THREE.Mesh
      onMeshHover(intersectedObject.name)
    } else {
      onMeshHover(null)
    }
  }

  return (
    <group ref={modelRef}>
      <primitive object={scene} onPointerMove={handlePointerMove} onPointerLeave={() => onMeshHover(null)} />
    </group>
  )
}

export default function BoxingGloveCustomizer() {
  const [modelUrl, setModelUrl] = useState("/assets/3d/lead-series-lace-up-x1.5b8af14d.glb")
  const [meshes, setMeshes] = useState<MeshInfo[]>([])
  const [hoveredMesh, setHoveredMesh] = useState<string | null>(null)
  const [lightIntensity, setLightIntensity] = useState([1.2])
  const [environment, setEnvironment] = useState("studio")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [customization, setCustomization] = useState<GloveCustomization>({
    leatherColor: "#8B4513",
    laceColor: "#000000",
    logoColor: "#FFD700",
    logoText: "SPARTACUS",
    logoPosition: { x: 0, y: 0.5, z: 0.8 },
    logoScale: 1,
  })

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const url = URL.createObjectURL(file)
      setModelUrl(url)
    }
  }

  const handleMeshesLoaded = (loadedMeshes: MeshInfo[]) => {
    setMeshes(loadedMeshes)
  }

  const handleMeshHover = (meshName: string | null) => {
    setHoveredMesh(meshName)
  }

  const environments = [
    { name: "Studio", value: "studio" },
    { name: "Gym", value: "warehouse" },
    { name: "Ring", value: "night" },
    { name: "Sunset", value: "sunset" },
    { name: "Professional", value: "lobby" },
  ]

  const leatherColors = [
    { name: "Classic Brown", color: "#8B4513" },
    { name: "Black", color: "#1a1a1a" },
    { name: "Red", color: "#DC143C" },
    { name: "Blue", color: "#1E3A8A" },
    { name: "White", color: "#F8F8FF" },
    { name: "Gold", color: "#DAA520" },
  ]

  const laceColors = [
    { name: "Black", color: "#000000" },
    { name: "White", color: "#FFFFFF" },
    { name: "Red", color: "#FF0000" },
    { name: "Gold", color: "#FFD700" },
  ]

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-background">
      <div className="w-full lg:w-[30%] border-b lg:border-b-0 lg:border-r border-border bg-card overflow-y-auto">
        <div className="p-4 border-b border-border">
          <h1 className="text-xl font-bold text-center">Boxing Glove Customizer</h1>
          <p className="text-sm text-muted-foreground text-center mt-1">Spartacus Boxing</p>
        </div>

        <div className="p-3">
          <Tabs defaultValue="leather" className="w-full">
            <TabsList className="grid w-full grid-cols-5 mb-4 gap-1">
              <TabsTrigger value="leather" className="p-2 text-xs">
                <Palette className="w-3 h-3" />
              </TabsTrigger>
              <TabsTrigger value="laces" className="p-2 text-xs">
                <Layers className="w-3 h-3" />
              </TabsTrigger>
              <TabsTrigger value="logo" className="p-2 text-xs">
                <ImageIcon className="w-3 h-3" />
              </TabsTrigger>
              <TabsTrigger value="lighting" className="p-2 text-xs">
                <Lightbulb className="w-3 h-3" />
              </TabsTrigger>
              <TabsTrigger value="upload" className="p-2 text-xs">
                <Upload className="w-3 h-3" />
              </TabsTrigger>
            </TabsList>

            <TabsContent value="leather" className="space-y-3">
              <Card className="p-3">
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
                      onClick={() => setCustomization((prev) => ({ ...prev, leatherColor: leather.color }))}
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
                    onChange={(e) => setCustomization((prev) => ({ ...prev, leatherColor: e.target.value }))}
                    className="mt-1 h-8"
                  />
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="laces" className="space-y-3">
              <Card className="p-3">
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
                      onClick={() => setCustomization((prev) => ({ ...prev, laceColor: lace.color }))}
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
                    onChange={(e) => setCustomization((prev) => ({ ...prev, laceColor: e.target.value }))}
                    className="mt-1 h-8"
                  />
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="logo" className="space-y-3">
              <Card className="p-3">
                <h3 className="font-semibold mb-3 text-sm">Logo & Branding</h3>
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs">Logo Text</Label>
                    <Input
                      value={customization.logoText}
                      onChange={(e) => setCustomization((prev) => ({ ...prev, logoText: e.target.value }))}
                      className="mt-1 h-8 text-xs"
                      placeholder="Enter logo text"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Logo Color</Label>
                    <Input
                      type="color"
                      value={customization.logoColor}
                      onChange={(e) => setCustomization((prev) => ({ ...prev, logoColor: e.target.value }))}
                      className="mt-1 h-8"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Logo Size: {customization.logoScale.toFixed(1)}</Label>
                    <Slider
                      value={[customization.logoScale]}
                      onValueChange={([value]) => setCustomization((prev) => ({ ...prev, logoScale: value }))}
                      max={2}
                      min={0.5}
                      step={0.1}
                      className="mt-1"
                    />
                  </div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="lighting" className="space-y-3">
              <Card className="p-3">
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
                    <div className="grid grid-cols-1 gap-1 mt-1">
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

            <TabsContent value="upload" className="space-y-3">
              <Card className="p-3">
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
                <Card className="p-3">
                  <h3 className="font-semibold mb-3 text-sm">Model Parts</h3>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {meshes.map((mesh, index) => (
                      <div
                        key={index}
                        className={`border rounded p-2 text-xs transition-colors ${
                          hoveredMesh === mesh.name ? "bg-primary/10 border-primary" : "border-border"
                        }`}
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

          <div className="mt-4 space-y-2">
            <Button className="w-full h-8 text-xs bg-primary">Add to Cart - $299</Button>
            <Button variant="outline" className="w-full h-7 text-xs bg-transparent">
              Save Configuration
            </Button>
          </div>
        </div>
      </div>

      <div className="w-[70%] relative">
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
        >
          <ambientLight intensity={lightIntensity[0] * 0.4} />
          <directionalLight position={[10, 10, 5]} intensity={lightIntensity[0]} />
          <directionalLight position={[-10, -10, -5]} intensity={lightIntensity[0] * 0.3} />
          <Environment preset={environment as any} />

          <Model
            url={modelUrl}
            customization={customization}
            onMeshesLoaded={handleMeshesLoaded}
            hoveredMesh={hoveredMesh}
            onMeshHover={handleMeshHover}
          />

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
        </Canvas>

        <div className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-lg p-3 text-sm border">
          <div className="text-muted-foreground">Boxing Glove Customizer</div>
          <div className="font-medium">{customization.logoText}</div>
          {hoveredMesh && <div className="text-primary mt-2 text-xs">Hovering: {hoveredMesh}</div>}
          {meshes.length > 0 && <div className="text-muted-foreground mt-1 text-xs">{meshes.length} components</div>}
        </div>

        <div className="absolute bottom-4 left-4 bg-card/90 backdrop-blur-sm rounded-lg p-3 text-xs border">
          <div className="font-medium mb-1">Controls:</div>
          <div className="text-muted-foreground space-y-1">
            <div>• Drag to rotate</div>
            <div>• Scroll to zoom</div>
            <div>• Hover parts to highlight</div>
          </div>
        </div>
      </div>
    </div>
  )
}
