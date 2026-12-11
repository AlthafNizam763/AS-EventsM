import React from "react";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  light?: boolean;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
  light = false,
  className = "",
}: SectionHeadingProps) {
  const alignCls =
    align === "center" ? "text-center mx-auto items-center" : "text-left items-start";

  return (
    <div className={`flex flex-col max-w-2xl ${alignCls} ${className}`}>
      {eyebrow && (
        <div className="inline-flex items-center gap-3 mb-3">
          <span className="h-[1px] w-7 bg-[#98845E]" />
          <span
            className={`text-[11px] font-semibold uppercase tracking-[0.26em] ${
              light ? "text-[#D6C5B5]" : "text-[#98845E]"
            }`}
          >
            {eyebrow}
          </span>
          {align === "center" && <span className="h-[1px] w-7 bg-[#98845E]" />}
        </div>
      )}
      <h2
        className={`font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-medium leading-[1.14] tracking-tight ${
          light ? "text-[#FAF7F2]" : "text-[#23261A]"
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-4 text-sm sm:text-base leading-relaxed ${
            light ? "text-[#D6C5B5]/90" : "text-[#5A5E4B]"
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
