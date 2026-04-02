import type { ResolvedPetVisualState } from "@/lib/pet/resolvePetVisualState";

export function PetBody({ visualState }: { visualState: ResolvedPetVisualState }) {
  return (
    <>
      <div className="pet-body-variant pet-body-softblob" data-active={visualState.bodyStyleId === "soft_blob_flow"} />
      <div className="pet-body-variant pet-body-ribbon" data-active={visualState.bodyStyleId === "liquid_wave_ribbon"}>
        <div className="pet-wave-ribbon pet-wave-ribbon-primary" />
        <div className="pet-wave-ribbon pet-wave-ribbon-secondary" />
        <div className="pet-wave-ribbon pet-wave-ribbon-tertiary" />
      </div>
      <div className="pet-body-variant pet-body-fluid-shell" data-active={visualState.eyeStyleId === "star_oval_magic"}>
        <div className="pet-body-fluid-blob pet-body-fluid-blob-a" />
        <div className="pet-body-fluid-blob pet-body-fluid-blob-b" />
        <div className="pet-body-fluid-blob pet-body-fluid-blob-c" />
      </div>
    </>
  );
}
