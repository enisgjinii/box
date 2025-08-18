"use client"

import type React from "react"

import { useState, useRef, useEffect, useMemo, useCallback, Suspense } from "react"
import { Canvas, useThree } from "@react-three/fiber"
import { OrbitControls, Environment, useGLTF, Preload } from "@react-three/drei"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { PresetSelector } from "@/components/preset-selector"
import { Upload, Palette, Lightbulb, Layers, ImageIcon, Loader2, RotateCcw, Camera, ShoppingCart, Download, X, ZoomIn, ZoomOut, RefreshCw, Sun, Moon, Monitor, ChevronDown } from "lucide-react"
import * as THREE from "three"

// Theme types
type Theme = 'light' | 'dark' | 'system'

// Custom hook to access renderer and expose it via ref
function useRendererRef(rendererRef: React.MutableRefObject<THREE.WebGLRenderer | null>) {
  const { gl } = useThree()

  useEffect(() => {
    rendererRef.current = gl
  }, [gl, rendererRef])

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
  materialType: 'plain' | 'metallic' | 'matte' | 'fluorescent'
  palmbackSignatureEnabled: boolean
  palmSignatureEnabled: boolean
  thumbSignatureEnabled: boolean
  wristSignatureEnabled: boolean
}

interface Screenshot {
  id: string
  dataUrl: string
  timestamp: Date
  name: string
}

// Advanced Screenshot Preview Component
function ScreenshotPreview({
  screenshots,
  onDelete,
  onDownload,
  onClear
}: {
  screenshots: Screenshot[]
  onDelete: (id: string) => void
  onDownload: (screenshot: Screenshot) => void
  onClear: () => void
}) {
  const [selectedScreenshot, setSelectedScreenshot] = useState<Screenshot | null>(null)
  const [zoom, setZoom] = useState(1)

  const handleDownload = (screenshot: Screenshot) => {
    const link = document.createElement('a')
    link.download = `${screenshot.name}.png`
    link.href = screenshot.dataUrl
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleDownloadAll = () => {
    screenshots.forEach((screenshot, index) => {
      setTimeout(() => {
        const link = document.createElement('a')
        link.download = `${screenshot.name}_${index + 1}.png`
        link.href = screenshot.dataUrl
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }, index * 100)
    })
  }

  return (
    <div className="space-y-4">
      {/* Screenshot Grid */}
      <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
        {screenshots.map((screenshot) => (
          <div
            key={screenshot.id}
            className="relative group cursor-pointer border-2 border-gray-200 rounded-lg overflow-hidden hover:border-blue-500 transition-all"
            onClick={() => setSelectedScreenshot(screenshot)}
          >
            <img
              src={screenshot.dataUrl}
              alt={screenshot.name}
              className="w-full h-24 object-cover"
            />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-6 w-6 p-0"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDownload(screenshot)
                  }}
                >
                  <Download className="w-3 h-3" />
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  className="h-6 w-6 p-0"
                  onClick={(e) => {
                    e.stopPropagation()
                    onDelete(screenshot.id)
                  }}
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={handleDownloadAll}
          disabled={screenshots.length === 0}
          className="flex-1"
        >
          <Download className="w-3 h-3 mr-1" />
          Download All
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={onClear}
          disabled={screenshots.length === 0}
        >
          <X className="w-3 h-3" />
        </Button>
      </div>

      {/* Full Preview Modal */}
      {selectedScreenshot && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-semibold">{selectedScreenshot.name}</h3>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setZoom(Math.max(0.5, zoom - 0.25))}
                >
                  <ZoomOut className="w-4 h-4" />
                </Button>
                <span className="text-sm text-gray-600">{Math.round(zoom * 100)}%</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setZoom(Math.min(3, zoom + 0.25))}
                >
                  <ZoomIn className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setZoom(1)}
                >
                  <RefreshCw className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDownload(selectedScreenshot)}
                >
                  <Download className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedScreenshot(null)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="overflow-auto p-4">
              <img
                src={selectedScreenshot.dataUrl}
                alt={selectedScreenshot.name}
                style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}
                className="transition-transform"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function HomePage() {
  const [selectedPreset, setSelectedPreset] = useState<string | undefined>(undefined);
  const [step, setStep] = useState<'preset' | 'loading' | 'customize'>('preset');

  const handlePresetSelect = (preset: any) => {
    setSelectedPreset(preset.id);
    setStep('loading');
    // Simulate loading time for 3D model preparation
    setTimeout(() => setStep('customize'), 2000);
  };

  if (step === 'preset') {
    return <PresetSelector onSelect={handlePresetSelect} selectedId={selectedPreset} />;
  }

  if (step === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-6">
          <img 
            src="/spartacus-logo.png" 
            alt="Spartacus Boxing" 
            className="h-48 w-48 animate-pulse mx-auto"
          />
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-gray-800">Preparing Your Customizer</h2>
            <p className="text-gray-600 max-w-md mx-auto">
              Loading 3D model and customization tools...
            </p>
          </div>
          <div className="flex items-center justify-center space-x-2">
            <div className="w-2 h-2 bg-red-600 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-red-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-red-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <CustomizerView preset={selectedPreset} onBack={() => setStep('preset')} />
    </div>
  );
}

// Color name mapping
const COLOR_NAMES: { [key: string]: string } = {
  '#0e3f99': 'Blue',
  '#45b4af': 'Tiffany Blue',
  '#1e877f': 'Teal Blue',
  '#4696d2': 'Sky Blue',
  '#b82815': 'Red',
  '#84211a': 'Ruby Red',
  '#ffffff': 'White',
  '#aaaaaa': 'Silver',
  '#111111': 'Black',
  '#005079': 'Navy',
  '#c14a04': 'Orange',
  '#4c1682': 'Purple',
  '#bd99b4': 'Light Purple',
  '#55645d': 'Dark Gray',
  '#8b9395': 'Light Gray',
  '#0e234c': 'Deep Blue',
  '#1a285d': 'Admiral Blue',
  '#1e293c': 'Space Blue',
  '#27383b': 'Blue Gray',
  '#4f0000': 'Dark Maroon',
  '#9c862c': 'Gold',
  '#dcab07': 'Yellow',
  '#becb18': 'Neon Yellow',
  '#3d532d': 'Clover',
  '#67492f': 'Brown',
  '#0d6e0f': 'Green',
  '#6fcc15': 'Lime Green',
  '#184226': 'Forest Green',
  '#2c694c': 'Olive Green',
  '#41471f': 'Army Green',
  '#f33f6e': 'Hot Pink',
  '#c87b81': 'Rose Pink',
  '#321b1a': 'Dark Brown',
  '#552624': 'Mahogany',
  '#cfcb99': 'Cream'
}

// Material configurations for different types
const MATERIAL_CONFIGS = {
  plain: {
    roughness: 0.8,
    metalness: 0.0,
    envMapIntensity: 0.5,
    clearcoat: 0.0,
    clearcoatRoughness: 0.0,
    emissive: '#000000',
    emissiveIntensity: 0.0,
    colors: {
      primary: ['#0e3f99', '#45b4af', '#1e877f', '#4696d2', '#b82815', '#84211a', '#ffffff', '#aaaaaa', '#111111', '#005079', '#c14a04', '#4c1682', '#bd99b4', '#55645d', '#8b9395', '#0e234c', '#1a285d', '#1e293c', '#27383b', '#4f0000', '#9c862c', '#dcab07', '#becb18', '#3d532d', '#67492f', '#0d6e0f', '#6fcc15', '#184226', '#2c694c', '#41471f', '#f33f6e', '#c87b81', '#321b1a', '#552624', '#cfcb99'],
      secondary: [],
      accent: []
    }
  },
  metallic: {
    roughness: 0.2,
    metalness: 0.9,
    envMapIntensity: 1.2,
    clearcoat: 0.3,
    clearcoatRoughness: 0.1,
    emissive: '#000000',
    emissiveIntensity: 0.0,
    colors: {
      primary: ['#FFD700', '#C0C0C0', '#CD7F32', '#B8860B', '#DAA520', '#FFA500'],
      secondary: ['#E5E4E2', '#F5F5DC', '#F0E68C', '#D2B48C', '#DEB887', '#F4A460'],
      accent: ['#FF8C00', '#FF6347', '#FF4500', '#DC143C', '#B22222', '#8B0000']
    }
  },
  matte: {
    roughness: 1.0,
    metalness: 0.0,
    envMapIntensity: 0.1,
    clearcoat: 0.0,
    clearcoatRoughness: 1.0,
    emissive: '#000000',
    emissiveIntensity: 0.0,
    colors: {
      primary: ['#2F4F4F', '#696969', '#708090', '#778899', '#B0C4DE', '#4682B4'],
      secondary: ['#556B2F', '#6B8E23', '#808000', '#BDB76B', '#F0E68C', '#EEE8AA'],
      accent: ['#8B4513', '#A0522D', '#CD853F', '#D2691E', '#BC8F8F', '#F4A460']
    }
  },
  fluorescent: {
    roughness: 0.3,
    metalness: 0.1,
    envMapIntensity: 0.8,
    clearcoat: 0.5,
    clearcoatRoughness: 0.2,
    emissive: '#FF00FF',
    emissiveIntensity: 0.3,
    colors: {
      primary: ['#FF1493', '#FF69B4', '#FF1493', '#FF007F', '#FF0080', '#FF1493'],
      secondary: ['#00FFFF', '#00CED1', '#40E0D0', '#48D1CC', '#20B2AA', '#008B8B'],
      accent: ['#FFFF00', '#FFD700', '#FFA500', '#FF8C00', '#FF6347', '#FF4500']
    }
  }
}

// Material cache to avoid recreating materials
const materialCache = new Map<string, THREE.Material>()

// Optimized material factory function
function createOptimizedMaterial(
  materialType: 'plain' | 'metallic' | 'matte' | 'fluorescent',
  color: string,
  isEmissive: boolean = false,
  emissiveColor?: string,
  emissiveIntensity?: number
): THREE.Material {
  const cacheKey = `${materialType}_${color}_${isEmissive}_${emissiveColor}_${emissiveIntensity}`

  // Check cache first
  if (materialCache.has(cacheKey)) {
    return materialCache.get(cacheKey)!
  }

  const config = MATERIAL_CONFIGS[materialType]

  // Create optimized material with minimal properties
  const material = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness: config.roughness,
    metalness: config.metalness,
    envMapIntensity: config.envMapIntensity,
    clearcoat: config.clearcoat,
    clearcoatRoughness: config.clearcoatRoughness,
    transparent: false,
    side: THREE.FrontSide, // Only render front faces for performance
    flatShading: false,
    wireframe: false,
  })

  // Apply emissive properties only when needed
  if (isEmissive && emissiveColor && emissiveIntensity !== undefined) {
    material.emissive = new THREE.Color(emissiveColor)
    material.emissiveIntensity = emissiveIntensity
  }

  // Optimize material for performance
  material.needsUpdate = false
  material.fog = false // Disable fog for better performance
  material.lights = true // Enable lighting

  // Cache the material
  materialCache.set(cacheKey, material)

  return material
}

