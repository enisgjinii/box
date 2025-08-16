"use client"

import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"

import { cn } from "@/lib/utils"

const Tabs = TabsPrimitive.Root

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      "inline-flex h-12 items-center justify-center rounded-lg bg-muted/50 p-1 text-muted-foreground",
      "backdrop-blur-sm border border-border/50",
      "relative overflow-hidden",
      "transition-all duration-300 ease-in-out",
      "hover:bg-muted/60",
      className,
    )}
    {...props}
  />
))
TabsList.displayName = TabsPrimitive.List.displayName

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      // Base styles
      "relative inline-flex items-center justify-center gap-2",
      "whitespace-nowrap rounded-md px-4 py-2",
      "text-sm font-medium",
      
      // Default state
      "text-muted-foreground/70",
      "hover:text-foreground/90",
      "hover:bg-background/50",
      
      // Active state
      "data-[state=active]:text-foreground",
      "data-[state=active]:bg-background",
      "data-[state=active]:shadow-sm",
      
      // Active indicator
      "before:absolute before:bottom-0 before:left-0 before:right-0",
      "before:h-[2px] before:rounded-full",
      "before:bg-primary/70",
      "before:transform before:scale-x-0",
      "before:transition-transform before:duration-300",
      "data-[state=active]:before:scale-x-100",
      
      // Transitions
      "transition-all duration-300",
      "motion-reduce:transition-none",
      
      // Focus styles
      "ring-offset-background",
      "focus-visible:outline-none focus-visible:ring-2",
      "focus-visible:ring-ring focus-visible:ring-offset-2",
      
      // Disabled state
      "disabled:pointer-events-none disabled:opacity-50",
      
      className,
    )}
    {...props}
  />
))
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      // Base styles
      "mt-4 relative",
      
      // Transitions and animations
      "transition-all duration-300 ease-in-out",
      "data-[state=inactive]:opacity-0 data-[state=inactive]:translate-y-2",
      "data-[state=active]:opacity-100 data-[state=active]:translate-y-0",
      
      // Focus styles
      "ring-offset-background",
      "focus-visible:outline-none focus-visible:ring-2",
      "focus-visible:ring-ring focus-visible:ring-offset-2",
      
      // Optional backdrop blur for depth
      "backdrop-blur-[2px]",
      
      className,
    )}
    {...props}
  />
))
TabsContent.displayName = TabsPrimitive.Content.displayName

export { Tabs, TabsList, TabsTrigger, TabsContent }
