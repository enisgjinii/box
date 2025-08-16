import React from 'react';
import { Card } from './ui/card';
import { cn } from '@/lib/utils';

interface PresetOption {
  id: string;
  name: string;
  image: string;
  description?: string;
}

const presets: PresetOption[] = [
  {
    id: 'black-and-white',
    name: 'BLACK AND WHITE',
    image: '/assets/presets/black-white-glove.png',
    description: 'Classic black and white design'
  },
  {
    id: 'leaders-theme',
    name: 'LEADERS THEME',
    image: '/assets/presets/leaders-theme-glove.png',
    description: 'Professional Leaders branded design'
  }
];

interface PresetSelectorProps {
  onSelect: (preset: PresetOption) => void;
  selectedId?: string;
}

export function PresetSelector({ onSelect, selectedId }: PresetSelectorProps) {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8">
      <div className="space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">SELECT PRESET</h1>
          <p className="text-muted-foreground">
            Choose a preset design to start customizing your boxing gloves
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8">
          {presets.map((preset) => (
            <Card
              key={preset.id}
              className={cn(
                "group relative overflow-hidden cursor-pointer transition-all duration-300",
                "hover:shadow-xl hover:scale-[1.02]",
                "active:scale-[0.98]",
                selectedId === preset.id && "ring-2 ring-primary",
              )}
              onClick={() => onSelect(preset)}
            >
              <div className="aspect-square relative">
                <img
                  src={preset.image}
                  alt={preset.name}
                  className="object-contain w-full h-full p-8 transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-background/90 to-background/0 p-4">
                <h3 className="text-lg font-semibold text-center tracking-wide">
                  {preset.name}
                </h3>
                {preset.description && (
                  <p className="text-sm text-center text-muted-foreground mt-1">
                    {preset.description}
                  </p>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
