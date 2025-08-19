import { useState, useRef, useEffect, useMemo, useCallback } from "react"
import { Canvas, useThree } from "@react-three/fiber"
import { OrbitControls, Environment, useGLTF, Preload } from "@react-three/drei"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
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
  blackColor: string
  p4Color: string
  wristBackColor: string
  tstripColor: string
  palmColor: string
  connectColor: string
  thumbinColor: string
  thumboutColor: string
  pipingColor: string
  laceColor: string
  p3Color: string
  p6Color: string
  p1Color: string
  p5Color: string
  palmbackColor: string
  stitchesColor: string
  logoColor: string
  logoText: string
  logoPosition: { x: number; y: number; z: number }
  logoScale: number
  palmbackSignatureEnabled: boolean
}

export function Customizer({ preset, selectedSignature }: { preset: string | null; selectedSignature?: string }) {
  const [customization, setCustomization] = useState<GloveCustomization>({
    blackColor: "#ffffff",
    p4Color: "#ffffff",
    wristBackColor: "#ffffff",
    tstripColor: "#ffffff",
    palmColor: "#ffffff",
    connectColor: "#ffffff",
    thumbinColor: "#ffffff",
    thumboutColor: "#ffffff",
    pipingColor: "#ffffff",
    laceColor: "#ffffff",
    p3Color: "#ffffff",
    p6Color: "#ffffff",
    p1Color: "#ffffff",
    p5Color: "#ffffff",
    palmbackColor: "#ffffff",
    stitchesColor: "#ffffff",
    logoColor: "#ffffff",
    logoText: "",
    logoPosition: { x: 0, y: 0, z: 0 },
    logoScale: 1,
    palmbackSignatureEnabled: false,
  });

  const [activeColor, setActiveColor] = useState<string | null>(null);

  // Initialize customization based on preset
  useEffect(() => {
    if (preset === 'black-and-white') {
      setCustomization(prev => ({
        ...prev,
        blackColor: "#000000",
        p4Color: "#000000",
        wristBackColor: "#000000",
        tstripColor: "#000000",
        palmColor: "#000000",
        connectColor: "#000000",
        thumbinColor: "#000000",
        thumboutColor: "#000000",
        pipingColor: "#000000",
        laceColor: "#ffffff",
        p3Color: "#000000",
        p6Color: "#000000",
        p1Color: "#000000",
        p5Color: "#000000",
        palmbackColor: "#000000",
        stitchesColor: "#000000",
        palmbackSignatureEnabled: false,
      }));
    } else if (preset === 'leaders-theme') {
      setCustomization(prev => ({
        ...prev,
        blackColor: "#000000",
        p4Color: "#000000",
        wristBackColor: "#000000",
        tstripColor: "#000000",
        palmColor: "#000000",
        connectColor: "#000000",
        thumbinColor: "#000000",
        thumboutColor: "#000000",
        pipingColor: "#000000",
        laceColor: "#ff0000",
        p3Color: "#000000",
        p6Color: "#000000",
        p1Color: "#000000",
        p5Color: "#000000",
        palmbackColor: "#000000",
        stitchesColor: "#000000",
        palmbackSignatureEnabled: false,
      }));
    } else {
      // Default to all white when no preset is selected
      setCustomization(prev => ({
        ...prev,
        blackColor: "#ffffff",
        p4Color: "#ffffff",
        wristBackColor: "#ffffff",
        tstripColor: "#ffffff",
        palmColor: "#ffffff",
        connectColor: "#ffffff",
        thumbinColor: "#ffffff",
        thumboutColor: "#ffffff",
        pipingColor: "#ffffff",
        laceColor: "#ffffff",
        p3Color: "#ffffff",
        p6Color: "#ffffff",
        p1Color: "#ffffff",
        p5Color: "#ffffff",
        palmbackColor: "#ffffff",
        stitchesColor: "#ffffff",
        palmbackSignatureEnabled: false,
      }));
    }
  }, [preset]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr,400px] gap-8">
      <div className="relative aspect-square bg-muted/30 rounded-lg overflow-hidden">
        <Canvas>
                     <Model
             url="/assets/3d/lead-series-lace-up-x3.c92e93fd.glb"
             customization={customization}
             onMeshesLoaded={(meshes) => {
               console.log('Meshes loaded:', meshes);
               console.log('Available mesh names:', meshes.map(m => m.name));
             }}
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
              <Label className={activeColor === 'black' ? 'text-blue-600 font-semibold' : ''}>
                Black {activeColor === 'black' && '✓'}
              </Label>
              <Input
                type="color"
                value={customization.blackColor}
                onChange={(e) => {
                  setCustomization((prev) => ({
                    ...prev,
                    blackColor: e.target.value,
                  }));
                  setActiveColor('black');
                }}
                onFocus={() => setActiveColor('black')}
              />
            </div>
            <div className="space-y-2">
              <Label>P4</Label>
              <Input
                type="color"
                value={customization.p4Color}
                onChange={(e) =>
                  setCustomization((prev) => ({
                    ...prev,
                    p4Color: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label className={activeColor === 'wristback' ? 'text-blue-600 font-semibold' : ''}>
                Wrist Back {activeColor === 'wristback' && '✓'}
              </Label>
              <Input
                type="color"
                value={customization.wristBackColor}
                onChange={(e) => {
                  setCustomization((prev) => ({
                    ...prev,
                    wristBackColor: e.target.value,
                  }));
                  setActiveColor('wristback');
                }}
                onFocus={() => setActiveColor('wristback')}
              />
            </div>
            <div className="space-y-2">
              <Label>T-Strip</Label>
              <Input
                type="color"
                value={customization.tstripColor}
                onChange={(e) =>
                  setCustomization((prev) => ({
                    ...prev,
                    tstripColor: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Palm</Label>
              <Input
                type="color"
                value={customization.palmColor}
                onChange={(e) =>
                  setCustomization((prev) => ({
                    ...prev,
                    palmColor: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Connect</Label>
              <Input
                type="color"
                value={customization.connectColor}
                onChange={(e) =>
                  setCustomization((prev) => ({
                    ...prev,
                    connectColor: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Thumb In</Label>
              <Input
                type="color"
                value={customization.thumbinColor}
                onChange={(e) =>
                  setCustomization((prev) => ({
                    ...prev,
                    thumbinColor: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Thumb Out</Label>
              <Input
                type="color"
                value={customization.thumboutColor}
                onChange={(e) =>
                  setCustomization((prev) => ({
                    ...prev,
                    thumboutColor: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Piping</Label>
              <Input
                type="color"
                value={customization.pipingColor}
                onChange={(e) =>
                  setCustomization((prev) => ({
                    ...prev,
                    pipingColor: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label className={activeColor === 'lace' ? 'text-blue-600 font-semibold' : ''}>
                Lace {activeColor === 'lace' && '✓'}
              </Label>
              <Input
                type="color"
                value={customization.laceColor}
                onChange={(e) => {
                  setCustomization((prev) => ({
                    ...prev,
                    laceColor: e.target.value,
                  }));
                  setActiveColor('lace');
                }}
                onFocus={() => setActiveColor('lace')}
              />
            </div>
            <div className="space-y-2">
              <Label>P3</Label>
              <Input
                type="color"
                value={customization.p3Color}
                onChange={(e) =>
                  setCustomization((prev) => ({
                    ...prev,
                    p3Color: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>P6</Label>
              <Input
                type="color"
                value={customization.p6Color}
                onChange={(e) =>
                  setCustomization((prev) => ({
                    ...prev,
                    p6Color: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label className={activeColor === 'p1' ? 'text-blue-600 font-semibold' : ''}>
                P1 {activeColor === 'p1' && '✓'}
              </Label>
              <Input
                type="color"
                value={customization.p1Color}
                onChange={(e) => {
                  setCustomization((prev) => ({
                    ...prev,
                    p1Color: e.target.value,
                  }));
                  setActiveColor('p1');
                }}
                onFocus={() => setActiveColor('p1')}
              />
            </div>
            <div className="space-y-2">
              <Label>P5</Label>
              <Input
                type="color"
                value={customization.p5Color}
                onChange={(e) =>
                  setCustomization((prev) => ({
                    ...prev,
                    p5Color: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label className={activeColor === 'palmback' ? 'text-blue-600 font-semibold' : ''}>
                Palm Back {activeColor === 'palmback' && '✓'}
              </Label>
              <Input
                type="color"
                value={customization.palmbackColor}
                onChange={(e) => {
                  setCustomization((prev) => ({
                    ...prev,
                    palmbackColor: e.target.value,
                  }));
                  setActiveColor('palmback');
                }}
                onFocus={() => setActiveColor('palmback')}
              />
            </div>
            
                         {/* Palm Back Signature Toggle - Only show when Palmback Sig is selected */}
             {selectedSignature === 'palmback-sig' && (
               <div className="space-y-4 p-4 bg-gray-50 rounded-lg border">
                 <div className="flex items-center justify-between">
                   <div className="flex items-center space-x-3">
                     <img 
                       src="/assets/thumbnails/glove-palmback-sig.41f25fa3.png" 
                       alt="Palm Back Signature" 
                       className="w-12 h-12 object-cover rounded border"
                     />
                     <div>
                       <Label className="text-sm font-medium">Palm Back Signature</Label>
                       <p className="text-xs text-gray-500">Enable signature on palm back</p>
                     </div>
                   </div>
                   <Switch
                     checked={customization.palmbackSignatureEnabled}
                     onCheckedChange={(checked) => {
                       setCustomization((prev) => ({
                         ...prev,
                         palmbackSignatureEnabled: checked,
                       }));
                     }}
                   />
                 </div>
               </div>
             )}
            <div className="space-y-2">
              <Label>Stitches</Label>
              <Input
                type="color"
                value={customization.stitchesColor}
                onChange={(e) =>
                  setCustomization((prev) => ({
                    ...prev,
                    stitchesColor: e.target.value,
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
  const modelRef = useRef<THREE.Group>(null)
  const { camera } = useThree()
  const [selectedPosition, setSelectedPosition] = useState<string | null>(null)
  
  const materialUpdates = useMemo(() => ({
    blackColor: customization.blackColor,
    p4Color: customization.p4Color,
    wristBackColor: customization.wristBackColor,
    tstripColor: customization.tstripColor,
    palmColor: customization.palmColor,
    connectColor: customization.connectColor,
    thumbinColor: customization.thumbinColor,
    thumboutColor: customization.thumboutColor,
    pipingColor: customization.pipingColor,
    laceColor: customization.laceColor,
    p3Color: customization.p3Color,
    p6Color: customization.p6Color,
    p1Color: customization.p1Color,
    p5Color: customization.p5Color,
    palmbackColor: customization.palmbackColor,
    stitchesColor: customization.stitchesColor,
    logoColor: customization.logoColor,
    palmbackSignatureEnabled: customization.palmbackSignatureEnabled,
  }), [
    customization.blackColor,
    customization.p4Color,
    customization.wristBackColor,
    customization.tstripColor,
    customization.palmColor,
    customization.connectColor,
    customization.thumbinColor,
    customization.thumboutColor,
    customization.pipingColor,
    customization.laceColor,
    customization.p3Color,
    customization.p6Color,
    customization.p1Color,
    customization.p5Color,
    customization.palmbackColor,
    customization.stitchesColor,
    customization.logoColor,
    customization.palmbackSignatureEnabled,
  ])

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

    scene.traverse((child: THREE.Object3D) => {
      if (child.isMesh) {
        if (!originalMaterialsRef.current.has(child.name)) {
          originalMaterialsRef.current.set(child.name, child.material.clone())
        }

        const meshName = child.name.toLowerCase()
        console.log('Processing mesh:', child.name, 'lowercase:', meshName)
        
        // Create a mapping object for cleaner code
        const colorMapping: { [key: string]: string } = {
          'black': materialUpdates.blackColor,
          'p4': materialUpdates.p4Color,
          'wristback': materialUpdates.wristBackColor,
          'tstrip': materialUpdates.tstripColor,
          'palm': materialUpdates.palmColor,
          'connect': materialUpdates.connectColor,
          'thumbin': materialUpdates.thumbinColor,
          'thumbout': materialUpdates.thumboutColor,
          'piping': materialUpdates.pipingColor,
          'lace': materialUpdates.laceColor,
          'p3': materialUpdates.p3Color,
          'p6': materialUpdates.p6Color,
          'p1': materialUpdates.p1Color,
          'p5': materialUpdates.p5Color,
          'palmback': materialUpdates.palmbackColor,
          'stitches': materialUpdates.stitchesColor,
        }

        // Handle palmback signature visibility
        if (meshName.includes('palmback') && meshName.includes('sig')) {
          child.visible = materialUpdates.palmbackSignatureEnabled
          console.log(`Setting palmback signature visibility: ${materialUpdates.palmbackSignatureEnabled}`)
        }
        
        // Apply color if mesh name matches
        if (colorMapping[meshName]) {
          console.log(`Applying color ${colorMapping[meshName]} to mesh ${meshName}`)
          child.material.color.set(colorMapping[meshName])
        } else {
          console.log(`No color mapping found for mesh: ${meshName}`)
          // Default to white for unmapped meshes
          child.material.color.set('#ffffff')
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
