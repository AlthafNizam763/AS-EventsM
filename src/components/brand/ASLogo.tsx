import React from "react";
import Image from "next/image";

interface ASLogoProps {
  variant?: "dark" | "light";
  showTagline?: boolean;
  compact?: boolean;
  className?: string;
}

export function ASLogo({
  variant = "dark",
  showTagline = false,
  compact = false,
  className = "",
}: ASLogoProps) {
  const isLight = variant === "light";
  const primaryText = isLight ? "text-[#FAF7F2]" : "text-[#4C5039]";
  const subText = isLight ? "text-[#D6C5B5]" : "text-[#98845E]";

  return (
    <div
      className={`inline-flex items-center gap-2.5 xl:gap-3 select-none shrink-0 ${className}`}
    >
      <div
        className={`relative shrink-0 flex items-center justify-center transition-colors ${
          isLight
            ? "px-1 py-0.5"
            : "bg-[#4C5039] border border-[#98845E]/80 px-2 py-1 shadow-xs"
        }`}
      >
        <Image
          src="/images/as-logo.png"
          alt="A.S Event Management Logo"
          width={compact ? 52 : 64}
          height={compact ? 30 : 37}
          priority
          className="h-auto w-[48px] sm:w-[54px] xl:w-[64px] object-contain"
        />
      </div>

      {!compact && (
        <div className="flex flex-col leading-none whitespace-nowrap">
          <span
            className={`font-serif text-[14px] sm:text-[15px] xl:text-[17px] font-semibold tracking-[0.05em] xl:tracking-[0.07em] uppercase ${primaryText}`}
          >
            A.S Event Management
          </span>
          {showTagline ? (
            <span
              className={`mt-1 text-[9px] sm:text-[10px] tracking-[0.18em] uppercase ${subText}`}
            >
              Creating Moments, Crafting Memories
            </span>
          ) : (
            <span
              className={`mt-1 text-[9px] xl:text-[10px] tracking-[0.18em] uppercase ${subText}`}
            >
              Ayoor • Kollam • Kerala
            </span>
          )}
        </div>
      )}
    </div>
  );
}
