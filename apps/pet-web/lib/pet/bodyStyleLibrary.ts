export const DEFAULT_BODY_STYLE = "soft_blob_flow" as const;

export type BodyStyleId = typeof DEFAULT_BODY_STYLE | "liquid_wave_ribbon";

export type BodyStyleDefinition = {
  id: BodyStyleId;
  rendererMode: "softBlob" | "waveRibbon";
  glow: number;
  blur: number;
  contrast: number;
  motion: "drift" | "idlePulse" | "flow";
  palette: [string, string, string];
  bodyScale: number;
  wobble: number;
};

export const bodyStyleLibrary: Record<BodyStyleId, BodyStyleDefinition> = {
  soft_blob_flow: {
    id: "soft_blob_flow",
    rendererMode: "softBlob",
    glow: 0.2,
    blur: 24,
    contrast: 0.72,
    motion: "drift",
    palette: ["#7aa7ff", "#5f76ff", "#b6d3ff"],
    bodyScale: 0.995,
    wobble: 0.55
  },
  liquid_wave_ribbon: {
    id: "liquid_wave_ribbon",
    rendererMode: "waveRibbon",
    glow: 0.4,
    blur: 18,
    contrast: 1.2,
    motion: "flow",
    palette: ["#00d9ff", "#4d7dff", "#d14cff"],
    bodyScale: 1.02,
    wobble: 1.1
  }
};
