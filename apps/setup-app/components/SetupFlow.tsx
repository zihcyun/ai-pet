"use client";

import { useMemo, useState, useTransition } from "react";
import type { PersonaScores, PetProfile } from "@ai-pet/shared";
import {
  DEFAULT_PERSONA_SCORES,
  buildEyeDnaFromPersonaScores,
  createPetProfileDraft,
  mergePersonaScoreDelta,
  personaQuestions
} from "@ai-pet/shared";
import { EyeDnaPreview } from "@/components/EyeDnaPreview";

type SetupStep = "welcome" | "quiz" | "result";

type SaveResponse = {
  profile: PetProfile;
};

export function SetupFlow() {
  const [step, setStep] = useState<SetupStep>("welcome");
  const [name, setName] = useState("My AI Pet");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [scores, setScores] = useState<PersonaScores>(DEFAULT_PERSONA_SCORES);
  const [savedProfile, setSavedProfile] = useState<PetProfile | null>(null);
  const [error, setError] = useState("");
  const [isSaving, startSaving] = useTransition();
  const currentQuestion = personaQuestions[questionIndex];
  const generated = useMemo(() => buildEyeDnaFromPersonaScores(scores), [scores]);
  const draftProfile = useMemo(() => createPetProfileDraft({ name, personaScores: scores }), [name, scores]);
  const petWebUrl = process.env.NEXT_PUBLIC_PET_WEB_URL ?? "http://localhost:3000";

  function beginQuiz() {
    setStep("quiz");
    setQuestionIndex(0);
    setSavedProfile(null);
    setError("");
    setScores(DEFAULT_PERSONA_SCORES);
  }

  function chooseOption(scoreDelta: Partial<PersonaScores>) {
    const nextScores = mergePersonaScoreDelta(scores, scoreDelta);
    setScores(nextScores);
    if (questionIndex === personaQuestions.length - 1) {
      setStep("result");
      return;
    }

    setQuestionIndex((current) => current + 1);
  }

  function goBack() {
    if (step === "result") {
      setStep("quiz");
      setQuestionIndex(personaQuestions.length - 1);
      return;
    }

    if (questionIndex > 0) {
      setQuestionIndex((current) => current - 1);
    } else {
      setStep("welcome");
    }
  }

  function saveProfile() {
    startSaving(async () => {
      setError("");
      const response = await fetch("/api/profiles", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: draftProfile.name,
          personaScores: scores
        })
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(payload?.error ?? "Could not save profile.");
        return;
      }

      const payload = (await response.json()) as SaveResponse;
      setSavedProfile(payload.profile);
    });
  }

  return (
    <main className="setup-shell">
      <section className="setup-card">
        <div className="setup-grid p-6 md:p-10">
          <div className="space-y-6">
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.3em] text-dusk/70">AI Pet Setup</p>
              <h1 className="max-w-xl text-4xl leading-tight md:text-6xl">
                Build the pet before the conversation starts.
              </h1>
              <p className="max-w-xl text-base leading-7 text-dusk/80 md:text-lg">
                This setup flow generates a persistent persona profile and an eye DNA baseline that the live pet app can
                render before any emotion overlays kick in.
              </p>
            </div>

            {step === "welcome" ? (
              <div className="space-y-4">
                <label className="block space-y-2">
                  <span className="text-sm font-medium uppercase tracking-[0.2em] text-dusk/70">Pet Name</span>
                  <input
                    className="w-full rounded-2xl border border-dusk/15 bg-white/80 px-5 py-4 text-lg outline-none transition focus:border-coral"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Name your companion"
                  />
                </label>
                <button
                  className="rounded-full bg-ink px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-sand transition hover:bg-dusk"
                  onClick={beginQuiz}
                >
                  Start Persona Quiz
                </button>
              </div>
            ) : null}

            {step === "quiz" ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm uppercase tracking-[0.2em] text-dusk/70">
                  <span>
                    Question {questionIndex + 1} / {personaQuestions.length}
                  </span>
                  <button className="text-ink/70 underline-offset-4 hover:underline" onClick={goBack}>
                    Back
                  </button>
                </div>
                <div className="rounded-[28px] border border-dusk/12 bg-white/72 p-6">
                  <h2 className="text-2xl leading-snug">{currentQuestion.prompt}</h2>
                  <div className="mt-5 space-y-3">
                    {currentQuestion.options.map((option) => (
                      <button
                        key={option.id}
                        className="w-full rounded-3xl border border-dusk/12 bg-white px-5 py-4 text-left transition hover:border-coral hover:bg-sand/70"
                        onClick={() => chooseOption(option.scoreDelta)}
                      >
                        <div className="text-lg font-semibold">{option.label}</div>
                        <div className="mt-1 text-sm leading-6 text-dusk/75">{option.description}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            {step === "result" ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between text-sm uppercase tracking-[0.2em] text-dusk/70">
                  <span>Generated Profile</span>
                  <button className="text-ink/70 underline-offset-4 hover:underline" onClick={goBack}>
                    Adjust Answers
                  </button>
                </div>
                <div className="rounded-[28px] border border-dusk/12 bg-white/72 p-6">
                  <h2 className="text-3xl">{draftProfile.personaLabel}</h2>
                  <p className="mt-3 max-w-xl text-base leading-7 text-dusk/80">{draftProfile.personaDescription}</p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {Object.entries(scores).map(([key, value]) => (
                      <span key={key} className="rounded-full bg-sand px-3 py-2 text-sm text-dusk">
                        {key}: {value}
                      </span>
                    ))}
                  </div>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      className="rounded-full bg-ink px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-sand transition hover:bg-dusk disabled:opacity-60"
                      onClick={saveProfile}
                      disabled={isSaving}
                    >
                      {isSaving ? "Saving..." : savedProfile ? "Saved" : "Save Profile"}
                    </button>
                    {savedProfile ? (
                      <a
                        className="rounded-full border border-ink/15 px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-ink transition hover:border-coral hover:text-coral"
                        href={`${petWebUrl}?profileId=${savedProfile.id}`}
                      >
                        Open In Pet Web
                      </a>
                    ) : null}
                  </div>
                  {savedProfile ? (
                    <p className="mt-4 text-sm leading-6 text-dusk/75">
                      Saved profile <code>{savedProfile.id}</code>. Pet web will read this profile and use its eye DNA as
                      the base render state.
                    </p>
                  ) : null}
                  {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
                </div>
              </div>
            ) : null}
          </div>

          <div className="space-y-6">
            <div className="rounded-[28px] border border-dusk/12 bg-white/72 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-dusk/70">Eye DNA Preview</p>
                  <h2 className="mt-2 text-2xl">{draftProfile.name}</h2>
                </div>
                <span className="rounded-full bg-coral/10 px-3 py-2 text-xs uppercase tracking-[0.2em] text-coral">
                  {draftProfile.personaLabel}
                </span>
              </div>
              <div className="mt-6">
                <EyeDnaPreview eyeDNA={generated.eyeDNA} />
              </div>
            </div>

            <div className="rounded-[28px] border border-dusk/12 bg-white/72 p-6">
              <p className="text-xs uppercase tracking-[0.24em] text-dusk/70">Generated Base Eye DNA</p>
              <div className="mt-4 space-y-2 text-sm leading-6 text-dusk/80">
                <p>Shape: {generated.eyeDNA.baseShape}</p>
                <p>Iris: {generated.eyeDNA.irisStyle}</p>
                <p>Pupil: {generated.eyeDNA.pupilStyle}</p>
                <p>Glow: {generated.eyeDNA.baseGlow.toFixed(2)}</p>
                <p>Symmetry: {generated.eyeDNA.symmetryMode}</p>
                <p>Rarity FX: {generated.eyeDNA.rarityFx}</p>
              </div>
            </div>

            <div className="rounded-[28px] border border-dusk/12 bg-ink p-6 text-sand">
              <p className="text-xs uppercase tracking-[0.24em] text-sand/60">Connection Contract</p>
              <p className="mt-4 text-sm leading-7 text-sand/80">
                Setup app writes a shared <code>PetProfile</code>. Pet web loads the profile, uses its <code>eyeDNA</code>
                as the base layer, and still applies emotion overlays during live conversation.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
