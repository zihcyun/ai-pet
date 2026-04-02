import type { ResolvedPetVisualState } from "@/lib/pet/resolvePetVisualState";

export function PetEffects({ visualState }: { visualState: ResolvedPetVisualState }) {
  return (
    <>
      <div className="pet-effect-layer pet-effect-softglow" data-active={visualState.effect === "softGlow"} />
      <div className="pet-effect-layer pet-effect-pulse" data-active={visualState.effect === "colorPulse"} />
      <div className="pet-effect-layer pet-effect-shake" data-active={visualState.effect === "shake"} />
      <div className="pet-effect-layer pet-effect-fire" data-active={visualState.effect === "fire"} />
    </>
  );
}
