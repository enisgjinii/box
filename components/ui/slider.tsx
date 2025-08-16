"use client"

import * as React from "react"
import * as SliderPrimitive from "@radix-ui/react-slider"

import { cn } from "@/lib/utils"

interface EnhancedSliderProps extends React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> {
  showTooltip?: boolean;
  formatTooltip?: (value: number) => string;
}

const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  EnhancedSliderProps
>(({ className, showTooltip = false, formatTooltip = (v) => v.toString(), ...props }, ref) => {
  const [isDragging, setIsDragging] = React.useState(false);
  const [tooltipValue, setTooltipValue] = React.useState(props.defaultValue || props.value || 0);

  return (
    <SliderPrimitive.Root
      ref={ref}
      className={cn(
        "relative flex w-full touch-none select-none items-center",
        "transition-all duration-200",
        className
      )}
      onValueChange={(value) => {
        setTooltipValue(Array.isArray(value) ? value[0] : value);
        props.onValueChange?.(value);
      }}
      {...props}
    >
      <SliderPrimitive.Track 
        className={cn(
          "relative h-2 w-full grow overflow-hidden rounded-full bg-secondary",
          "transition-all duration-200 hover:bg-secondary/80"
        )}
      >
        <SliderPrimitive.Range className="absolute h-full bg-primary transition-all duration-200" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb 
        className={cn(
          "block h-5 w-5 rounded-full border-2 border-primary bg-background",
          "ring-offset-background transition-all duration-200",
          "hover:scale-110 active:scale-95",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          "disabled:pointer-events-none disabled:opacity-50",
          isDragging && "scale-110"
        )}
        onMouseDown={() => setIsDragging(true)}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
      >
        {showTooltip && isDragging && (
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded bg-primary text-primary-foreground text-xs whitespace-nowrap">
            {formatTooltip(tooltipValue as number)}
          </div>
        )}
      </SliderPrimitive.Thumb>
    </SliderPrimitive.Root>
  );
});

Slider.displayName = SliderPrimitive.Root.displayName;

export { Slider }