// Batch material updates for better performance
function batchMaterialUpdates(
  scene: THREE.Group,
  materialUpdates: any,
  onProgress?: (progress: number) => void
) {
  const meshes: any[] = []

  // Collect all meshes first
  scene.traverse((child: any) => {
    if (child.isMesh) {
      // Skip floor meshes
      if (isFloorMesh(child.name)) {
        child.visible = false
        return
      }
      meshes.push(child)
    }
  })

  const totalMeshes = meshes.length
  const materialConfig = MATERIAL_CONFIGS[materialUpdates.materialType as keyof typeof MATERIAL_CONFIGS]

  // Process meshes in batches for better performance
  const batchSize = 10
  let processedCount = 0

  for (let i = 0; i < meshes.length; i += batchSize) {
    const batch = meshes.slice(i, i + batchSize)

    // Use requestAnimationFrame to avoid blocking the main thread
    setTimeout(() => {
      batch.forEach((child) => {
        const meshName = child.name.toLowerCase()

        // Handle signature visibility for all signature types (except palmback which is applied as texture)
        if (meshName.includes('palm') && meshName.includes('sig') && !meshName.includes('palmback')) {
          child.visible = materialUpdates.palmSignatureEnabled
          console.log(`Setting palm signature visibility: ${materialUpdates.palmSignatureEnabled}`)
        } else if (meshName.includes('thumb') && meshName.includes('sig')) {
          child.visible = materialUpdates.thumbSignatureEnabled
          console.log(`Setting thumb signature visibility: ${materialUpdates.thumbSignatureEnabled}`)
        } else if (meshName.includes('wrist') && meshName.includes('sig')) {
          child.visible = materialUpdates.wristSignatureEnabled
          console.log(`Setting wrist signature visibility: ${materialUpdates.wristSignatureEnabled}`)
        }

        // Check if this mesh belongs to the selected part
        const isSelectedPartMesh = materialUpdates.isMeshForSelectedPart ? materialUpdates.isMeshForSelectedPart(child.name) : false
        
        // Debug logging for palmback part
        if (materialUpdates.selectedPart === 'palmback') {
          console.log(`Mesh: ${child.name}, isSelectedPartMesh: ${isSelectedPartMesh}`)
        }

        // Determine material properties based on mesh type
        let color = "#FFFFFF" // Default to white for entire model
        let isEmissive = false
        let emissiveColor = undefined
        let emissiveIntensity = undefined

        // Get the color for this specific part based on mesh name
        let partColor = "#FFFFFF" // Default white
        
                 // Always use individual part colors based on mesh name
         if (meshName.includes("black")) {
           partColor = materialUpdates.blackColor
         } else if (meshName.includes("p4")) {
           partColor = materialUpdates.p4Color
         } else if (meshName.includes("wrist") && meshName.includes("back")) {
           partColor = materialUpdates.wristBackColor
         } else if (meshName.includes("tstrip")) {
           partColor = materialUpdates.tstripColor
         } else if (meshName.includes("palm") && !meshName.includes("back")) {
           partColor = materialUpdates.palmColor
         } else if (meshName.includes("connect")) {
           partColor = materialUpdates.connectColor
         } else if (meshName.includes("thumbin")) {
           partColor = materialUpdates.thumbinColor
         } else if (meshName.includes("thumbout")) {
           partColor = materialUpdates.thumboutColor
         } else if (meshName.includes("piping")) {
           partColor = materialUpdates.pipingColor
         } else if (meshName.includes("lace")) {
           partColor = materialUpdates.laceColor
         } else if (meshName.includes("p3")) {
           partColor = materialUpdates.p3Color
         } else if (meshName.includes("p6")) {
           partColor = materialUpdates.p6Color
         } else if (meshName.includes("p1")) {
           partColor = materialUpdates.p1Color
         } else if (meshName.includes("p5") || meshName.includes("palmback")) {
           // Both p5 and palmback meshes use the same palmback color
           partColor = materialUpdates.palmbackColor
         } else if (meshName.includes("palm") && meshName.includes("back")) {
           partColor = materialUpdates.palmbackColor
         } else if (meshName.includes("stitch")) {
           partColor = materialUpdates.stitchesColor
         }
        
        color = partColor

        // Apply fluorescent effects if needed
        if (materialUpdates.materialType === 'fluorescent') {
          isEmissive = true
          emissiveColor = color
          emissiveIntensity = 0.3
        }

                 // Apply signature textures to appropriate meshes
         if (materialUpdates.palmbackSignatureEnabled && (meshName.includes('p5') || meshName.includes('palmback'))) {
           const textureLoader = new THREE.TextureLoader()
           textureLoader.load('/assets/thumbnails/glove-palmback-sig.41f25fa3.png', (texture) => {
             // Configure texture for center positioning
             texture.wrapS = THREE.ClampToEdgeWrapping
             texture.wrapT = THREE.ClampToEdgeWrapping
             texture.repeat.set(0.3, 0.3) // Scale down the texture
             texture.offset.set(0.35, 0.35) // Center the texture
             
             const signatureMaterial = new THREE.MeshStandardMaterial({
               color: color,
               map: texture,
               roughness: materialConfig.roughness,
               metalness: materialConfig.metalness,
               envMapIntensity: materialConfig.envMapIntensity,
               clearcoat: materialConfig.clearcoat,
               clearcoatRoughness: materialConfig.clearcoatRoughness,
             })
             
             if (isEmissive && emissiveColor && emissiveIntensity !== undefined) {
               signatureMaterial.emissive = new THREE.Color(emissiveColor)
               signatureMaterial.emissiveIntensity = emissiveIntensity
             }
             
             child.material = signatureMaterial
             console.log(`Applied palmback signature texture to ${child.name}`)
           }, undefined, (error) => {
             console.error('Error loading palmback signature texture:', error)
           })
         } else if (materialUpdates.palmSignatureEnabled && meshName.includes('palm') && !meshName.includes('back') && !meshName.includes('sig')) {
           const textureLoader = new THREE.TextureLoader()
           textureLoader.load('/assets/thumbnails/glove-palm-sig.a821ebe2.png', (texture) => {
             // Configure texture for center positioning
             texture.wrapS = THREE.ClampToEdgeWrapping
             texture.wrapT = THREE.ClampToEdgeWrapping
             texture.repeat.set(0.3, 0.3) // Scale down the texture
             texture.offset.set(0.35, 0.35) // Center the texture
             
             const signatureMaterial = new THREE.MeshStandardMaterial({
               color: color,
               map: texture,
               roughness: materialConfig.roughness,
               metalness: materialConfig.metalness,
               envMapIntensity: materialConfig.envMapIntensity,
               clearcoat: materialConfig.clearcoat,
               clearcoatRoughness: materialConfig.clearcoatRoughness,
             })
             
             if (isEmissive && emissiveColor && emissiveIntensity !== undefined) {
               signatureMaterial.emissive = new THREE.Color(emissiveColor)
               signatureMaterial.emissiveIntensity = emissiveIntensity
             }
             
             child.material = signatureMaterial
             console.log(`Applied palm signature texture to ${child.name}`)
           }, undefined, (error) => {
             console.error('Error loading palm signature texture:', error)
           })
         } else if (materialUpdates.thumbSignatureEnabled && (meshName.includes('thumb') && !meshName.includes('sig'))) {
           const textureLoader = new THREE.TextureLoader()
           textureLoader.load('/assets/thumbnails/glove-thumb-sig.108aa3cd.png', (texture) => {
             // Configure texture for center positioning
             texture.wrapS = THREE.ClampToEdgeWrapping
             texture.wrapT = THREE.ClampToEdgeWrapping
             texture.repeat.set(0.3, 0.3) // Scale down the texture
             texture.offset.set(0.35, 0.35) // Center the texture
             
             const signatureMaterial = new THREE.MeshStandardMaterial({
               color: color,
               map: texture,
               roughness: materialConfig.roughness,
               metalness: materialConfig.metalness,
               envMapIntensity: materialConfig.envMapIntensity,
               clearcoat: materialConfig.clearcoat,
               clearcoatRoughness: materialConfig.clearcoatRoughness,
             })
             
             if (isEmissive && emissiveColor && emissiveIntensity !== undefined) {
               signatureMaterial.emissive = new THREE.Color(emissiveColor)
               signatureMaterial.emissiveIntensity = emissiveIntensity
             }
             
             child.material = signatureMaterial
             console.log(`Applied thumb signature texture to ${child.name}`)
           }, undefined, (error) => {
             console.error('Error loading thumb signature texture:', error)
           })
         } else if (materialUpdates.wristSignatureEnabled && (meshName.includes('wrist') && !meshName.includes('sig'))) {
           const textureLoader = new THREE.TextureLoader()
           textureLoader.load('/assets/thumbnails/glove-wrist-sig.3bbdad4c.png', (texture) => {
             // Configure texture for center positioning
             texture.wrapS = THREE.ClampToEdgeWrapping
             texture.wrapT = THREE.ClampToEdgeWrapping
             texture.repeat.set(0.3, 0.3) // Scale down the texture
             texture.offset.set(0.35, 0.35) // Center the texture
             
             const signatureMaterial = new THREE.MeshStandardMaterial({
               color: color,
               map: texture,
               roughness: materialConfig.roughness,
               metalness: materialConfig.metalness,
               envMapIntensity: materialConfig.envMapIntensity,
               clearcoat: materialConfig.clearcoat,
               clearcoatRoughness: materialConfig.clearcoatRoughness,
             })
             
             if (isEmissive && emissiveColor && emissiveIntensity !== undefined) {
               signatureMaterial.emissive = new THREE.Color(emissiveColor)
               signatureMaterial.emissiveIntensity = emissiveIntensity
             }
             
             child.material = signatureMaterial
             console.log(`Applied wrist signature texture to ${child.name}`)
           }, undefined, (error) => {
             console.error('Error loading wrist signature texture:', error)
           })
         } else {
           // Apply regular material when no signature is enabled
           const regularMaterial = new THREE.MeshStandardMaterial({
             color: color,
             roughness: materialConfig.roughness,
             metalness: materialConfig.metalness,
             envMapIntensity: materialConfig.envMapIntensity,
             clearcoat: materialConfig.clearcoat,
             clearcoatRoughness: materialConfig.clearcoatRoughness,
           })
           
           if (isEmissive && emissiveColor && emissiveIntensity !== undefined) {
             regularMaterial.emissive = new THREE.Color(emissiveColor)
             regularMaterial.emissiveIntensity = emissiveIntensity
           }
           
           child.material = regularMaterial
         }

        // Apply fluorescent effects if needed (enhanced version)
        if (materialUpdates.materialType === 'fluorescent') {
          isEmissive = true
          if (color === "#000000") {
            emissiveColor = "#FF00FF"
            emissiveIntensity = 0.2
          } else {
            emissiveColor = "#FFFFFF"
            emissiveIntensity = 0.1
          }
        }

        // Create or get cached material
        const material = createOptimizedMaterial(
          materialUpdates.materialType, // Always use current material type
          color,
          isEmissive,
          emissiveColor,
          emissiveIntensity
        )

        // Apply material efficiently
        if (child.material !== material) {
          // Dispose old material if it's not cached
          if (child.material && !materialCache.has(child.material.uuid)) {
            child.material.dispose()
          }
          child.material = material
        }

        processedCount++
        if (onProgress) {
          onProgress(processedCount / totalMeshes)
        }
      })
    }, 0) // Use setTimeout with 0 delay for non-blocking execution
  }
}

