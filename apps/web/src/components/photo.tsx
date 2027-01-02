import Image from "next/image";
import { PHOTOS, photoUrl, type PhotoKey } from "@/lib/photos";

/**
 * A full-bleed photo graded with the theme's field colour, fading into the ground so type on top always
 * meets contrast. Put it inside data-mode="dark" when text sits on it. `fade` picks where the dark falls.
 */
export function Photo({ photo, className = "", priority = false, fade = "bottom", tint = true, sizes = "100vw" }: {
  photo: PhotoKey; className?: string; priority?: boolean; fade?: "bottom" | "left" | "full" | "none"; tint?: boolean; sizes?: string;
}) {
  const gradient = {
    bottom: "bg-gradient-to-t from-ground via-ground/55 to-transparent",
    left: "bg-gradient-to-r from-ground via-ground/75 to-ground/5",
    full: "bg-ground/70",
    none: "hidden",
  }[fade];
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      <Image src={photoUrl(photo, 2000)} alt={PHOTOS[photo].alt} fill priority={priority} sizes={sizes} style={{ objectPosition: PHOTOS[photo].focus }} className="object-cover grayscale-[15%]" />
      {tint && <div aria-hidden className="absolute inset-0 bg-field mix-blend-multiply opacity-25" />}
      <div aria-hidden className={`absolute inset-0 ${gradient}`} />
    </div>
  );
}
