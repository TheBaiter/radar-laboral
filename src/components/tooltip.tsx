"use client";

import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { forwardRef, type ComponentPropsWithoutRef, type ElementRef } from "react";

export const TooltipProvider = TooltipPrimitive.Provider;
export const TooltipTrigger = TooltipPrimitive.Trigger;

/** Keeps every local tooltip self-contained so no route can omit its Radix provider. */
export function Tooltip({ children, ...props }: ComponentPropsWithoutRef<typeof TooltipPrimitive.Root>) {
  return <TooltipPrimitive.Provider delayDuration={350}><TooltipPrimitive.Root {...props}>{children}</TooltipPrimitive.Root></TooltipPrimitive.Provider>;
}

export const TooltipContent = forwardRef<
  ElementRef<typeof TooltipPrimitive.Content>,
  ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(function TooltipContent({ className = "", sideOffset = 6, ...props }, ref) {
  return <TooltipPrimitive.Content ref={ref} sideOffset={sideOffset} className={`tooltip-content ${className}`} {...props} />;
});