// Memory management for materials
function cleanupMaterialCache() {
  materialCache.forEach((material) => {
    material.dispose()
  })
  materialCache.clear()
}

// Helper function to identify floor meshes
function isFloorMesh(meshName: string): boolean {
  const floorKeywords = ['floor', 'ground', 'base', 'plane', 'surface', 'table', 'platform']
  const lowerName = meshName.toLowerCase()
  return floorKeywords.some(keyword => lowerName.includes(keyword))
}

function CustomizerView({ preset, onBack }: { preset: string | undefined; onBack: () => void }) {
  const [modelUrl, setModelUrl] = useState("/assets/3d/lead-series-lace-up-x3.c92e93fd.glb");
  const [meshes, setMeshes] = useState<MeshInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'plain' | 'metallic' | 'matte' | 'fluorescent'>('plain');
  const [isAutoRotating, setIsAutoRotating] = useState(false);
  const [screenshots, setScreenshots] = useState<Screenshot[]>([]);
  const [isTakingScreenshot, setIsTakingScreenshot] = useState(false);
  const [basePrice] = useState(110);
  const [addonsPrice, setAddonsPrice] = useState(0);
  const [debugMeshes, setDebugMeshes] = useState<string[]>([]);
  const [hoveredMesh, setHoveredMesh] = useState<string | null>(null);
  const [isOffcanvasOpen, setIsOffcanvasOpen] = useState(false);
  
  // Mobile-specific state
  const [mobileActiveTab, setMobileActiveTab] = useState<'customize' | 'screenshots' | 'pricing' | null>(null);
  const [isMobileTabOpen, setIsMobileTabOpen] = useState(false);

  // Theme state
  const [theme, setTheme] = useState<Theme>('system');
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light');
  const [isThemeDropdownOpen, setIsThemeDropdownOpen] = useState(false);

  const [selectedPart, setSelectedPart] = useState<string>('palmback');
  const [selectedSignature, setSelectedSignature] = useState<string | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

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
    logoText: "SPARTACUS",
    logoPosition: { x: 0, y: 0.5, z: 0.8 },
    logoScale: 1,
    materialType: 'plain',
    palmbackSignatureEnabled: false,
    palmSignatureEnabled: false,
    thumbSignatureEnabled: false,
    wristSignatureEnabled: false
  });

  // Theme effect
  useEffect(() => {
    const root = window.document.documentElement;
    
    const updateTheme = () => {
      let newTheme: 'light' | 'dark';
      
      if (theme === 'system') {
        newTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      } else {
        newTheme = theme;
      }
      
      setResolvedTheme(newTheme);
      root.classList.remove('light', 'dark');
      root.classList.add(newTheme);
    };

    updateTheme();

    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      mediaQuery.addEventListener('change', updateTheme);
      return () => mediaQuery.removeEventListener('change', updateTheme);
    }
  }, [theme]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.theme-dropdown')) {
        setIsThemeDropdownOpen(false);
      }
    };

    if (isThemeDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isThemeDropdownOpen]);

  // Get current material configuration
  const currentMaterialConfig = MATERIAL_CONFIGS[activeTab];
  const currentColorPalette = currentMaterialConfig.colors;

  // Helper function to get the current part's color
  const getCurrentPartColor = () => {
    switch (selectedPart) {
      case 'black': return customization.blackColor;
      case 'p4': return customization.p4Color;
      case 'wristback': return customization.wristBackColor;
      case 'tstrip': return customization.tstripColor;
      case 'palm': return customization.palmColor;
      case 'connect': return customization.connectColor;
      case 'thumbin': return customization.thumbinColor;
      case 'thumbout': return customization.thumboutColor;
      case 'piping': return customization.pipingColor;
      case 'lace': return customization.laceColor;
      case 'p3': return customization.p3Color;
      case 'p6': return customization.p6Color;
      case 'p1': return customization.p1Color;
      case 'p5': return customization.p5Color;
      case 'palmback': return customization.palmbackColor;
      case 'stitches': return customization.stitchesColor;
      default: return customization.palmbackColor;
    }
  };

  // Helper function to update the current part's color
  const updateCurrentPartColor = (color: string) => {
    switch (selectedPart) {
      case 'black': 
        setCustomization(prev => ({ ...prev, blackColor: color }));
        break;
      case 'p4': 
        setCustomization(prev => ({ ...prev, p4Color: color }));
        break;
      case 'wristback': 
        setCustomization(prev => ({ ...prev, wristBackColor: color }));
        break;
      case 'tstrip': 
        setCustomization(prev => ({ ...prev, tstripColor: color }));
        break;
      case 'palm': 
        setCustomization(prev => ({ ...prev, palmColor: color }));
        break;
      case 'connect': 
        setCustomization(prev => ({ ...prev, connectColor: color }));
        break;
      case 'thumbin': 
        setCustomization(prev => ({ ...prev, thumbinColor: color }));
        break;
      case 'thumbout': 
        setCustomization(prev => ({ ...prev, thumboutColor: color }));
        break;
      case 'piping': 
        setCustomization(prev => ({ ...prev, pipingColor: color }));
        break;
      case 'lace': 
        setCustomization(prev => ({ ...prev, laceColor: color }));
        break;
      case 'p3': 
        setCustomization(prev => ({ ...prev, p3Color: color }));
        break;
      case 'p6': 
        setCustomization(prev => ({ ...prev, p6Color: color }));
        break;
      case 'p1': 
        setCustomization(prev => ({ ...prev, p1Color: color }));
        break;
      case 'p5': 
        setCustomization(prev => ({ ...prev, p5Color: color }));
        break;
      case 'palmback': 
        setCustomization(prev => ({ ...prev, palmbackColor: color }));
        break;
      case 'stitches': 
        setCustomization(prev => ({ ...prev, stitchesColor: color }));
        break;
      default:
        setCustomization(prev => ({ ...prev, palmbackColor: color }));
    }
  };

  const handleMeshesLoaded = useCallback((loadedMeshes: MeshInfo[]) => {
    setMeshes(loadedMeshes);
    // Extract mesh names for debug
    const meshNames = loadedMeshes.map(mesh => mesh.name);
    setDebugMeshes(meshNames);
    setIsLoading(false);
    setError(null);
  }, []);

  const handleModelError = useCallback((error: Error) => {
    setError("Failed to load 3D model. Please try again.");
    setIsLoading(false);
    console.error("Model loading error:", error);
  }, []);

  const handleTakeScreenshot = useCallback(async () => {
    if (!rendererRef.current) {
      console.error('Renderer not available');
      return;
    }

    setIsTakingScreenshot(true);

    try {
      // Wait for next frame to ensure everything is rendered
      await new Promise(resolve => requestAnimationFrame(resolve));

      const canvas = rendererRef.current.domElement;
      const dataUrl = canvas.toDataURL('image/png', 1.0);

      const newScreenshot: Screenshot = {
        id: Date.now().toString(),
        dataUrl,
        timestamp: new Date(),
        name: `Spartacus_Glove_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}`
      };

      setScreenshots(prev => [...prev, newScreenshot]);
      console.log('Screenshot taken successfully');
    } catch (error) {
      console.error('Screenshot error:', error);
      alert('Failed to take screenshot. Please try again.');
    } finally {
      setIsTakingScreenshot(false);
    }
  }, []);

  const handleDeleteScreenshot = useCallback((id: string) => {
    setScreenshots(prev => prev.filter(s => s.id !== id));
  }, []);

  const handleClearScreenshots = useCallback(() => {
    setScreenshots([]);
  }, []);



  const handlePartClick = useCallback((partName: string) => {
    setSelectedPart(partName);
    
    // Set selectedSignature if it's a signature part
    if (partName.includes('-sig')) {
      setSelectedSignature(partName);
    } else {
      setSelectedSignature(null);
    }
    
    setIsOffcanvasOpen(false);
  }, []);

  const handleDownloadMeshList = useCallback(() => {
    if (debugMeshes.length === 0) return;

    const meshListText = debugMeshes.map((mesh, index) => `${index + 1}. ${mesh}`).join('\n');
    const blob = new Blob([meshListText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mesh-list.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [debugMeshes]);

  // Mapping for thumbnail filenames
  const getThumbnailPath = (partName: string) => {
    const thumbnailMap: { [key: string]: string } = {
      'attachment': 'glove-attachment.24be5f16.png',
      'laces': 'glove-laces.52c88577.png',
      'palm-out': 'glove-palm-out.9f1515d6.png',
      'palm-sig': 'glove-palm-sig.a821ebe2.png',
      'palmback-sig': 'glove-palmback-sig.41f25fa3.png',
      'palmback': 'glove-palmback.441aa41e.png',
      'piping': 'glove-piping.36e3a4d1.png',
      'stitches': 'glove-stitches.b9e91f24.png',
      'thumb-sig': 'glove-thumb-sig.108aa3cd.png',
      'thumb-in': 'glove-thumbin.9585aa5b.png',
      'thumb-out': 'glove-thumbout.dda38abc.png',
      'tstrip': 'glove-tstrip.019ebe28.png',
      'wrist-sig': 'glove-wrist-sig.3bbdad4c.png',
      'wristback': 'glove-wristback.891641af.png'
    };
    return `/assets/thumbnails/${thumbnailMap[partName] || 'glove-palmback.441aa41e.png'}`;
  };

  // Mapping for part names to mesh keywords
  const getPartMeshKeywords = (partName: string): string[] => {
    const partMeshMap: { [key: string]: string[] } = {
      'attachment': ['attachment'],
      'laces': ['laces', 'lace'],
      'palm-out': ['palm', 'out'],
      'palm-sig': ['palm', 'sig'],
      'palmback-sig': ['palmback', 'sig'],
      'palmback': ['palmback', 'p5'],
      'piping': ['piping', 'pipe'],
      'stitches': ['stitches', 'stitch'],
      'thumb-sig': ['thumb', 'sig'],
      'thumb-in': ['thumb', 'in'],
      'thumb-out': ['thumb', 'out'],
      'tstrip': ['tstrip', 'strip'],
      'wrist-sig': ['wrist', 'sig'],
      'wristback': ['wristback', 'wrist', 'back']
    };
    return partMeshMap[partName] || ['palmback'];
  };

  // Check if a mesh belongs to the selected part
  const isMeshForSelectedPart = (meshName: string): boolean => {
    const keywords = getPartMeshKeywords(selectedPart);
    const lowerMeshName = meshName.toLowerCase();
    const result = keywords.some(keyword => lowerMeshName.includes(keyword.toLowerCase()));
    
    // Debug logging for palmback part
    if (selectedPart === 'palmback') {
      console.log(`Checking mesh: ${meshName}, keywords: ${keywords.join(', ')}, result: ${result}`)
    }
    
    return result;
  };

  const handleAutoRotate = useCallback(() => {
    setIsAutoRotating(prev => !prev);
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

  const handleMaterialTypeChange = useCallback((materialType: 'plain' | 'metallic' | 'matte' | 'fluorescent') => {
    setActiveTab(materialType);
    setCustomization(prev => ({
      ...prev,
      materialType,
      // Set a default color for the new material type
      leatherColor: MATERIAL_CONFIGS[materialType].colors.primary[0]
    }));
  }, []);

  const handleMobileTabToggle = useCallback((tab: 'customize' | 'screenshots' | 'pricing') => {
    if (mobileActiveTab === tab) {
      setMobileActiveTab(null);
      setIsMobileTabOpen(false);
    } else {
      setMobileActiveTab(tab);
      setIsMobileTabOpen(true);
    }
  }, [mobileActiveTab]);

  const closeMobileTab = useCallback(() => {
    setMobileActiveTab(null);
    setIsMobileTabOpen(false);
  }, []);

  return (
         <div className={`min-h-screen ${resolvedTheme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
             <div className={`border-b px-6 py-3 ${resolvedTheme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'}`}>
         <div className="flex items-center justify-between">
           <Button variant="ghost" onClick={onBack} className={`font-medium ${resolvedTheme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-600'}`}>
             ← Back to LeadSeries
           </Button>
           <div className="flex items-center gap-3">
                           <div className="relative theme-dropdown">
                <Button
                  variant="ghost"
                  size="sm"
                  className={`p-2 flex items-center gap-1 ${resolvedTheme === 'dark' ? 'text-gray-300 hover:text-white' : ''}`}
                  onClick={() => setIsThemeDropdownOpen(!isThemeDropdownOpen)}
                  title={`Current: ${theme === 'system' ? 'System' : theme === 'dark' ? 'Dark' : 'Light'}`}
                >
                  {theme === 'light' && <Sun className="w-4 h-4" />}
                  {theme === 'dark' && <Moon className="w-4 h-4" />}
                  {theme === 'system' && <Monitor className="w-4 h-4" />}
                  <ChevronDown className="w-3 h-3" />
                </Button>
                
                {isThemeDropdownOpen && (
                  <div className={`absolute right-0 top-full mt-1 w-32 rounded-md shadow-lg z-50 ${resolvedTheme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'}`}>
                    <div className="py-1">
                      <button
                        onClick={() => {
                          setTheme('light');
                          setIsThemeDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-gray-100 ${resolvedTheme === 'dark' ? 'hover:bg-gray-700 text-gray-300' : 'text-gray-700'} ${theme === 'light' ? 'bg-blue-50 text-blue-600' : ''}`}
                      >
                        <Sun className="w-4 h-4" />
                        Light
                      </button>
                      <button
                        onClick={() => {
                          setTheme('dark');
                          setIsThemeDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-gray-100 ${resolvedTheme === 'dark' ? 'hover:bg-gray-700 text-gray-300' : 'text-gray-700'} ${theme === 'dark' ? 'bg-blue-50 text-blue-600' : ''}`}
                      >
                        <Moon className="w-4 h-4" />
                        Dark
                      </button>
                      <button
                        onClick={() => {
                          setTheme('system');
                          setIsThemeDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-gray-100 ${resolvedTheme === 'dark' ? 'hover:bg-gray-700 text-gray-300' : 'text-gray-700'} ${theme === 'system' ? 'bg-blue-50 text-blue-600' : ''}`}
                      >
                        <Monitor className="w-4 h-4" />
                        System
                      </button>
                    </div>
                  </div>
                )}
              </div>
             <Button
               variant="ghost"
               size="sm"
               className={`p-2 ${resolvedTheme === 'dark' ? 'text-gray-300 hover:text-white' : ''}`}
               onClick={handleTakeScreenshot}
               disabled={isTakingScreenshot}
             >
               {isTakingScreenshot ? (
                 <Loader2 className="w-4 h-4 animate-spin" />
               ) : (
                 <Camera className="w-4 h-4" />
               )}
             </Button>
             <Button
               variant="ghost"
               size="sm"
               className={`p-2 ${resolvedTheme === 'dark' ? 'text-gray-300 hover:text-white' : ''}`}
               onClick={handleAutoRotate}
             >
               <RotateCcw className={`w-4 h-4 ${isAutoRotating ? 'text-blue-600' : ''}`} />
             </Button>
           </div>
         </div>
       </div>

      {/* Main Layout - Desktop 3-Column Grid */}
      <div className="hidden lg:grid grid-cols-12 h-[calc(100vh-72px)]">
                 {/* Left Column - Controls */}
         <div className={`col-span-3 overflow-y-auto ${resolvedTheme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
           <div className="p-6">
            {/* Selected Thumbnail Button with Label */}
            <div className="mb-4 relative">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <button
                  onClick={() => setIsOffcanvasOpen(true)}
                  className="w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 bg-white rounded-lg border-2 border-blue-300 flex items-center justify-center hover:bg-blue-50 transition-all cursor-pointer overflow-hidden"
                >
                  <img
                    src={getThumbnailPath(selectedPart)}
                    alt={selectedPart}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = "/assets/thumbnails/glove-palmback.441aa41e.png"
                    }}
                  />
                </button>

                                 <div className="flex flex-col text-center sm:text-left">
                   <span className={`text-base sm:text-lg font-semibold capitalize ${resolvedTheme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                     {selectedPart.replace('-', ' ')}
                   </span>
                   <span className={`text-xs sm:text-sm ${resolvedTheme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                     Click to change part
                   </span>
                 </div>
              </div>
            </div>

                         {/* Part Customization Header */}
             <div className={`mb-4 p-3 rounded-lg border ${resolvedTheme === 'dark' ? 'bg-blue-900/50 border-blue-700' : 'bg-blue-50 border-blue-200'}`}>
               <h3 className={`font-semibold text-sm sm:text-base mb-1 ${resolvedTheme === 'dark' ? 'text-blue-300' : 'text-blue-800'}`}>
                 Customizing: {selectedPart.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
               </h3>
               <p className={`text-xs ${resolvedTheme === 'dark' ? 'text-blue-200' : 'text-blue-600'}`}>
                 Select material type and color for this part
               </p>
             </div>

                         {/* Material Tabs - Hide when any signature is selected */}
             {!selectedSignature && (
               <div className="mb-6">
                 <h3 className={`font-semibold mb-3 text-sm sm:text-base ${resolvedTheme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Material Type</h3>
                <div className="grid grid-cols-2 gap-1">
                  <Button
                    variant={activeTab === 'plain' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleMaterialTypeChange('plain')}
                    className="text-xs h-8"
                  >
                    Plain
                  </Button>
                  <Button
                    variant={activeTab === 'metallic' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleMaterialTypeChange('metallic')}
                    className="text-xs h-8"
                  >
                    Metallic
                  </Button>
                  <Button
                    variant={activeTab === 'matte' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleMaterialTypeChange('matte')}
                    className="text-xs h-8"
                  >
                    Matte
                  </Button>
                  <Button
                    variant={activeTab === 'fluorescent' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleMaterialTypeChange('fluorescent')}
                    className="text-xs h-8"
                  >
                    Fluorescent
                  </Button>
                               </div>
               </div>
             )}

            {/* Color Selection - Hide when any signature is selected */}
            {!selectedSignature && (
              <div className="mb-6">
                <h3 className={`font-semibold mb-3 ${resolvedTheme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Color Selection</h3>
                <div className="space-y-2">
                  {/* Primary Colors */}
                  <div>
                    <div className="grid grid-cols-6 sm:grid-cols-8 gap-1">
                      {currentColorPalette.primary.map((color, index) => (
                        <button
                          key={`primary-${index}`}
                          className={`w-8 h-8 border-2 border-gray-300 rounded-md transition-all relative group ${getCurrentPartColor() === color
                            ? 'ring-2 ring-blue-500 scale-110'
                            : 'hover:scale-105'
                            }`}
                          style={{ backgroundColor: color }}
                          onClick={() => updateCurrentPartColor(color)}
                          title={COLOR_NAMES[color] || color}
                        >
                          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                            {COLOR_NAMES[color] || color}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Signature Toggle Section - Show when any signature is selected */}
            {selectedSignature && (
              <div className="mb-6">
                <h3 className={`font-semibold mb-3 ${resolvedTheme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Signature Options</h3>
                
                {/* Palm Back Signature Toggle */}
                {selectedSignature === 'palmback-sig' && (
                  <div className="p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <img 
                          src="/assets/thumbnails/glove-palmback-sig.41f25fa3.png" 
                          alt="Palm Back Signature" 
                          className="w-12 h-12 object-cover rounded border"
                        />
                        <div>
                          <h4 className="text-sm font-medium text-gray-800">Palm Back Signature</h4>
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

                {/* Palm Signature Toggle */}
                {selectedSignature === 'palm-sig' && (
                  <div className="p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <img 
                          src="/assets/thumbnails/glove-palm-sig.a821ebe2.png" 
                          alt="Palm Signature" 
                          className="w-12 h-12 object-cover rounded border"
                        />
                        <div>
                          <h4 className="text-sm font-medium text-gray-800">Palm Signature</h4>
                          <p className="text-xs text-gray-500">Enable signature on palm</p>
                        </div>
                      </div>
                      <Switch
                        checked={customization.palmSignatureEnabled || false}
                        onCheckedChange={(checked) => {
                          setCustomization((prev) => ({
                            ...prev,
                            palmSignatureEnabled: checked,
                          }));
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Thumb Signature Toggle */}
                {selectedSignature === 'thumb-sig' && (
                  <div className="p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <img 
                          src="/assets/thumbnails/glove-thumb-sig.108aa3cd.png" 
                          alt="Thumb Signature" 
                          className="w-12 h-12 object-cover rounded border"
                        />
                        <div>
                          <h4 className="text-sm font-medium text-gray-800">Thumb Signature</h4>
                          <p className="text-xs text-gray-500">Enable signature on thumb</p>
                        </div>
                      </div>
                      <Switch
                        checked={customization.thumbSignatureEnabled || false}
                        onCheckedChange={(checked) => {
                          setCustomization((prev) => ({
                            ...prev,
                            thumbSignatureEnabled: checked,
                          }));
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Wrist Signature Toggle */}
                {selectedSignature === 'wrist-sig' && (
                  <div className="p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <img 
                          src="/assets/thumbnails/glove-wrist-sig.3bbdad4c.png" 
                          alt="Wrist Signature" 
                          className="w-12 h-12 object-cover rounded border"
                        />
                        <div>
                          <h4 className="text-sm font-medium text-gray-800">Wrist Signature</h4>
                          <p className="text-xs text-gray-500">Enable signature on wrist</p>
                        </div>
                      </div>
                      <Switch
                        checked={customization.wristSignatureEnabled || false}
                        onCheckedChange={(checked) => {
                          setCustomization((prev) => ({
                            ...prev,
                            wristSignatureEnabled: checked,
                          }));
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

                 {/* Center Column - 3D Model */}
         <div className={`col-span-6 relative ${resolvedTheme === 'dark' ? 'bg-gray-900' : 'bg-white'}`}>
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
              <div className="flex flex-col items-center gap-3">
                <img 
                  src="/spartacus-logo.png" 
                  alt="Spartacus Boxing" 
                  className="h-32 w-32 animate-pulse"
                />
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
              position: [0.5, 0.8, 2.5],
              fov: 45,
              near: 0.1,
              far: 1000,
            }}
            gl={{
              antialias: true,
              alpha: false,
              powerPreference: "high-performance"
            }}
            className="w-full h-full"
            style={{ background: resolvedTheme === 'dark' ? '#1f2937' : '#ffffff' }}
            onCreated={({ gl }) => {
              gl.setClearColor(resolvedTheme === 'dark' ? '#1f2937' : '#ffffff', 1)
            }}
          >
            <color attach="background" args={[resolvedTheme === 'dark' ? '#1f2937' : '#ffffff']} />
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
                rendererRef={rendererRef}
                hoveredMesh={hoveredMesh}
                selectedPart={selectedPart}
              />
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
         <div className={`col-span-3 overflow-y-auto ${resolvedTheme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
           <div className="p-6">
            {/* Screenshot Section - Only show when there are screenshots */}
            {screenshots.length > 0 && (
              <div className="mb-6">
                <h3 className={`font-semibold mb-3 ${resolvedTheme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Screenshots</h3>
                <ScreenshotPreview
                  screenshots={screenshots}
                  onDelete={handleDeleteScreenshot}
                  onDownload={(screenshot) => {
                    const link = document.createElement('a')
                    link.download = `${screenshot.name}.png`
                    link.href = screenshot.dataUrl
                    document.body.appendChild(link)
                    link.click()
                    document.body.removeChild(link)
                  }}
                  onClear={handleClearScreenshots}
                />
              </div>
            )}

            {/* Pricing Section */}
            <div className="mb-6">
              <h3 className={`font-semibold mb-3 ${resolvedTheme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Pricing</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <span className={resolvedTheme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Base Price</span>
                  <span className="font-semibold text-blue-600">${basePrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className={resolvedTheme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Addons</span>
                  <span className="font-semibold text-green-600">+${addonsPrice.toFixed(2)}</span>
                </div>
                <div className={`border-t pt-3 flex justify-between items-center font-bold text-lg ${resolvedTheme === 'dark' ? 'border-gray-600' : ''}`}>
                  <span className={resolvedTheme === 'dark' ? 'text-gray-200' : ''}>Total</span>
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
             <div className={`mt-6 p-4 rounded-lg ${resolvedTheme === 'dark' ? 'bg-blue-900/50 border border-blue-700' : 'bg-blue-50'}`}>
               <h4 className={`font-semibold mb-2 ${resolvedTheme === 'dark' ? 'text-blue-300' : 'text-blue-800'}`}>Product Info</h4>
               <ul className={`text-sm space-y-1 ${resolvedTheme === 'dark' ? 'text-blue-200' : 'text-blue-700'}`}>
                 <li>• Premium leather construction</li>
                 <li>• Customizable colors</li>
                 <li>• Professional grade</li>
                 <li>• Free shipping</li>
               </ul>
             </div>

                         {/* Debug: Mesh List */}
             <div className="mt-6">
               <div className="flex items-center justify-between mb-3">
                 <h3 className={`font-semibold text-sm ${resolvedTheme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>Debug: Mesh List</h3>
                 <Button
                   size="sm"
                   variant="outline"
                   onClick={handleDownloadMeshList}
                   disabled={debugMeshes.length === 0}
                   className="text-xs"
                 >
                   <Download className="w-3 h-3 mr-1" />
                   Download TXT
                 </Button>
               </div>
               <div className={`max-h-32 overflow-y-auto space-y-1 p-3 rounded-lg ${resolvedTheme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                 {debugMeshes.map((meshName, index) => (
                   <div
                     key={index}
                     className={`text-xs font-mono px-2 py-1 rounded border cursor-pointer transition-all ${hoveredMesh === meshName
                       ? resolvedTheme === 'dark' 
                         ? 'bg-yellow-600/20 border-yellow-500 shadow-md text-yellow-200'
                         : 'bg-yellow-100 border-yellow-400 shadow-md text-gray-700'
                       : resolvedTheme === 'dark'
                         ? 'bg-gray-600 border-gray-500 hover:bg-gray-500 text-gray-300'
                         : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-700'
                       }`}
                     onMouseEnter={() => setHoveredMesh(meshName)}
                     onMouseLeave={() => setHoveredMesh(null)}
                   >
                     {meshName}
                   </div>
                 ))}
               </div>
             </div>
          </div>
        </div>
      </div>

      {/* Mobile Layout */}
      <div className="lg:hidden flex flex-col h-[calc(100vh-72px)]">
        {/* 3D Model - Full height on mobile */}
        <div className="flex-1 relative bg-white">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
              <div className="flex flex-col items-center gap-3">
                <img 
                  src="/spartacus-logo.png" 
                  alt="Spartacus Boxing" 
                  className="h-32 w-32 animate-pulse"
                />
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
              position: [0.5, 0.8, 2.5],
              fov: 45,
              near: 0.1,
              far: 1000,
            }}
            gl={{
              antialias: true,
              alpha: false,
              powerPreference: "high-performance"
            }}
            className="w-full h-full"
            style={{ background: resolvedTheme === 'dark' ? '#1f2937' : '#ffffff' }}
            onCreated={({ gl }) => {
              gl.setClearColor(resolvedTheme === 'dark' ? '#1f2937' : '#ffffff', 1)
            }}
          >
            <color attach="background" args={[resolvedTheme === 'dark' ? '#1f2937' : '#ffffff']} />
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
                rendererRef={rendererRef}
                hoveredMesh={hoveredMesh}
                selectedPart={selectedPart}
              />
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

          {/* Mobile Part Selector - Floating Button */}
          <div className="absolute top-4 left-4">
            <button
              onClick={() => setIsOffcanvasOpen(true)}
              className="w-16 h-16 bg-white rounded-full border-2 border-blue-300 flex items-center justify-center hover:bg-blue-50 transition-all cursor-pointer overflow-hidden shadow-lg"
            >
              <img
                src={getThumbnailPath(selectedPart)}
                alt={selectedPart}
                className="w-full h-full object-cover rounded-full"
                onError={(e) => {
                  e.currentTarget.src = "/assets/thumbnails/glove-palmback.441aa41e.png"
                }}
              />
            </button>
          </div>
        </div>

        {/* Mobile Bottom Tab Bar */}
        <div className="bg-white border-t border-gray-200">
          <div className="flex">
            <button
              onClick={() => handleMobileTabToggle('customize')}
              className={`flex-1 flex flex-col items-center py-3 px-2 transition-colors ${
                mobileActiveTab === 'customize' ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              <Palette className="w-5 h-5 mb-1" />
              <span className="text-xs font-medium">Customize</span>
            </button>
            <button
              onClick={() => handleMobileTabToggle('screenshots')}
              className={`flex-1 flex flex-col items-center py-3 px-2 transition-colors ${
                mobileActiveTab === 'screenshots' ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              <Camera className="w-5 h-5 mb-1" />
              <span className="text-xs font-medium">Screenshots</span>
            </button>
            <button
              onClick={() => handleMobileTabToggle('pricing')}
              className={`flex-1 flex flex-col items-center py-3 px-2 transition-colors ${
                mobileActiveTab === 'pricing' ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              <ShoppingCart className="w-5 h-5 mb-1" />
              <span className="text-xs font-medium">Pricing</span>
            </button>
          </div>
        </div>

        {/* Mobile Bottom Sheet */}
        {isMobileTabOpen && (
          <div className="fixed inset-0 z-40">
            {/* Backdrop */}
            <div 
              className="absolute inset-0 bg-black bg-opacity-50"
              onClick={closeMobileTab}
            />
            
            {/* Bottom Sheet */}
            <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl max-h-[80vh] overflow-hidden">
              {/* Handle */}
              <div className="flex justify-center pt-3 pb-2">
                <div className="w-12 h-1 bg-gray-300 rounded-full"></div>
              </div>

              {/* Content */}
              <div className="overflow-y-auto max-h-[calc(80vh-20px)]">
                {mobileActiveTab === 'customize' && (
                  <div className="p-6">
                    {/* Part Customization Header */}
                    <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <h3 className="font-semibold text-blue-800 text-base mb-1">
                        Customizing: {selectedPart.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </h3>
                      <p className="text-sm text-blue-600">
                        Select material type and color for this part
                      </p>
                    </div>

                    {/* Material Tabs */}
                    <div className="mb-6">
                      <h3 className="font-semibold text-gray-800 mb-3">Material Type</h3>
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant={activeTab === 'plain' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => handleMaterialTypeChange('plain')}
                          className="h-10"
                        >
                          Plain
                        </Button>
                        <Button
                          variant={activeTab === 'metallic' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => handleMaterialTypeChange('metallic')}
                          className="h-10"
                        >
                          Metallic
                        </Button>
                        <Button
                          variant={activeTab === 'matte' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => handleMaterialTypeChange('matte')}
                          className="h-10"
                        >
                          Matte
                        </Button>
                        <Button
                          variant={activeTab === 'fluorescent' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => handleMaterialTypeChange('fluorescent')}
                          className="h-10"
                        >
                          Fluorescent
                        </Button>
                                             </div>
                     </div>

                    {/* Color Selection */}
                    <div className="mb-6">
                      <h3 className="font-semibold text-gray-800 mb-3">Color Selection</h3>
                      <div className="space-y-4">
                                                 {/* Primary Colors */}
                         <div>
                           <div className="grid grid-cols-6 gap-3">
                                                         {currentColorPalette.primary.map((color, index) => (
                               <button
                                 key={`primary-${index}`}
                                 className={`w-12 h-12 border-2 border-gray-300 rounded-lg transition-all relative group ${getCurrentPartColor() === color
                                   ? 'ring-2 ring-blue-500 scale-110'
                                   : 'hover:scale-105'
                                   }`}
                                 style={{ backgroundColor: color }}
                                 onClick={() => updateCurrentPartColor(color)}
                                 title={COLOR_NAMES[color] || color}
                               >
                                 <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                                   {COLOR_NAMES[color] || color}
                                 </div>
                               </button>
                             ))}
                          </div>
                        </div>

                        
                      </div>
                    </div>
                  </div>
                )}

                {mobileActiveTab === 'screenshots' && (
                  <div className="p-6">
                    <h3 className="font-semibold text-gray-800 mb-4">Screenshots</h3>
                    {screenshots.length > 0 ? (
                      <ScreenshotPreview
                        screenshots={screenshots}
                        onDelete={handleDeleteScreenshot}
                        onDownload={(screenshot) => {
                          const link = document.createElement('a')
                          link.download = `${screenshot.name}.png`
                          link.href = screenshot.dataUrl
                          document.body.appendChild(link)
                          link.click()
                          document.body.removeChild(link)
                        }}
                        onClear={handleClearScreenshots}
                      />
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <Camera className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p>No screenshots yet</p>
                        <p className="text-sm">Take a screenshot to see it here</p>
                      </div>
                    )}
                  </div>
                )}

                {mobileActiveTab === 'pricing' && (
                  <div className="p-6">
                    <h3 className="font-semibold text-gray-800 mb-4">Pricing</h3>
                    <div className="space-y-4">
                      <div className="space-y-3 text-base">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Base Price</span>
                          <span className="font-semibold text-blue-600">${basePrice.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Addons</span>
                          <span className="font-semibold text-green-600">+${addonsPrice.toFixed(2)}</span>
                        </div>
                        <div className="border-t pt-3 flex justify-between items-center font-bold text-xl">
                          <span>Total</span>
                          <span className="text-blue-600">${totalPrice.toFixed(2)}</span>
                        </div>
                      </div>

                      <Button
                        className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-4 text-base"
                        onClick={handleAddToCart}
                      >
                        <ShoppingCart className="w-5 h-5 mr-2" />
                        Add to Cart / Review
                      </Button>

                      <div className="p-4 bg-blue-50 rounded-lg">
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
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Offcanvas Panel */}
      <div className={`fixed inset-0 z-50 flex transition-opacity duration-300 ${isOffcanvasOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>


        {/* Offcanvas Content */}
        <div className={`relative w-[500px] bg-white/98 backdrop-blur-sm shadow-2xl h-full overflow-y-auto transform transition-transform duration-300 ease-in-out ${isOffcanvasOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-800">3D Model Parts</h2>
              <button
                onClick={() => setIsOffcanvasOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Select Color Section */}  
              <div>
                <h3 className="font-semibold text-gray-800 mb-3 text-lg">Select Color</h3>
                <div className="grid grid-cols-4 gap-3">
                  <div
                    className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:shadow-md transition-shadow cursor-pointer hover:border-blue-400"
                    onClick={() => handlePartClick('palmback')}
                  >
                    <img src="/assets/thumbnails/glove-palmback.441aa41e.png" alt="Palm Back" className="w-full h-20 object-cover rounded mb-2" />
                    <p className="text-xs text-gray-700 font-medium">Palm Back</p>
                  </div>
                  <div
                    className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:shadow-md transition-shadow cursor-pointer hover:border-blue-400"
                    onClick={() => handlePartClick('wristback')}
                  >
                    <img src="/assets/thumbnails/glove-wristback.891641af.png" alt="Wrist Back" className="w-full h-20 object-cover rounded mb-2" />
                    <p className="text-xs text-gray-700 font-medium">Wrist Back</p>
                  </div>
                  <div
                    className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:shadow-md transition-shadow cursor-pointer hover:border-blue-400"
                    onClick={() => handlePartClick('thumb-out')}
                  >
                    <img src="/assets/thumbnails/glove-thumbout.dda38abc.png" alt="Thumb Out" className="w-full h-20 object-cover rounded mb-2" />
                    <p className="text-xs text-gray-700 font-medium">Thumb Out</p>
                  </div>
                  <div
                    className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:shadow-md transition-shadow cursor-pointer hover:border-blue-400"
                    onClick={() => handlePartClick('thumb-in')}
                  >
                    <img src="/assets/thumbnails/glove-thumbin.9585aa5b.png" alt="Thumb In" className="w-full h-20 object-cover rounded mb-2" />
                    <p className="text-xs text-gray-700 font-medium">Thumb In</p>
                  </div>
                  <div
                    className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:shadow-md transition-shadow cursor-pointer hover:border-blue-400"
                    onClick={() => handlePartClick('tstrip')}
                  >
                    <img src="/assets/thumbnails/glove-tstrip.019ebe28.png" alt="Thumb Strip" className="w-full h-20 object-cover rounded mb-2" />
                    <p className="text-xs text-gray-700 font-medium">Thumb Strip</p>
                  </div>
                  <div
                    className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:shadow-md transition-shadow cursor-pointer hover:border-blue-400"
                    onClick={() => handlePartClick('attachment')}
                  >
                    <img src="/assets/thumbnails/glove-attachment.24be5f16.png" alt="Thumb Attachment" className="w-full h-20 object-cover rounded mb-2" />
                    <p className="text-xs text-gray-700 font-medium">Thumb Attachment</p>
                  </div>
                  <div
                    className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:shadow-md transition-shadow cursor-pointer hover:border-blue-400"
                    onClick={() => handlePartClick('palm-sig')}
                  >
                    <img src="/assets/thumbnails/glove-palm-sig.a821ebe2.png" alt="Palm In" className="w-full h-20 object-cover rounded mb-2" />
                    <p className="text-xs text-gray-700 font-medium">Palm In</p>
                  </div>
                  <div
                    className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:shadow-md transition-shadow cursor-pointer hover:border-blue-400"
                    onClick={() => handlePartClick('palm-out')}
                  >
                    <img src="/assets/thumbnails/glove-palm-out.9f1515d6.png" alt="Palm Out" className="w-full h-20 object-cover rounded mb-2" />
                    <p className="text-xs text-gray-700 font-medium">Palm Out</p>
                  </div>
                  <div
                    className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:shadow-md transition-shadow cursor-pointer hover:border-blue-400"
                    onClick={() => handlePartClick('piping')}
                  >
                    <img src="/assets/thumbnails/glove-piping.36e3a4d1.png" alt="Piping" className="w-full h-20 object-cover rounded mb-2" />
                    <p className="text-xs text-gray-700 font-medium">Piping</p>
                  </div>
                  <div
                    className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:shadow-md transition-shadow cursor-pointer hover:border-blue-400"
                    onClick={() => handlePartClick('stitches')}
                  >
                    <img src="/assets/thumbnails/glove-stitches.b9e91f24.png" alt="Stitches" className="w-full h-20 object-cover rounded mb-2" />
                    <p className="text-xs text-gray-700 font-medium">Stitches</p>
                  </div>
                  <div
                    className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:shadow-md transition-shadow cursor-pointer hover:border-blue-400"
                    onClick={() => handlePartClick('laces')}
                  >
                    <img src="/assets/thumbnails/glove-laces.52c88577.png" alt="Laces" className="w-full h-20 object-cover rounded mb-2" />
                    <p className="text-xs text-gray-700 font-medium">Laces</p>
                  </div>
                </div>
              </div>

              {/* Select Logos Section */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-3 text-lg">Select Logos</h3>
                <div className="grid grid-cols-4 gap-3">
                  <div
                    className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:shadow-md transition-shadow cursor-pointer hover:border-blue-400"
                    onClick={() => handlePartClick('palmback')}
                  >
                    <img src="/assets/thumbnails/glove-palmback.441aa41e.png" alt="Palm Back" className="w-full h-20 object-cover rounded mb-2" />
                    <p className="text-xs text-gray-700 font-medium">Palm Back</p>
                  </div>
                  <div
                    className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:shadow-md transition-shadow cursor-pointer hover:border-blue-400"
                    onClick={() => handlePartClick('wristback')}
                  >
                    <img src="/assets/thumbnails/glove-wristback.891641af.png" alt="Wrist Back" className="w-full h-20 object-cover rounded mb-2" />
                    <p className="text-xs text-gray-700 font-medium">Wrist Back</p>
                  </div>
                  <div
                    className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:shadow-md transition-shadow cursor-pointer hover:border-blue-400"
                    onClick={() => handlePartClick('thumb-out')}
                  >
                    <img src="/assets/thumbnails/glove-thumbout.dda38abc.png" alt="Thumb" className="w-full h-20 object-cover rounded mb-2" />
                    <p className="text-xs text-gray-700 font-medium">Thumb</p>
                  </div>
                </div>
              </div>

              {/* Select Signature Section */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-3 text-lg">Select Signature</h3>
                <div className="grid grid-cols-4 gap-3 max-h-48 overflow-y-auto">
                  <div
                    className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:shadow-md transition-shadow cursor-pointer hover:border-blue-400"
                    onClick={() => handlePartClick('palm-sig')}
                  >
                    <img src="/assets/thumbnails/glove-palm-sig.a821ebe2.png" alt="Palm Signature" className="w-full h-20 object-cover rounded mb-2" />
                    <p className="text-xs text-gray-700 font-medium">Palm Signature</p>
                  </div>
                  <div
                    className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:shadow-md transition-shadow cursor-pointer hover:border-blue-400"
                    onClick={() => handlePartClick('palmback-sig')}
                  >
                    <img src="/assets/thumbnails/glove-palmback-sig.41f25fa3.png" alt="Palmback Signature" className="w-full h-20 object-cover rounded mb-2" />
                    <p className="text-xs text-gray-700 font-medium">Palmback Signature</p>
                  </div>
                  <div
                    className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:shadow-md transition-shadow cursor-pointer hover:border-blue-400"
                    onClick={() => handlePartClick('thumb-sig')}
                  >
                    <img src="/assets/thumbnails/glove-thumb-sig.108aa3cd.png" alt="Thumb Signature" className="w-full h-20 object-cover rounded mb-2" />
                    <p className="text-xs text-gray-700 font-medium">Thumb Signature</p>
                  </div>
                  <div
                    className="bg-white border border-gray-200 rounded-lg p-3 text-center hover:shadow-md transition-shadow cursor-pointer hover:border-blue-400"
                    onClick={() => handlePartClick('wrist-sig')}
                  >
                    <img src="/assets/thumbnails/glove-wrist-sig.3bbdad4c.png" alt="Wrist Signature" className="w-full h-20 object-cover rounded mb-2" />
                    <p className="text-xs text-gray-700 font-medium">Wrist Signature</p>
                  </div>
                </div>
              </div>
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
  rendererRef,
  hoveredMesh,
  selectedPart,
}: {
  url: string
  customization: GloveCustomization
  onMeshesLoaded: (meshes: MeshInfo[]) => void
  onError?: (error: Error) => void
  rendererRef: React.MutableRefObject<THREE.WebGLRenderer | null>
  hoveredMesh?: string | null
  selectedPart: string
}) {
  const gltf = useGLTF(url)
  const { scene } = gltf
  const modelRef = useRef<THREE.Group>(null)
  const { camera } = useThree()
  const [materialUpdateProgress, setMaterialUpdateProgress] = useState(0)

  // Mapping for part names to mesh keywords
  const getPartMeshKeywords = (partName: string): string[] => {
    const partMeshMap: { [key: string]: string[] } = {
      'attachment': ['attachment'],
      'laces': ['laces', 'lace'],
      'palm-out': ['palm', 'out'],
      'palm-sig': ['palm', 'sig'],
      'palmback-sig': ['palmback', 'sig'],
      'palmback': ['palmback', 'p5'],
      'piping': ['piping', 'pipe'],
      'stitches': ['stitches', 'stitch'],
      'thumb-sig': ['thumb', 'sig'],
      'thumb-in': ['thumb', 'in'],
      'thumb-out': ['thumb', 'out'],
      'tstrip': ['tstrip', 'strip'],
      'wrist-sig': ['wrist', 'sig'],
      'wristback': ['wristback', 'wrist', 'back']
    };
    return partMeshMap[partName] || ['palmback'];
  };

  // Check if a mesh belongs to the selected part
  const isMeshForSelectedPart = (meshName: string): boolean => {
    const keywords = getPartMeshKeywords(selectedPart);
    const lowerMeshName = meshName.toLowerCase();
    const result = keywords.some(keyword => lowerMeshName.includes(keyword.toLowerCase()));
    
    // Debug logging for palmback part
    if (selectedPart === 'palmback') {
      console.log(`Checking mesh: ${meshName}, keywords: ${keywords.join(', ')}, result: ${result}`)
    }
    
    return result;
  };

  // Set up renderer ref
  useRendererRef(rendererRef)

  const materialUpdates = useMemo(() => ({
    ...customization,
    materialType: customization.materialType,
    selectedPart: selectedPart,
    isMeshForSelectedPart: isMeshForSelectedPart
  }), [customization, customization.materialType, selectedPart])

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

        const distance = maxDimension * optimalScale * 1.5
        camera.position.set(distance * 0.2, distance * 0.3, distance * 1.2)
        camera.lookAt(0, 0, 0)
        camera.updateProjectionMatrix()
      } catch (error) {
        onError?.(error as Error)
      }
    }
  }, [scene, camera, onError])

  // Optimized material application with progress tracking
  useEffect(() => {
    if (!scene) return

    try {
      const meshes: MeshInfo[] = []

      // Collect mesh info first (lightweight operation)
      scene.traverse((child: any) => {
        if (child.isMesh) {
          // Skip floor meshes
          if (isFloorMesh(child.name)) {
            child.visible = false
            return
          }

          meshes.push({
            name: child.name || `Mesh_${meshes.length + 1}`,
            type: child.geometry.type || "Unknown",
            vertices: child.geometry.attributes.position?.count || 0,
            faces: child.geometry.index
              ? child.geometry.index.count / 3
              : child.geometry.attributes.position?.count / 3 || 0,
            material: `${materialUpdates.materialType}_${child.material.type}`,
            visible: child.visible,
            object: child,
          })
        }
      })

      // Notify meshes loaded immediately
      onMeshesLoaded(meshes)

      // Apply materials in batches with progress tracking
      console.log('Applying material updates:', materialUpdates)
      batchMaterialUpdates(
        scene,
        { ...materialUpdates, isMeshForSelectedPart },
        (progress) => {
          setMaterialUpdateProgress(progress)
        }
      )

    } catch (error) {
      onError?.(error as Error)
    }
  }, [scene, materialUpdates, onMeshesLoaded, onError])

  // Handle mesh highlighting on hover
  useEffect(() => {
    if (!scene) return

    scene.traverse((child: any) => {
      if (child.isMesh) {
        // Skip floor meshes
        if (isFloorMesh(child.name)) {
          return
        }

        // Highlight the hovered mesh
        if (hoveredMesh && child.name === hoveredMesh) {
          // Store original material if not already stored
          if (!child.userData.originalMaterial) {
            child.userData.originalMaterial = child.material.clone()
          }

          // Create highlight material
          const highlightMaterial = child.material.clone()
          highlightMaterial.emissive = new THREE.Color(0xffff00)
          highlightMaterial.emissiveIntensity = 0.3
          child.material = highlightMaterial
        } else {
          // Restore original material
          if (child.userData.originalMaterial) {
            child.material = child.userData.originalMaterial
            delete child.userData.originalMaterial
          }
        }
      }
    })
  }, [hoveredMesh, scene])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Cleanup material cache when component unmounts
      cleanupMaterialCache()
    }
  }, [])

  return (
    <>
      <group ref={modelRef}>
        <primitive object={scene} />
        {/* Material update progress indicator */}
        {materialUpdateProgress > 0 && materialUpdateProgress < 1 && (
          <div className="absolute top-4 right-4 bg-black bg-opacity-75 text-white px-3 py-1 rounded text-sm">
            Updating materials... {Math.round(materialUpdateProgress * 100)}%
          </div>
        )}
      </group></>
  )
}

export default HomePage;