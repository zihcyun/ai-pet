import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { ResolvedPetVisualState } from "@/lib/pet/resolvePetVisualState";

export function PetEyes({ visualState }: { visualState: ResolvedPetVisualState }) {
  const eyesWrapRef = useRef<HTMLDivElement | null>(null);
  const [isReady, setIsReady] = useState(false);
  const isStarOvalVariant = visualState.eyeStyleId === "star_oval_magic";
  const eyeWidthPx = visualState.eyeStyle.id === "star_oval_magic" ? 52 : 56;
  const baseEyeOffsetPx = useMemo(() => {
    const resolvedSpacing = Math.max(visualState?.eyeState?.eyeSpacing ?? 24, 0);
    return Math.max((eyeWidthPx + resolvedSpacing) * 0.5, 10);
  }, [eyeWidthPx, visualState?.eyeState?.eyeSpacing]);
  const eyeSpacing = baseEyeOffsetPx;
  const starEyeOffsetPx = useMemo(() => Math.max(baseEyeOffsetPx * 0.5, 10), [baseEyeOffsetPx]);
  const highlightOpacity =
    resolveHighlightOpacity(visualState.visualEmotion, visualState.eyeStyle.highlightStyle) * visualState.eyeDNA.highlightIntensity;
  const irisOpacity = resolveIrisOpacity(visualState.visualEmotion);
  const stableDeps = useMemo(
    () => [
      visualState?.eyeStyleId ?? "",
      visualState?.eyeStyle?.id ?? "",
      visualState?.persona ?? "",
      visualState?.eyeDNA?.irisStyle ?? "",
      visualState?.eyeDNA?.highlightStyle ?? "",
      visualState?.eyeDNA?.rarityFx ?? "",
      visualState?.eyeState?.eyeSpacing ?? 0,
      visualState?.eyeState?.blinkDuration ?? 0
    ],
    [
      visualState?.eyeStyleId,
      visualState?.eyeStyle?.id,
      visualState?.persona,
      visualState?.eyeDNA?.irisStyle,
      visualState?.eyeDNA?.highlightStyle,
      visualState?.eyeDNA?.rarityFx,
      visualState?.eyeState?.eyeSpacing,
      visualState?.eyeState?.blinkDuration
    ]
  );

  const eyeStyle = {
    "--eyes-uniform-scale": "2",
    "--pupil-x": `${visualState.eyeState.pupilX}%`,
    "--pupil-y": `${visualState.eyeState.pupilY}%`,
    "--eye-scale": `${visualState.eyeState.eyeScale}`,
    "--lid-scale-y": `${visualState.eyeState.lidScaleY}`,
    "--eye-opacity": `${visualState.eyeState.eyeOpacity}`,
    "--eye-glow": `${visualState.eyeState.eyeGlow}`,
    "--eye-shift-left": `${eyeSpacing}px`,
    "--eye-shift-right": `${eyeSpacing}px`,
    "--eye-offset-y": `${visualState.eyeState.eyeOffsetY}px`,
    "--pupil-scale": `${visualState.eyeState.pupilScale}`,
    "--pupil-scale-x": `${visualState.eyeStyle.pupilScaleX}`,
    "--pupil-scale-y": `${visualState.eyeStyle.pupilScaleY}`,
    "--eye-rotation": `${visualState.eyeStyle.eyeRotation}deg`,
    "--iris-color": visualState.orbColor1,
    "--iris-opacity": `${irisOpacity}`,
    "--highlight-opacity": `${highlightOpacity}`,
    "--accent-dot-size": `${visualState.eyeStyle.accentDotSize ?? 0.1}`,
    "--accent-dot-x": `${visualState.eyeStyle.accentDotX ?? 72}%`,
    "--accent-dot-y": `${visualState.eyeStyle.accentDotY ?? 68}%`,
    "--sclera-width-ratio": `${visualState.eyeStyle.scleraWidthRatio ?? 1}`,
    "--sclera-height-ratio": `${visualState.eyeStyle.scleraHeightRatio ?? 1}`,
    "--eye-softness": `${visualState.eyeDNA.softness}`,
    "--iris-blur": `${0.15 + visualState.eyeDNA.softness * 1.8}px`,
    "--highlight-blur": `${0.14 + visualState.eyeDNA.softness * 1.45}px`,
    "--lid-softness-blur": `${0.4 + visualState.eyeDNA.softness * 2.9}px`,
    "--sclera-softness-blur": `${visualState.eyeDNA.softness * 0.42}px`
  } as CSSProperties;

  const blinkStyle = {
    animationDuration: `${visualState.eyeState.blinkDuration}s`
  } as CSSProperties;

  useEffect(() => {
    setIsReady(true);
  }, []);

  useEffect(() => {
    const computedSpacing =
      eyesWrapRef.current != null
        ? getComputedStyle(eyesWrapRef.current).getPropertyValue("--eye-shift-left").trim()
        : "";

    console.log("Eye style:", visualState?.eyeStyleId);
    console.log("eyeSpacing:", eyeSpacing);
    console.log("[PetEyes] style debug", {
      eyeStyleId: visualState.eyeStyleId,
      eyeVariantId: visualState.eyeStyle.id,
      personaId: visualState.persona,
      irisStyle: visualState.eyeDNA.irisStyle,
      highlightStyle: visualState.eyeDNA.highlightStyle,
      rarityFx: visualState.eyeDNA.rarityFx,
      isStarOvalVariant,
      baseEyeOffsetPx,
      starEyeOffsetPx,
      finalEyeSpacing: eyeSpacing,
      leftOffsetPx: -(isStarOvalVariant ? starEyeOffsetPx : eyeSpacing),
      rightOffsetPx: isStarOvalVariant ? starEyeOffsetPx : eyeSpacing,
      finalCssEyeShift: computedSpacing
    });
  }, stableDeps);

  const eyeRenderStyle = {
    transition: isReady ? "transform 0.25s ease" : "none"
  } as CSSProperties;

  return (
    <div
      ref={eyesWrapRef}
      className="pet-eyes-wrap"
      style={eyeStyle}
      data-shape={visualState.eyeDNA.baseShape}
      data-lid={visualState.eyeStyle.eyelidStyle}
      data-symmetry={visualState.eyeDNA.symmetryMode}
      data-temperament={visualState.eyeDNA.temperament}
      data-emotion={visualState.visualEmotion}
      data-eye-style={visualState.eyeStyleId}
      data-iris-style={visualState.eyeDNA.irisStyle}
      data-highlight-style={visualState.eyeDNA.highlightStyle}
      data-rarity-fx={visualState.eyeDNA.rarityFx}
      data-brow-style={visualState.eyeStyle.browStyle}
      data-eye-layout-preset={visualState.eyeDNA.temperament}
    >
      {renderEye("left", visualState, blinkStyle, eyeRenderStyle, starEyeOffsetPx)}
      {renderEye("right", visualState, blinkStyle, eyeRenderStyle, starEyeOffsetPx)}
    </div>
  );
}

