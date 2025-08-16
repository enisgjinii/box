import React from 'react';
import { Card } from './card';
import { Button } from './button';
import { ImageIcon, Upload } from 'lucide-react';

interface Position {
  x: number;
  y: number;
  z: number;
}

interface ImagePlacementProps {
  onPositionSelect: (position: Position) => void;
  onImageUpload: (file: File) => void;
  selectedPosition: Position | null;
}

export function ImagePlacement({ onPositionSelect, onImageUpload, selectedPosition }: ImagePlacementProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageUpload(file);
    }
  };

  const predefinedPositions = [
    { name: 'Front', position: { x: 0, y: 0, z: 1 } },
    { name: 'Back', position: { x: 0, y: 0, z: -1 } },
    { name: 'Side', position: { x: 1, y: 0, z: 0 } },
  ];

  return (
    <div className="space-y-4 fade-in">
      <h3 className="text-lg font-semibold mb-2">Image Placement</h3>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {predefinedPositions.map((pos) => (
          <Card
            key={pos.name}
            interactive
            onClick={() => onPositionSelect(pos.position)}
            className={`p-4 ${
              selectedPosition === pos.position ? 'border-primary' : ''
            }`}
          >
            <div className="flex items-center gap-2">
              <ImageIcon className="w-5 h-5" />
              <span>{pos.name}</span>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-6">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
        />
        <Button
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex items-center justify-center gap-2"
        >
          <Upload className="w-4 h-4" />
          Upload Image
        </Button>
      </div>
    </div>
  );
}
