"use client";

import type { CSSProperties, MutableRefObject } from "react";
import { useEffect, useRef, useState } from "react";
import { PetBody } from "@/components/pet/PetBody";
import { PetEffects } from "@/components/pet/PetEffects";
import { PetEyes } from "@/components/pet/PetEyes";
import type { EyeDNA } from "@/lib/pet/eye-dna";
import type { ResolvedPetVisualState } from "@/lib/pet/resolvePetVisualState";
import { cn } from "@/lib/utils";

type PairingState = "idle_sleep" | "pairing_detected" | "pairing_sheet_open" | "connecting" | "onboarding_persona" | "generated_reveal" | "activated";

type EyeSphereProps = {
  speakingLevel: number;
  eyeDNA: EyeDNA;
  visualState: ResolvedPetVisualState;
  pairingState: PairingState;
  sizeClassName?: string;
};

type ParticleName = "blue" | "red" | "green";

type ParticleLayerSet = {
  core: HTMLDivElement | null;
  haze: HTMLDivElement | null;
  bloom: HTMLDivElement | null;
};

export function EyeSphere({ speakingLevel, eyeDNA, visualState, pairingState, sizeClassName }: EyeSphereProps) {
  const [voiceValue, setVoiceValue] = useState(0);
  const particleRefs = useRef<Record<ParticleName, ParticleLayerSet>>({
    blue: { core: null, haze: null, bloom: null },
    red: { core: null, haze: null, bloom: null },
    green: { core: null, haze: null, bloom: null }
  });
  const isSpeaking = voiceValue > 0.05;
  const isActivated = pairingState === "activated" || pairingState === "generated_reveal";
  const dormantOrbColor1 = "#6f7885";
  const dormantOrbColor2 = "#232933";
  const dormantOrbColor3 = "#8792a1";
  const wakeLevel =
    pairingState === "idle_sleep"
      ? 0
      : pairingState === "pairing_detected" || pairingState === "pairing_sheet_open"
        ? 0.06
        : pairingState === "connecting"
          ? 0.12
          : pairingState === "onboarding_persona"
            ? 0.2
            : 1;
  const eyeLayerOpacity = isActivated ? 1 : 0;
  const sleepOverlayOpacity = isActivated ? 0 : 1;

  useEffect(() => {
    let frameId = 0;

    const animate = () => {
      setVoiceValue((current) => {
        const next = current + (speakingLevel - current) * 0.08;
        if (Math.abs(next - speakingLevel) > 0.002) {
          frameId = window.requestAnimationFrame(animate);
        }
        return Math.abs(next - speakingLevel) < 0.001 ? speakingLevel : next;
      });
    };

    frameId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frameId);
  }, [speakingLevel]);

  useEffect(() => {
    let frameId = 0;

    const renderParticles = (now: number) => {
      const t = now / 1000;
      const voice = Math.min(1, Math.max(0, voiceValue));
      const configs: Record<
        ParticleName,
        {
          radiusX: number;
          radiusY: number;
          territoryX: number;
          territoryY: number;
          speed: number;
          phase: number;
          phaseY: number;
          phaseZ: number;
          depthFactor: number;
          width: number;
          height: number;
          bloomScale: number;
          hazeScale: number;
          brightness: number;
        }
      > = {
        blue: {
          radiusX: 46,
          radiusY: 34,
          territoryX: 0,
          territoryY: -76,
          speed: 0.62,
          phase: 0,
          phaseY: 0.8,
          phaseZ: 1.3,
          depthFactor: 1.12,
          width: 0.24,
          height: 0.2,
          bloomScale: 1.9,
          hazeScale: 1.45,
          brightness: 1
        },
        red: {
          radiusX: 52,
          radiusY: 38,
          territoryX: -78,
          territoryY: 64,
          speed: 0.54,
          phase: 2.2,
          phaseY: 1.1,
          phaseZ: 2.7,
          depthFactor: 1.28,
          width: 0.2,
          height: 0.18,
          bloomScale: 1.7,
          hazeScale: 1.38,
          brightness: 0.88
        },
        green: {
          radiusX: 50,
          radiusY: 40,
          territoryX: 76,
          territoryY: 60,
          speed: 0.58,
          phase: 4.3,
          phaseY: 0.35,
          phaseZ: 1.9,
          depthFactor: 1.18,
          width: 0.2,
          height: 0.18,
          bloomScale: 1.72,
          hazeScale: 1.4,
          brightness: 0.72
        }
      };

      (Object.keys(configs) as ParticleName[]).forEach((name) => {
        const config = configs[name];
        const refs = particleRefs.current[name];
        if (!refs.core || !refs.haze || !refs.bloom) return;

        const x =
          config.territoryX +
          Math.cos(t * config.speed + config.phase) * config.radiusX +
          Math.cos(t * config.speed * 0.47 + config.phase * 1.7) * 12;
        const y =
          config.territoryY +
          Math.sin(t * config.speed * 0.82 + config.phaseY) * config.radiusY +
          Math.sin(t * config.speed * 0.36 + config.phase) * 10;
        const z = Math.sin(t * config.speed * config.depthFactor + config.phaseZ);

        const depthScale = mapRange(z, -1, 1, 0.82, 1.18);
        const depthOpacity = mapRange(z, -1, 1, 0.45, 1);
        const depthBlur = mapRange(z, -1, 1, 60, 24);
        const depthBrightness = mapRange(z, -1, 1, 0.65, 1.2);
        const bloomBlur = mapRange(z, -1, 1, 92, 62);
        const bloomOpacity = mapRange(z, -1, 1, 0.38, 0.92);
        const hazeOpacity = mapRange(z, -1, 1, 0.3, 0.78);
        const layerOrder = Math.round(mapRange(z, -1, 1, 4, 14));
        const voiceBoost = 1 + voice * 0.18 * visualState.voiceReactive;
        const scaleWithVoice = depthScale * (1 + voice * 0.05);
        const brightnessWithVoice = depthBrightness * config.brightness * voiceBoost;

        applyParticleLayer(refs.core, {
          width: config.width * 100,
          height: config.height * 100,
          x,
          y,
          scale: scaleWithVoice,
          opacity: depthOpacity * (0.88 + voice * 0.22),
          blur: depthBlur * 0.42,
          brightness: brightnessWithVoice * 1.15,
          zIndex: layerOrder + 2
        });

        applyParticleLayer(refs.haze, {
          width: config.width * 100 * config.hazeScale,
          height: config.height * 100 * config.hazeScale,
          x: x * 0.92,
          y: y * 0.92,
          scale: scaleWithVoice * 1.02,
          opacity: hazeOpacity * (0.8 + voice * 0.16),
          blur: depthBlur,
          brightness: brightnessWithVoice,
          zIndex: layerOrder
        });

        applyParticleLayer(refs.bloom, {
          width: config.width * 100 * config.bloomScale,
          height: config.height * 100 * config.bloomScale,
          x: x * 0.84,
          y: y * 0.84,
          scale: mapRange(z, -1, 1, 0.92, 1.16) * (1 + voice * 0.08),
          opacity: bloomOpacity * (0.82 + voice * 0.24),
          blur: bloomBlur + voice * 8,
          brightness: brightnessWithVoice * 0.94,
          zIndex: layerOrder - 1
        });
      });

      frameId = window.requestAnimationFrame(renderParticles);
    };

    frameId = window.requestAnimationFrame(renderParticles);
    return () => window.cancelAnimationFrame(frameId);
  }, [voiceValue, visualState.voiceReactive]);

  return (
    <div
      className={cn("pet-root", sizeClassName ?? "h-[340px] w-full max-w-[500px] md:h-[440px]")}
      data-pairing-state={pairingState}
      data-eye-dna-temperament={eyeDNA.temperament}
      data-eye-dna-rarity={eyeDNA.rarityFx}
      data-eye-dna-iris-style={eyeDNA.irisStyle}
      data-eye-dna-highlight-style={eyeDNA.highlightStyle}
    >
      <div
        className="pet-ground-glow"
        style={
          {
            opacity: isActivated ? (0.12 + visualState.glowIntensity * 0.82) * (0.45 + wakeLevel * 0.7) : 0.04,
            background: isActivated
              ? `radial-gradient(circle, ${visualState.groundGlow}88 0%, ${visualState.groundGlow}44 38%, rgba(0, 0, 0, 0) 76%)`
              : "radial-gradient(circle, rgba(128,136,148,0.14) 0%, rgba(72,78,88,0.06) 38%, rgba(0,0,0,0) 76%)"
          } as CSSProperties
        }
      />
      <div
        className={`pet-orb ${visualState.blobMode ? "blob-mode" : ""} ${isActivated ? "" : "pet--pairing"}`}
        data-emotion={visualState.visualEmotion}
        data-speaking={isSpeaking ? "true" : "false"}
        data-effect={visualState.effect}
        data-body-style={visualState.bodyStyleId}
        data-eye-style={visualState.eyeStyleId}
        data-pairing-state={pairingState}
        style={
          {
            "--pet-bounce": `${4 + visualState.wobble * 10}px`,
            "--pet-tilt": `${visualState.wobble * 0.8}deg`,
            "--pet-scale": `${visualState.bodyScale + voiceValue * 0.02}`,
            "--voice": `${Math.min(1, Math.max(0, voiceValue))}`,
            "--blue-gain": `${visualState.visualEmotion === "sad" ? 1.2 : visualState.visualEmotion === "calm" ? 1.08 : 1}`,
            "--red-gain": `${visualState.visualEmotion === "playful" ? 1.18 : visualState.visualEmotion === "alert" ? 1.14 : visualState.visualEmotion === "sad" ? 0.88 : 1}`,
            "--green-gain": `${visualState.visualEmotion === "playful" ? 1.2 : visualState.visualEmotion === "calm" ? 1.08 : 1}`,
            "--brightness": `${0.96 + visualState.glowIntensity * 0.26}`,
            "--orb-highlight-lift": `${visualState.highlightStrength}`,
            "--ground-glow-gain": `${1 + visualState.glowIntensity * 0.4}`,
            "--orb-color-1": isActivated ? visualState.orbColor1 : dormantOrbColor1,
            "--orb-color-2": isActivated ? visualState.orbColor2 : dormantOrbColor2,
            "--orb-color-3": isActivated ? visualState.orbColor3 : dormantOrbColor3,
            "--orb-blur": `${visualState.blurStrength}px`,
            "--voice-reactive": `${visualState.voiceReactive}`,
            "--body-contrast": `${visualState.bodyStyle.contrast}`,
            "--wake-brightness": `${0.24 + wakeLevel * 0.76}`,
            "--wake-saturation": `${wakeLevel * 0.92}`,
            "--wake-glow": `${0.08 + wakeLevel * 0.92}`,
            "--wake-grayscale": `${1 - wakeLevel}`
          } as CSSProperties
        }
      >
        <div className="pet-body-layer" aria-hidden="true">
          <PetBody visualState={visualState} />
          <div className="pet-energy-field pet-energy-field-a" />
          <div className="pet-energy-field pet-energy-field-b" />
          <div className="pet-energy-field pet-energy-field-c" />
          <div className="pet-rgb-core pet-rgb-core-blue" ref={(node) => setParticleRef(particleRefs, "blue", "core", node)} />
          <div className="pet-rgb-core pet-rgb-core-red" ref={(node) => setParticleRef(particleRefs, "red", "core", node)} />
          <div className="pet-rgb-core pet-rgb-core-green" ref={(node) => setParticleRef(particleRefs, "green", "core", node)} />
          <div className="pet-rgb pet-rgb-blue" ref={(node) => setParticleRef(particleRefs, "blue", "haze", node)} />
          <div className="pet-rgb pet-rgb-red" ref={(node) => setParticleRef(particleRefs, "red", "haze", node)} />
          <div className="pet-rgb pet-rgb-green" ref={(node) => setParticleRef(particleRefs, "green", "haze", node)} />
          <div className="pet-rgb-bloom pet-rgb-bloom-blue" ref={(node) => setParticleRef(particleRefs, "blue", "bloom", node)} />
          <div className="pet-rgb-bloom pet-rgb-bloom-red" ref={(node) => setParticleRef(particleRefs, "red", "bloom", node)} />
          <div className="pet-rgb-bloom pet-rgb-bloom-green" ref={(node) => setParticleRef(particleRefs, "green", "bloom", node)} />
          <div className="pet-light-scatter" />
          <div className="pet-caustic-wash" />
          <div className="pet-vignette" />
          <div className="pet-inner-haze" />
          <div className="pet-rim" />
          <PetEffects visualState={visualState} />
          <div className="pet-highlight pet-highlight-main" />
          <div className="pet-highlight pet-highlight-soft" />
        </div>
        {isActivated ? (
          <div className="pet-eyes-layer" style={{ opacity: eyeLayerOpacity }}>
            <PetEyes visualState={visualState} />
          </div>
        ) : null}
        <div className="pet-sleep-overlay" aria-hidden="true" style={{ opacity: sleepOverlayOpacity }}>
          <span className="pet-sleep-lid pet-sleep-lid-left" />
          <span className="pet-sleep-lid pet-sleep-lid-right" />
        </div>
      </div>
    </div>
  );
}

function setParticleRef(
  particleRefs: MutableRefObject<Record<ParticleName, ParticleLayerSet>>,
  particle: ParticleName,
  layer: keyof ParticleLayerSet,
  node: HTMLDivElement | null
) {
  particleRefs.current[particle][layer] = node;
}

function applyParticleLayer(
  node: HTMLDivElement,
  values: {
    width: number;
    height: number;
    x: number;
    y: number;
    scale: number;
    opacity: number;
    blur: number;
    brightness: number;
    zIndex: number;
  }
) {
  node.style.width = `${values.width}%`;
  node.style.height = `${values.height}%`;
  node.style.left = "50%";
  node.style.top = "50%";
  node.style.opacity = `${values.opacity}`;
  node.style.filter = `blur(${values.blur}px) brightness(${values.brightness})`;
  node.style.transform = `translate(calc(-50% + ${values.x}px), calc(-50% + ${values.y}px)) scale(${values.scale})`;
  node.style.zIndex = `${values.zIndex}`;
}

function mapRange(value: number, inMin: number, inMax: number, outMin: number, outMax: number) {
  const t = (value - inMin) / (inMax - inMin);
  return outMin + (outMax - outMin) * t;
}