function renderEye(
  side: "left" | "right",
  visualState: ResolvedPetVisualState,
  blinkStyle: CSSProperties,
  eyeRenderStyle: CSSProperties,
  starEyeOffsetPx: number
) {
  const eyeSideStyle = resolveEyeSideStyle(side, visualState);

  if (visualState.eyeStyle.id === "star_oval_magic") {
    return renderStarMagicEye(side, visualState, {
      ...blinkStyle,
      ...eyeSideStyle,
      ...eyeRenderStyle,
      transform:
        side === "left"
          ? `translateX(-${starEyeOffsetPx}px) rotate(calc(var(--eye-rotation, 0deg) + 6deg + var(--side-eye-tilt, 0deg))) scale(calc(var(--eye-scale, 1) * var(--side-eye-scale, 1))) scaleY(calc(var(--lid-scale-y, 1) * var(--side-lid-scale-y, 1)))`
          : `translateX(${starEyeOffsetPx}px) rotate(calc(var(--eye-rotation, 0deg) - 6deg + var(--side-eye-tilt, 0deg))) scale(calc(var(--eye-scale, 1) * var(--side-eye-scale, 1))) scaleY(calc(var(--lid-scale-y, 1) * var(--side-lid-scale-y, 1)))`
    });
  }

  return (
    <div
      className={`pet-eye ${side}-eye eye-blink ${visualState.eyeDNA.rarityFx !== "none" ? "eye-rarity" : ""}`}
      style={{
        ...blinkStyle,
        ...eyeSideStyle,
        ...eyeRenderStyle
      }}
      data-pupil-style={resolveDnaPupilStyle(visualState.eyeDNA.pupilStyle, visualState.eyeStyle.pupilShape)}
      data-sclera-shape={visualState.eyeStyle.scleraShape}
      data-iris-style={resolveDnaIrisStyle(visualState.eyeDNA.irisStyle, visualState.eyeStyle.irisStyle)}
      data-iris-enabled={visualState.eyeDNA.irisStyle === "glass" ? "false" : "true"}
      data-highlight-style={resolveDnaHighlightStyle(visualState.eyeDNA.highlightStyle, visualState.eyeStyle.highlightStyle)}
      data-motion-profile={visualState.eyeStyle.motionProfile}
      data-brow-style={visualState.eyeStyle.browStyle}
      data-eye-style={visualState.eyeStyleId}
      data-side={side}
    >
      <div className={`pet-eye-brow pet-eye-brow-${side}`} />
      <div className={`pet-eye-white ${visualState.eyeDNA.rarityFx !== "none" ? "sparkle" : ""}`} />
      <div className="pet-eye-iris" />
      <div className="pupil">
        <svg className="pupil-shape-svg" viewBox="0 0 24 24" aria-hidden="true">
          {renderPupilShape(resolveDnaPupilStyle(visualState.eyeDNA.pupilStyle, visualState.eyeStyle.pupilShape))}
        </svg>
        <div className="pupil-highlight" />
        {showSecondaryHighlight(resolveDnaHighlightStyle(visualState.eyeDNA.highlightStyle, visualState.eyeStyle.highlightStyle)) ? (
          <div className="pupil-highlight pupil-highlight-secondary" />
        ) : null}
      </div>
      {visualState.eyeStyle.accentDot ? <div className="pet-eye-accent" /> : null}
      <div className="pet-eye-lid" />
    </div>
  );
}

