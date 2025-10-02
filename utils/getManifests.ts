import { ManifestoConsolidado } from "@/app/manifesto";

export function getManifests(): ManifestoConsolidado[] {
  // Server-side rendering protection
  if (typeof window === "undefined") {
    return [];
  }
  
  try {
    const manifests = (window as { manifestsUnique?: ManifestoConsolidado[] }).manifestsUnique;
    return Array.isArray(manifests) ? manifests : [];
  } catch (error) {
    console.error("Error accessing manifests:", error);
    return [];
  }
}