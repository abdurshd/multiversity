import {
  Component,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas } from "@react-three/fiber";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import * as THREE from "three";
import { aiRevolutionScript } from "../scripts/aiRevolution";
import { localizeScript } from "../localizeScript";
import { useCurrentBeat, useExperience } from "../store";
import { AiWorld } from "./AiWorld";
import { AiCamera } from "./AiCamera";
import { aiScenarioBeat } from "./scenario";
import {
  acknowledgeAiStation,
  advanceAiScene,
  chooseAiOption,
  finishAiReview,
  getRecoveryProgress,
  reviewAiStation,
  useAiView,
} from "./state";
import "./ai.css";

class SceneBoundary extends Component<
  { children: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}
function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  return { reduced, setReduced };
}
const stages: Record<string, number> = {
  arrival: 1,
  evidence: 1,
  evaluation: 2,
  release: 3,
  "pilot-signal": 4,
  "wide-signal": 4,
  "drill-signal": 4,
  incident: 4,
  response: 4,
  "recovery-check": 4,
  accountability: 5,
  end: 5,
};
const repairStatus = ["open", "paused", "unverified"];

export default function AiExperience() {
  const { t, i18n } = useTranslation("experience-ai-revolution");
  const state = useExperience();
  const currentBeat = useCurrentBeat();
  const beat = aiScenarioBeat(currentBeat, state.flags, t);
  const [webglAvailable] = useState(hasWebGL);
  const [textOnly, setTextOnly] = useState(!webglAvailable);
  const [sceneFailed, setSceneFailed] = useState(!webglAvailable);
  const { reduced, setReduced } = useReducedMotion();
  const [selected, setSelected] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const previousKey = useRef("");
  const initialized = useRef(false);
  const userDisabledScene = useRef(textOnly);
  userDisabledScene.current = textOnly;
  const tr = (key: string) => t(`ui.${key}`);

  useEffect(() => {
    const script = localizeScript(aiRevolutionScript, t);
    const current = useExperience.getState();
    if (initialized.current && current.script?.chapterId === script.chapterId) {
      useExperience.setState({
        script,
        ending: current.ending
          ? (script.endings.find((e) => e.id === current.ending?.id) ?? null)
          : null,
      });
    } else current.loadScript(script);
    initialized.current = true;
  }, [t, i18n.language]);
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);
  useEffect(() => {
    const key = `${state.beatId}:${state.phase}:${state.narrationIndex}:${state.activeHotspotId ?? ""}`;
    if (previousKey.current !== key) {
      previousKey.current = key;
      if (panel.current) panel.current.scrollTop = 0;
      heading.current?.focus({ preventScroll: true });
    }
  }, [state.beatId, state.phase, state.narrationIndex, state.activeHotspotId]);
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") useExperience.getState().openHotspot(null);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  if (state.script?.chapterId !== "ai-revolution")
    return <div className="ai-experience" />;
  const active =
    beat?.kind === "explore"
      ? beat.hotspots.find((h) => h.id === state.activeHotspotId)
      : null;
  const choice =
    beat?.kind === "choice"
      ? beat.options.find((o) => `${beat.id}:${o.id}` === selected)
      : null;
  const stage = stages[state.beatId] ?? 1;
  const inRecovery = beat?.id === "recovery-check";
  const progress = getRecoveryProgress(state.visitedHotspots);
  const done =
    active && state.visitedHotspots.includes(`${beat?.id}:${active.id}`);
  const optionalStations =
    beat?.kind === "explore" &&
    beat.hotspots.some(
      (h) => !state.visitedHotspots.includes(`${beat.id}:${h.id}`),
    );
  const offline = state.flags.includes("hold");
  const ending = state.ending;
  const recoveryRecord = ending
    ? aiScenarioBeat(state.script.beats["recovery-check"], state.flags, t)
    : null;
  const environment =
    state.phase === "ending"
      ? ending?.id === "hold" || ending?.id === "exposure"
        ? "ai-datacenter"
        : "ai-control"
      : beat && beat.kind !== "ending"
        ? beat.environment
        : "ai-campus";
  const failScene = () => {
    setSceneFailed(true);
    setTextOnly(true);
  };
  const confirmChoice = () => {
    if (beat?.kind === "choice" && choice) chooseAiOption(beat.id, choice.id);
    setSelected(null);
  };
  const start = (replay = false) => {
    setSelected(null);
    if (replay) state.reset();
    else state.begin();
  };
  const advance =
    state.phase === "loading"
      ? { label: tr("begin"), action: () => start() }
      : ending && state.phase === "ending"
        ? { label: tr("replay"), action: () => start(true) }
        : state.phase === "cinematic" && beat?.kind === "cinematic"
          ? {
              label: tr("next"),
              action: () => advanceAiScene(beat.id, state.narrationIndex),
            }
          : state.phase === "choice" && beat?.kind === "choice"
            ? { label: tr("commit"), action: confirmChoice, disabled: !choice }
            : state.phase === "explore" && beat?.kind === "explore"
              ? active
                ? {
                    label: tr(
                      done ? "back" : inRecovery ? "execute" : "record",
                    ),
                    action: () =>
                      done
                        ? state.openHotspot(null)
                        : acknowledgeAiStation(beat.id, active.id),
                  }
                : {
                    label: tr(
                      inRecovery && progress < 3
                        ? "continueIncomplete"
                        : "continue",
                    ),
                    action: () => finishAiReview(beat.id),
                  }
              : null;
  const facts = state.flags.filter((f) =>
    [
      "tested-language",
      "tested-permissions",
      "tested-recovery",
      "pilot",
      "hold",
      "wide",
      "rollback",
      "recovery-verified",
      "isolate",
      "continue",
      "accountable",
      "closed",
    ].includes(f),
  );

  return (
    <div
      className="ai-experience"
      lang={i18n.resolvedLanguage}
      data-phase={state.phase}
    >
      <div className="ai-scene" aria-hidden="true">
        {!textOnly && !sceneFailed && (
          <SceneBoundary onFailure={failScene}>
            <Canvas
              shadows
              dpr={[1, 1.5]}
              camera={{ position: [24, 18, 28], fov: 48, near: 0.1, far: 180 }}
              gl={{
                antialias: true,
                powerPreference: "low-power",
                toneMapping: THREE.ACESFilmicToneMapping,
              }}
              onCreated={({ gl }) =>
                gl.domElement.addEventListener(
                  "webglcontextlost",
                  (event) => {
                    if (!userDisabledScene.current) {
                      event.preventDefault();
                      failScene();
                    }
                  },
                  { once: true },
                )
              }
            >
              <Suspense fallback={null}>
                <AiWorld
                  environment={environment}
                  beat={beat}
                  preview={choice?.id}
                  reducedMotion={reduced}
                />
                <AiCamera reducedMotion={reduced} preview={choice?.id} />
              </Suspense>
            </Canvas>
          </SceneBoundary>
        )}
        {textOnly && (
          <div className="ai-text-backdrop">
            <div className="ai-blueprint">
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>
            <span>{tr("textMode")}</span>
          </div>
        )}
      </div>
      <header className="ai-header">
        <Link to="/chapters/ai-revolution">← {tr("exit")}</Link>
        <span className="ai-brand">
          MERIDIAN <span> / {tr("fiction")}</span>
        </span>
        <select
          aria-label={tr("language")}
          value={i18n.language.split("-")[0]}
          onChange={(e) => void i18n.changeLanguage(e.target.value)}
        >
          <option value="en">EN</option>
          <option value="uz">UZ</option>
          <option value="ko">KO</option>
        </select>
      </header>
      {state.phase !== "loading" && (
        <div className="ai-stage" aria-label={tr("progress")}>
          <span>
            {tr(stage === 4 && offline ? "offlineStage" : `stages.${stage}`)}
          </span>
        </div>
      )}
      <section
        className="ai-panel"
        data-beat={beat?.id}
        aria-label={tr("reviewDesk")}
      >
        <div className="ai-panel-body" ref={panel}>
          {state.phase === "loading" && (
            <>
              <p className="ai-eyebrow">{state.script.era}</p>
              <h1 ref={heading} tabIndex={-1}>
                {state.script.title}
              </h1>
              <p>{tr("intro")}</p>
              <p className="ai-muted">{tr("controls")}</p>
            </>
          )}
          {state.phase === "cinematic" && beat?.kind === "cinematic" && (
            <>
              <p className="ai-eyebrow">
                {beat.narration[state.narrationIndex]?.speaker}
              </p>
              <h2 ref={heading} tabIndex={-1} className="ai-narration">
                {beat.narration[state.narrationIndex]?.text}
              </h2>
            </>
          )}
          {state.phase === "explore" && beat?.kind === "explore" && (
            <>
              <p className="ai-eyebrow">
                {tr(inRecovery ? "checklist" : "evidence")}
              </p>
              <h2 ref={heading} tabIndex={-1}>
                {active ? active.title : beat.prompt}
              </h2>
              {active ? (
                <p
                  role={inRecovery ? "status" : undefined}
                  className={done && inRecovery ? "ai-confirmed" : undefined}
                >
                  {inRecovery && done
                    ? tr(
                        `recovery.${offline ? "drill" : "live"}.${active.id}.after`,
                      )
                    : active.description}
                </p>
              ) : (
                <>
                  <ul className="ai-stations">
                    {beat.hotspots.map((h, index) => {
                      const recorded = state.visitedHotspots.includes(
                        `${beat.id}:${h.id}`,
                      );
                      const locked = inRecovery && index > progress;
                      return (
                        <li key={h.id}>
                          <button
                            disabled={locked}
                            onClick={() => reviewAiStation(beat.id, h.id)}
                          >
                            <span
                              className="ai-station-symbol"
                              aria-hidden="true"
                            >
                              {recorded ? "✓" : locked ? "▫" : "◇"}
                            </span>
                            <span>{h.label}</span>
                            <span className="ai-muted">
                              {tr(
                                recorded
                                  ? inRecovery
                                    ? "executed"
                                    : "reviewed"
                                  : locked
                                    ? "locked"
                                    : inRecovery
                                      ? "ready"
                                      : "inspect",
                              )}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  {optionalStations && (
                    <p className="ai-muted" role="status">
                      {tr(inRecovery ? "recoveryOptional" : "evidenceOptional")}
                    </p>
                  )}
                </>
              )}
            </>
          )}
          {state.phase === "choice" && beat?.kind === "choice" && (
            <>
              <h2 ref={heading} tabIndex={-1}>
                {beat.title}
              </h2>
              <p className="ai-choice-prompt">{beat.prompt}</p>
              <div className="ai-choices" role="group" aria-label={beat.title}>
                {beat.options.map((o) => (
                  <button
                    aria-pressed={choice?.id === o.id}
                    key={o.id}
                    onClick={() => setSelected(`${beat.id}:${o.id}`)}
                  >
                    <span className="ai-option-mark" aria-hidden="true" />
                    <strong>{o.label}</strong>
                  </button>
                ))}
              </div>
              {choice && (
                <p className="ai-choice-detail" role="status">
                  {choice.description}
                </p>
              )}
              {(beat.id === "evaluation" || beat.id === "release") && (
                <div className="ai-test-results">
                  <h3>{tr("results")}</h3>
                  <ul>
                    {["language", "permissions", "recovery"].map((test) => {
                      const funded = (
                        beat.id === "evaluation" ? choice?.flags : state.flags
                      )?.includes(`tested-${test}`);
                      return (
                        <li key={test}>
                          <span>{tr(`tests.${test}.label`)}</span>
                          <span data-funded={funded || undefined}>
                            {tr(
                              beat.id === "evaluation"
                                ? !choice
                                  ? "pending"
                                  : funded
                                    ? "funded"
                                    : "omitted"
                                : `tests.${test}.${funded ? "finding" : "gap"}`,
                            )}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </>
          )}
          {state.phase === "ending" && ending && (
            <>
              <p className="ai-eyebrow">{tr("debrief")}</p>
              <h1 ref={heading} tabIndex={-1}>
                {ending.title}
              </h1>
              <p className="ai-subtitle" style={{ color: ending.color }}>
                {ending.subtitle}
              </p>
              {ending.id === "repair" && (
                <ul className="ai-causal-record">
                  {state.flags.includes("wide") && <li>{tr("repair.wide")}</li>}
                  {state.flags.includes("isolate") && (
                    <li>{tr("repair.isolate")}</li>
                  )}
                  {state.flags.includes("rollback") && progress < 3 && (
                    <li>{tr(`repair.${repairStatus[progress]}`)}</li>
                  )}
                  {progress === 3 &&
                    !state.flags.includes("tested-recovery") && (
                      <li>{tr("repair.unrehearsed")}</li>
                    )}
                </ul>
              )}
              {ending.id === "hold" &&
                (state.flags.includes("continue") ||
                  (state.flags.includes("rollback") && progress < 3)) && (
                  <p className="ai-choice-detail">
                    {tr(
                      state.flags.includes("continue")
                        ? "holdResult.ongoing"
                        : "holdResult.pending",
                    )}
                  </p>
                )}
              {ending.epilogue.map((line, index) => (
                <p key={index}>{line.text}</p>
              ))}
              {state.flags.includes("rollback") &&
                recoveryRecord?.kind === "explore" && (
                  <ul
                    className="ai-recovery-receipt"
                    aria-label={tr("checklist")}
                  >
                    {recoveryRecord.hotspots.map((step, index) => (
                      <li key={step.id}>
                        <span>{step.label}</span>
                        <span data-executed={index < progress || undefined}>
                          {tr(index < progress ? "executed" : "notExecuted")}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              <details className="ai-ending-record">
                <summary>{tr("recordTitle")}</summary>
                <ul className="ai-run-record">
                  {facts.map((flag) => (
                    <li key={flag}>{tr(`flags.${flag}`)}</li>
                  ))}
                </ul>
                {["evidence", "incident"].map((id) => {
                  const reviewed = aiScenarioBeat(
                    state.script?.beats[id] ?? null,
                    state.flags,
                    t,
                  );
                  if (reviewed?.kind !== "explore") return null;
                  const missing = reviewed.hotspots.filter(
                    (h) => !state.visitedHotspots.includes(`${id}:${h.id}`),
                  );
                  if (!missing.length) return null;
                  return (
                    <p className="ai-muted" key={id}>
                      {tr("unread")} {missing.map((h) => h.label).join(" · ")}
                    </p>
                  );
                })}
                {["language", "permissions", "recovery"]
                  .filter((test) => !state.flags.includes(`tested-${test}`))
                  .map((test) => (
                    <p className="ai-muted" key={test}>
                      {tr(`tests.${test}.unknown`)}
                    </p>
                  ))}
                <p className="ai-muted">
                  {tr("sourceNote")}{" "}
                  <a
                    href="https://airc.nist.gov/airmf-resources/airmf/5-sec-core/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    NIST AI RMF 1.0 ↗
                  </a>
                </p>
              </details>
            </>
          )}
        </div>
        {advance && (
          <div className="ai-panel-footer">
            {active && !done && (
              <button
                className="ai-back"
                onClick={() => state.openHotspot(null)}
              >
                {tr("back")}
              </button>
            )}
            <button
              className="ai-primary"
              onClick={advance.action}
              disabled={advance.disabled}
            >
              {advance.label}{" "}
              <span aria-hidden="true">{ending ? "↶" : "→"}</span>
            </button>
          </div>
        )}
      </section>
      {facts.length > 0 && state.phase !== "ending" && (
        <details className="ai-ledger">
          <summary>{tr("recordTitle")}</summary>
          <ul>
            {facts.map((flag) => (
              <li key={flag}>{tr(`flags.${flag}`)}</li>
            ))}
          </ul>
        </details>
      )}
      <footer className="ai-tools">
        {state.phase === "explore" && !textOnly && (
          <div className="ai-camera-tools">
            <button
              onClick={() => useAiView.getState().request("in")}
              aria-label={tr("zoomIn")}
            >
              ＋
            </button>
            <button
              onClick={() => useAiView.getState().request("out")}
              aria-label={tr("zoomOut")}
            >
              −
            </button>
            <button onClick={() => useAiView.getState().request("home")}>
              {tr("overview")}
            </button>
          </div>
        )}
        <label>
          <input
            type="checkbox"
            checked={reduced}
            onChange={(e) => setReduced(e.target.checked)}
          />
          {tr("reduceMotion")}
        </label>
        <label>
          <input
            type="checkbox"
            checked={textOnly}
            disabled={sceneFailed}
            onChange={(e) => setTextOnly(e.target.checked)}
          />
          {tr("textMode")}
        </label>
        {sceneFailed && <span role="status">{tr("webgl")}</span>}
      </footer>
    </div>
  );
}