function renderStarMagicEye(
  side: "left" | "right",
  visualState: ResolvedPetVisualState,
  blinkStyle: CSSProperties
) {
  const inwardBiasX = side === "left" ? 2.5 : -2.5;
  const suffix = side === "left" ? "L" : "R";
  const whiteGradientId = `starMagicWhite${suffix}`;
  const whiteGlowId = `starMagicWhiteGlow${suffix}`;
  const starGradientId = `starMagicStar${suffix}`;
  const ovalShadowId = `starMagicOvalShadow${suffix}`;
  const starShadowId = `starMagicStarShadow${suffix}`;
  const beadShadowId = `starMagicBeadShadow${suffix}`;

  return (
    <div
      className={`pet-eye ${side}-eye eye-blink ${visualState.eyeDNA.rarityFx !== "none" ? "eye-rarity" : ""}`}
      style={blinkStyle}
      data-pupil-style={resolveDnaPupilStyle(visualState.eyeDNA.pupilStyle, visualState.eyeStyle.pupilShape)}
      data-sclera-shape={visualState.eyeStyle.scleraShape}
      data-iris-style={resolveDnaIrisStyle(visualState.eyeDNA.irisStyle, visualState.eyeStyle.irisStyle)}
      data-iris-enabled={visualState.eyeDNA.irisStyle === "glass" ? "false" : "true"}
      data-highlight-style={resolveDnaHighlightStyle(visualState.eyeDNA.highlightStyle, visualState.eyeStyle.highlightStyle)}
      data-motion-profile={visualState.eyeStyle.motionProfile}
      data-brow-style={visualState.eyeStyle.browStyle}
      data-eye-style={visualState.eyeStyleId}
      data-side={side}
    >
      <div className="pet-eye-depth-glow" />
      <svg className="pet-eye-star-magic-svg pet-eye-star-magic-sclera-svg" viewBox="0 0 54 72" aria-hidden="true">
        <defs>
          <linearGradient id={whiteGradientId} x1="18%" y1="14%" x2="78%" y2="90%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="42%" stopColor="#fbfbfd" />
            <stop offset="78%" stopColor="#eef1f6" />
            <stop offset="100%" stopColor="#dfe5ee" />
          </linearGradient>
          <radialGradient id={whiteGlowId} cx="34%" cy="28%" r="84%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.62)" />
            <stop offset="48%" stopColor="rgba(255,255,255,0.18)" />
            <stop offset="100%" stopColor="rgba(170,188,220,0.12)" />
          </radialGradient>
          <linearGradient id={starGradientId} x1="22%" y1="18%" x2="80%" y2="86%">
            <stop offset="0%" stopColor="#2b2b2f" />
            <stop offset="26%" stopColor="#16171b" />
            <stop offset="100%" stopColor="#060608" />
          </linearGradient>
          <filter id={ovalShadowId} x="-18%" y="-12%" width="136%" height="136%">
            <feDropShadow dx="0" dy="1.3" stdDeviation="1.5" floodColor="#000000" floodOpacity="0.18" />
          </filter>
          <filter id={starShadowId} x="-24%" y="-24%" width="148%" height="148%">
            <feDropShadow dx="0" dy="0.9" stdDeviation="0.9" floodColor="#000000" floodOpacity="0.28" />
          </filter>
          <filter id={beadShadowId} x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="0.8" stdDeviation="0.7" floodColor="#000000" floodOpacity="0.24" />
          </filter>
        </defs>

        <g transform={side === "left" ? "rotate(-4 27 36)" : "rotate(2 27 36)"}>
          <ellipse cx="27" cy="36" rx="22.4" ry="39.8" fill={`url(#${whiteGradientId})`} filter={`url(#${ovalShadowId})`} />
          <ellipse cx="27" cy="36" rx="21.6" ry="38.6" fill={`url(#${whiteGlowId})`} />
          <ellipse cx="24.4" cy="21.6" rx="11.6" ry="17.9" fill="rgba(255,255,255,0.34)" />
          <ellipse cx="30.1" cy="52.4" rx="17.7" ry="23.8" fill="rgba(118,136,166,0.08)" />
          <ellipse cx="27" cy="36" rx="20.7" ry="37.4" fill="none" stroke="rgba(255,255,255,0.38)" strokeWidth="0.45" />
        </g>
      </svg>

      <svg className="pet-eye-star-magic-svg pet-eye-star-magic-content-svg" viewBox="0 0 54 72" aria-hidden="true">
        <defs>
          <linearGradient id={starGradientId} x1="22%" y1="18%" x2="80%" y2="86%">
            <stop offset="0%" stopColor="#2b2b2f" />
            <stop offset="26%" stopColor="#16171b" />
            <stop offset="100%" stopColor="#060608" />
          </linearGradient>
          <filter id={starShadowId} x="-24%" y="-24%" width="148%" height="148%">
            <feDropShadow dx="0" dy="0.9" stdDeviation="0.9" floodColor="#000000" floodOpacity="0.28" />
          </filter>
          <filter id={beadShadowId} x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="0.8" stdDeviation="0.7" floodColor="#000000" floodOpacity="0.24" />
          </filter>
        </defs>

        <g transform={side === "left" ? "rotate(-4 27 36)" : "rotate(2 27 36)"}>
            <g filter={`url(#${starShadowId})`} transform={`translate(${1.1 + inwardBiasX} -1.2)`}>
              <path
                d="M23.8 17.4
                   C25.1 20.9 26.1 23.9 28.1 27.4
                   C31.6 28.4 34.5 29.3 37 30.8
                   C34.5 32.4 31.5 33.2 28.1 34.3
                   C26.3 38 25.3 41.1 24.1 44.5
                   C22.9 41.1 22 38.1 20.2 34.3
                   C16.8 33.2 13.7 32.4 11.2 30.8
                   C13.7 29.3 16.7 28.4 20.2 27.4
                   C22.1 23.9 23 20.8 23.8 17.4Z"
                fill={`url(#${starGradientId})`}
              />
              <path
                d="M22.9 21.3
                   C23.8 23.9 24.4 25.8 25.6 28.3
                   C28 29 30 29.6 31.9 30.7
                   C30 31.7 27.9 32.3 25.6 33.2
                   C24.4 35.8 23.8 38 23 40.5
                   C22.2 38 21.5 35.9 20.4 33.2
                   C18 32.4 15.9 31.8 14 30.7
                   C15.9 29.6 18 29 20.4 28.3
                   C21.5 25.8 22.1 23.8 22.9 21.3Z"
                fill="rgba(255,255,255,0.13)"
              />
              <ellipse cx="20.6" cy="21.8" rx="2.4" ry="1.4" fill="rgba(255,255,255,0.22)" transform="rotate(-26 20.6 21.8)" />
            </g>

            <g filter={`url(#${beadShadowId})`} transform={`translate(${inwardBiasX} 0)`}>
              <circle cx="34.6" cy="42.7" r="2.9" fill="#070709" />
              <circle cx="33.65" cy="41.72" r="0.82" fill="rgba(255,255,255,0.34)" />
            </g>
        </g>
      </svg>
    </div>
  );
}

