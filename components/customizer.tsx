import { useState, useRef, useEffect, useMemo, useCallback } from "react"
import { Canvas, useThree } from "@react-three/fiber"
import { OrbitControls, Environment, useGLTF, Preload } from "@react-three/drei"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"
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

export function Customizer({ preset }: { preset: string | null }) {
  const [customization, setCustomization] = useState<GloveCustomization>({
    leatherColor: "#000000",
    laceColor: "#ffffff",
    logoColor: "#ffffff",
    logoText: "",
    logoPosition: { x: 0, y: 0, z: 0 },
    logoScale: 1,
  });

  // Initialize customization based on preset
  useEffect(() => {
    if (preset === 'black-and-white') {
      setCustomization(prev => ({
        ...prev,
        leatherColor: "#000000",
        laceColor: "#ffffff",
      }));
    } else if (preset === 'leaders-theme') {
      setCustomization(prev => ({
        ...prev,
        leatherColor: "#000000",
        laceColor: "#ff0000",
      }));
    }
  }, [preset]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr,400px] gap-8">
      <div className="relative aspect-square bg-muted/30 rounded-lg overflow-hidden">
        <Canvas>
          <Model
            url="/assets/3d/lead-series-lace-up-x1.5b8af14d.glb"
            customization={customization}
            onMeshesLoaded={(meshes) => console.log('Meshes loaded:', meshes)}
          />
          <Environment preset="studio" />
          <OrbitControls />
        </Canvas>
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
            <div className="space-y-2">
              <Label>Leather Color</Label>
              <Input
                type="color"
                value={customization.leatherColor}
                onChange={(e) =>
                  setCustomization((prev) => ({
                    ...prev,
                    leatherColor: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Lace Color</Label>
              <Input
                type="color"
                value={customization.laceColor}
                onChange={(e) =>
                  setCustomization((prev) => ({
                    ...prev,
                    laceColor: e.target.value,
                  }))
                }
              />
            </div>
          </TabsContent>

          <TabsContent value="logo" className="space-y-4">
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
              />
            </div>
            <div className="space-y-2">
              <Label>Logo Scale</Label>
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
          </TabsContent>
        </Tabs>

        <Button className="w-full" size="lg">
          <Upload className="mr-2" />
          Save Design
        </Button>
      </div>
    </div>
  );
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
  const [selectedPosition, setSelectedPosition] = useState<string | null>(null)
  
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
        if (meshName.includes("leather") || meshName.includes("body")) {
          child.material.color.set(materialUpdates.leatherColor)
        } else if (meshName.includes("lace") || meshName.includes("string")) {
          child.material.color.set(materialUpdates.laceColor)
        }

        meshes.push({
          name: child.name,
          type: child.type,
          vertices: child.geometry.attributes.position.count,
          faces: child.geometry.index ? child.geometry.index.count / 3 : 0,
          material: child.material.type,
          visible: child.visible,
          object: child,
        })
      }
    })

    onMeshesLoaded(meshes)
  }, [scene, materialUpdates, onMeshesLoaded])

  return <primitive object={scene} ref={modelRef} />;
}
