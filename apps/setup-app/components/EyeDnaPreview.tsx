import type { EyeDNA } from "@ai-pet/shared";

export function EyeDnaPreview({ eyeDNA }: { eyeDNA: EyeDNA }) {
  return (
    <div className="eye-preview">
      {["left", "right"].map((side) => (
        <div
          key={side}
          className="preview-eye"
          data-shape={eyeDNA.baseShape}
          style={{
            transform:
              eyeDNA.symmetryMode === "slightly-offset" && side === "right"
                ? "translateY(4px) rotate(4deg)"
                : undefined
          }}
        >
          <div
            className="preview-glow"
            style={{
              opacity: Math.max(0.22, eyeDNA.baseGlow * 2.6)
            }}
          />
          <div className="preview-iris" />
          <div
            className="preview-pupil"
            style={{
              inset: eyeDNA.pupilStyle === "large-dot" ? "34%" : "40%"
            }}
          />
        </div>
      ))}
    </div>
  );
}