function resolveEyeSideStyle(side: "left" | "right", visualState: ResolvedPetVisualState) {
  const direction = side === "left" ? -1 : 1;
  const asymmetry = visualState.eyeDNA.asymmetry;
  const sideEyeScale = clamp(1 + direction * asymmetry * 0.1, 0.88, 1.16);
  const sideLidScaleY = clamp(1 + direction * asymmetry * 0.34, 0.76, 1.18);
  const upperLidCover = clamp((1 - visualState.eyeDNA.eyelidOpenRatio * sideLidScaleY) * 74, 0, 22);
  const lowerLidCover = clamp((1 - visualState.eyeDNA.eyelidOpenRatio * sideLidScaleY) * 24, 0, 10);

  return {
    "--side-eye-scale": `${sideEyeScale}`,
    "--side-lid-scale-y": `${sideLidScaleY}`,
    "--upper-lid-cover": `${upperLidCover}%`,
    "--lower-lid-cover": `${lowerLidCover}%`,
    "--pupil-side-offset-x": `${direction * asymmetry * 6}px`,
    "--pupil-side-offset-y": `${direction * asymmetry * -2.4}px`,
    "--side-eye-tilt": `${direction * asymmetry * 6}deg`
  } as CSSProperties;
}

function renderPupilShape(shape: ResolvedPetVisualState["eyeStyle"]["pupilShape"]) {
  switch (shape) {
    case "star":
      return (
        <path
          d="M12 1 14.2 8.1 21.8 12 14.2 15.9 12 23 9.8 15.9 2.2 12 9.8 8.1Z"
          fill="#080808"
        />
      );
    case "x":
      return (
        <>
          <path d="M4.6 4.8 19.4 19.2" stroke="#080808" strokeWidth="5.2" strokeLinecap="round" />
          <path d="M19.4 4.8 4.6 19.2" stroke="#080808" strokeWidth="5.2" strokeLinecap="round" />
        </>
      );
    case "round":
    default:
      return <circle cx="12" cy="12" r="8.4" fill="#080808" />;
  }
}

