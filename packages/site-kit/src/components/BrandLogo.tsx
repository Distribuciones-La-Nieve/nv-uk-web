import Image from "next/image";
import { cn } from "../lib/cn";
import type { SiteLogoConfig } from "../config/types";

/** Displays the original brand mark directly, without decorative containers. */
export function BrandLogo({
  logo,
  size = "navigation",
  className,
}: {
  logo: SiteLogoConfig;
  size?: "navigation" | "footer";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative block shrink-0",
        size === "navigation" ? "h-full w-full" : "h-20 w-48",
        className
      )}
    >
      <Image
        src={logo.src}
        alt={logo.alt}
        fill
        loading={size === "navigation" ? "eager" : "lazy"}
        sizes={
          size === "navigation" ? "(min-width: 80rem) 146px, 117px" : "192px"
        }
        className={cn(
          logo.display === "cropped-square"
            ? "object-cover object-top"
            : "object-contain object-left"
        )}
      />
    </span>
  );
}
