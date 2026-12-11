"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Check, Sparkles, Users, UtensilsCrossed } from "lucide-react";
import { useMenuSelection } from "@/components/providers/MenuSelectionProvider";
import type { CateringPackage } from "@/lib/types";

export function PackageExplorer({
  packages,
}: {
  packages: CateringPackage[];
}) {
  const router = useRouter();
  const { setSelectedPackageName } = useMenuSelection();
  const [filterCat, setFilterCat] = useState("All");

  const categories = useMemo(() => {
    return ["All", ...Array.from(new Set(packages.map((p) => p.category)))];
  }, [packages]);

  const visible = useMemo(() => {
    if (filterCat === "All") return packages;
    return packages.filter((p) => p.category === filterCat);
  }, [packages, filterCat]);

  const handleEnquire = (pkg: CateringPackage) => {
    setSelectedPackageName(pkg.name);
    router.push(
      `/booking?package=${encodeURIComponent(pkg.name)}&catering=${encodeURIComponent(
        pkg.name
      )}`
    );
  };

  return (
    <div>
      <div className="mb-10 flex flex-wrap items-center justify-center gap-2.5">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCat(cat)}
            className={`border px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
              filterCat === cat
                ? "border-[#98845E] bg-[#4C5039] text-[#FAF7F2]"
                : "border-[#98845E]/35 bg-white text-[#4C5039] hover:border-[#98845E] hover:bg-[#EFE8DF]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {visible.map((pkg) => (
          <article
            key={pkg.id}
            className="editorial-card flex flex-col justify-between overflow-hidden"
          >
            <div>
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#EFE8DF]">
                <Image
                  src={pkg.imageUrl}
                  alt={pkg.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute left-4 top-4 flex items-center gap-2">
                  <span className="border border-[#98845E] bg-[#FAF7F2]/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4C5039]">
                    {pkg.category}
                  </span>
                  {pkg.isFeatured && (
                    <span className="inline-flex items-center gap-1 border border-[#D6C5B5] bg-[#4C5039] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FAF7F2]">
                      <Sparkles className="h-3 w-3 text-[#D6C5B5]" />
                      <span>Signature</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="p-7 sm:p-8">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#23261A]">
                    {pkg.name}
                  </h2>
                  <div className="text-right">
                    {typeof pkg.pricePerPerson === "number" ? (
                      <span className="font-serif text-xl font-semibold text-[#4C5039]">
                        ₹{pkg.pricePerPerson.toLocaleString("en-IN")}{" "}
                        <span className="text-xs font-sans font-normal text-[#5A5E4B]">
                          / guest
                        </span>
                      </span>
                    ) : (
                      <span className="border border-[#98845E]/40 bg-[#EFE8DF] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4C5039]">
                        Custom Quote on Enquiry
                      </span>
                    )}
                  </div>
                </div>

                {pkg.minGuests && (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#98845E] font-medium uppercase tracking-[0.14em]">
                    <Users className="h-3.5 w-3.5" />
                    <span>Minimum Recommended Guests: {pkg.minGuests}</span>
                  </p>
                )}

                <p className="mt-3 text-sm leading-relaxed text-[#5A5E4B]">
                  {pkg.description}
                </p>

                <div className="mt-6 border-t border-[#98845E]/25 pt-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#98845E] mb-3">
                    Package Highlights
                  </p>
                  <ul className="space-y-2">
                    {pkg.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-[#23261A]"
                      >
                        <Check className="h-4 w-4 shrink-0 text-[#4C5039] mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 px-7 pb-7 sm:px-8 sm:pb-8">
              <button
                type="button"
                onClick={() => handleEnquire(pkg)}
                className="flex-1 border border-[#98845E] bg-[#4C5039] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF7F2] hover:bg-[#383B29] transition-colors"
              >
                Enquire This Package
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedPackageName(pkg.name);
                  router.push("/menu");
                }}
                className="inline-flex items-center justify-center gap-2 border border-[#98845E]/50 px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#4C5039] hover:bg-[#EFE8DF] transition-colors"
              >
                <UtensilsCrossed className="h-3.5 w-3.5" />
                <span>Customize Menu</span>
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