function showSecondaryHighlight(highlightStyle: ResolvedPetVisualState["eyeStyle"]["highlightStyle"]) {
  return highlightStyle === "doubleGloss";
}

function resolveDnaPupilStyle(
  pupilStyle: ResolvedPetVisualState["eyeDNA"]["pupilStyle"],
  fallbackShape: ResolvedPetVisualState["eyeStyle"]["pupilShape"]
): ResolvedPetVisualState["eyeStyle"]["pupilShape"] {
  if (pupilStyle === "large-dot" || pupilStyle === "dot") {
    return "round";
  }

  return fallbackShape;
}

function resolveDnaIrisStyle(
  irisStyle: ResolvedPetVisualState["eyeDNA"]["irisStyle"],
  fallbackStyle: ResolvedPetVisualState["eyeStyle"]["irisStyle"]
): ResolvedPetVisualState["eyeStyle"]["irisStyle"] {
  if (irisStyle === "softGradient" || irisStyle === "luminous") {
    return "softTint";
  }

  if (irisStyle === "glass") {
    return "none";
  }

  return fallbackStyle;
}

function resolveDnaHighlightStyle(
  highlightStyle: ResolvedPetVisualState["eyeDNA"]["highlightStyle"],
  fallbackStyle: ResolvedPetVisualState["eyeStyle"]["highlightStyle"]
): ResolvedPetVisualState["eyeStyle"]["highlightStyle"] {
  if (highlightStyle === "double") {
    return "doubleGloss";
  }

  if (highlightStyle === "single") {
    return "low";
  }

  return fallbackStyle;
}

function resolveHighlightOpacity(
  visualEmotion: ResolvedPetVisualState["visualEmotion"],
  highlightStyle: ResolvedPetVisualState["eyeStyle"]["highlightStyle"]
) {
  if (highlightStyle === "none") return 0;
  if (highlightStyle === "low") return 0.54;
  if (highlightStyle === "minimal") return 0.72;

  switch (visualEmotion) {
    case "sad":
      return 0.66;
    case "playful":
      return 0.98;
    case "worried":
      return 0.74;
    case "curious":
      return 0.9;
    default:
      return 0.86;
  }
}

function resolveIrisOpacity(visualEmotion: ResolvedPetVisualState["visualEmotion"]) {
  switch (visualEmotion) {
    case "sad":
      return 0.16;
    case "playful":
      return 0.28;
    case "worried":
      return 0.2;
    default:
      return 0.22;
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
