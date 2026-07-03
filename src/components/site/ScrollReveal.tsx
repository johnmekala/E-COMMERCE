import { useEffect, useRef, useState, type ReactNode } from "react";

interface ScrollRevealProps {
  children: ReactNode;
  variant?: "fade-up" | "fade-in" | "scale-up";
  delay?: number; // in ms
  duration?: number; // in ms
  threshold?: number;
  className?: string;
}

export function ScrollReveal({
  children,
  variant = "fade-up",
  delay = 0,
  duration = 800,
  threshold = 0.05,
  className = "",
}: ScrollRevealProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsMounted(true);
    
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (elementRef.current) {
            observer.unobserve(elementRef.current);
          }
        }
      },
      { threshold }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => {
      if (elementRef.current) {
        observer.unobserve(elementRef.current);
      }
    };
  }, [threshold]);

  const getVariantStyles = () => {
    if (!isMounted) return ""; // SSR fallback
    
    switch (variant) {
      case "fade-in":
        return isVisible 
          ? "opacity-100 filter-none" 
          : "opacity-0 blur-sm";
      case "scale-up":
        return isVisible 
          ? "opacity-100 scale-100 filter-none" 
          : "opacity-0 scale-[0.97] blur-[2px]";
      case "fade-up":
      default:
        return isVisible 
          ? "opacity-100 translate-y-0 filter-none" 
          : "opacity-0 translate-y-6 blur-[1px]";
    }
  };

  const transitionStyle = {
    transitionProperty: "opacity, transform, filter",
    transitionDuration: `${duration}ms`,
    transitionDelay: `${delay}ms`,
    transitionTimingFunction: "var(--ease-premium-out)",
  };

  return (
    <div
      ref={elementRef}
      style={transitionStyle}
      className={`${getVariantStyles()} ${className}`}
    >
      {children}
    </div>
  );
}
