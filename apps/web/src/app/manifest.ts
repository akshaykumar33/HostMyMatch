import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HostMyMatch",
    short_name: "HostMyMatch",
    description: "Run tournaments for every sport and esport.",
    start_url: "/",
    display: "standalone",
    background_color: "#14132b",
    theme_color: "#14132b",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
