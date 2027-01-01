import Image from "next/image";
import { PHOTOS, photoUrl, type PhotoKey } from "@/lib/photos";

/**
 * A full-bleed photo with the Matchnight grade: a blue duotone wash and a fade into night,
 * so type on top always meets contrast. `fade` picks where the dark falls.
 */
export function Photo({ photo, className = "", priority = false, fade = "bottom", tint = true, sizes = "100vw" }: {
  photo: PhotoKey; className?: string; priority?: boolean; fade?: "bottom" | "left" | "full"; tint?: boolean; sizes?: string;
}) {
  const gradient = {
    bottom: "bg-gradient-to-t from-ground via-ground/60 to-ground/10",
    left: "bg-gradient-to-r from-ground via-ground/75 to-ground/5",
    full: "bg-ground/70",
  }[fade];
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      <Image src={photoUrl(photo, 2000)} alt={PHOTOS[photo].alt} fill priority={priority} sizes={sizes} className="object-cover grayscale-[35%] contrast-110" />
      {tint && <div aria-hidden className="absolute inset-0 bg-field mix-blend-multiply opacity-45" />}
      <div aria-hidden className={`absolute inset-0 ${gradient}`} />
    </div>
  );
}
