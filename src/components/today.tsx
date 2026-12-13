"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { dateLabel, eventClock, eventEndDay } from "@/lib/calendar";
import type { ApplicationRequirement, RequirementProgress, RequirementStatus } from "@/lib/schema";
import { BASIS_LABELS, checklistProgress, REQUIREMENT_LABELS } from "@/lib/tracker";
import { focusSeconds, focusTime, useFocusTimer } from "./use-focus-timer";
import { External, Icon, type ViewProps } from "./ui";

export default function Today({ data, act, busy }: ViewProps) {
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const target = data.routes.find(route => route.id === data.overlays[0]?.routeId);
  const step = target && checklistProgress(target, data.state).next;
  const stepKey = target && step ? `${target.id}:${step.id}` : undefined;
  const deadline = data.calendarEvents[0];
  const deadlineDay = deadline && eventEndDay(deadline);
  const deadlineRoute = deadline && data.routes.find(route => route.id === deadline.routeId);
  const timer = useFocusTimer("studab27:today-focus:v1");
  const currentFocus = timer.focus && timer.focus.taskId === stepKey ? timer.focus : null;
  const seconds = currentFocus ? timer.seconds : focusSeconds;

  return <>
    <header className="today-heading"><h1>Today</h1></header>
    <div className="today-layout">
      <section className="today-step" aria-labelledby="today-step">
        <div className="today-section-heading">
          <h2 id="today-step" ref={stepHeading} tabIndex={-1}>Next step</h2>
          {step ? <a className="text-button" href="#today-progress">Log progress<Icon name="arrow" size={15} /></a>
          : <Link className="text-button" href={target ? `/scholarships/${target.id}` : "/scholarships"}>
            {target ? "Open checklist" : "Open tracker"}<Icon name="arrow" size={15} />
          </Link>}
        </div>
        {target && <p className="today-route">{target.institution}</p>}
        {target && step && stepKey ? <>
          <h3>{step.title}</h3>
          <p>{step.detail}</p>
          <div className="today-step-links">
            <p className="today-evidence">{BASIS_LABELS[step.basis]}{step.optional ? " · if applicable" : ""}</p>
            <Link className="text-button" href={`/scholarships/${target.id}`}>Open checklist<Icon name="arrow" size={15} /></Link>
          </div>
          <div className="today-focus">
            <div>
              <p>Focus timer</p>
              <strong role="timer" aria-label="Focus time remaining">{focusTime(seconds)}</strong>
              <p className="today-timer-status" role="status">
                {currentFocus ? seconds === 0 ? "Session complete" : currentFocus.endAt ? "Running" : "Paused" : ""}
              </p>
            </div>
            <div className="today-timer-actions">
              {currentFocus && seconds > 0
                ? <button className="button secondary" onClick={timer.toggle}>{currentFocus.endAt ? "Pause" : "Resume"}</button>
                : <button className="button primary" disabled={!timer.ready} onClick={() => timer.start(stepKey)}><Icon name="play" size={16} />Start 15 min</button>}
              {currentFocus && <button className="button quiet" onClick={timer.reset}>Reset</button>}
            </div>
          </div>
        </> : <p className="quiet-empty">{!target ? "Choose a main target in Tracker to see a checklist step here."
          : !target.applicationGuide ? "No researched checklist for this scholarship yet."
          : "No unfinished steps in the current guide."}</p>}
      </section>

      <section className="today-deadline" aria-labelledby="today-deadline">
        <div className="today-section-heading">
          <h2 id="today-deadline">Nearest confirmed deadline</h2>
          <Link className="text-button" href="/calendar">Calendar<Icon name="arrow" size={15} /></Link>
        </div>
        {deadline && deadlineDay && deadlineRoute ? <>
          <p className="today-date"><time dateTime={deadlineDay}>{dateLabel(deadlineDay, true)}</time></p>
          <h3>{deadline.title}</h3>
          <p>{deadlineRoute.institution} · {eventClock(deadline)}</p>
          <External href={deadline.sourceUrl}>Official source</External>
        </> : <p className="quiet-empty">No upcoming confirmed deadline for tracked scholarships.</p>}
      </section>

      {target && step && <ProgressForm key={stepKey} routeId={target.id} step={step}
        progress={data.state.requirements?.[target.id]?.[step.id]} act={act} busy={busy}
        onComplete={() => {
          if (currentFocus) timer.reset();
          stepHeading.current?.focus();
        }} />}
    </div>
    <details className="today-help">
      <summary>How Today chooses</summary>
      <p>Today starts with an in-progress step from the main target’s checklist, then uses the first unfinished step. Deadline dates come from published sources for tracked scholarships. Progress changes when saved. Schola can help research a step from its scholarship page.</p>
    </details>
  </>;
}

function ProgressForm({ routeId, step, progress, act, busy, onComplete }: {
  routeId: string;
  step: ApplicationRequirement;
  progress?: RequirementProgress;
  onComplete: () => void;
} & Pick<ViewProps, "act" | "busy">) {
  const [ready, setReady] = useState(false);
  const [statusDraft, setStatusDraft] = useState<RequirementStatus>();
  const [noteDraft, setNoteDraft] = useState<string>();
  useEffect(() => setReady(true), []);
  const disabled = busy || !ready;
  const savedStatus = progress?.status === "NOT_NEEDED" && !step.optional ? "TODO" : progress?.status || "TODO";
  const savedNote = progress?.note || "";
  const status = statusDraft ?? savedStatus;
  const note = noteDraft ?? savedNote;

  return <section className="today-progress" aria-labelledby="today-progress">
    <h2 id="today-progress" tabIndex={-1}>Log progress</h2>
    <form onSubmit={async event => {
      event.preventDefault();
      if (status === savedStatus && note === savedNote) return;
      const saved = await act({
        action: "requirement", routeId, id: step.id,
        ...(status !== savedStatus ? { status } : {}),
        ...(note !== savedNote ? { note } : {}),
      }, "Checklist progress saved.");
      if (saved) {
        setStatusDraft(undefined);
        setNoteDraft(undefined);
        if (status === "DONE" || status === "NOT_NEEDED") onComplete();
      }
    }}>
      <label>Step status
        <select value={status} onChange={event => setStatusDraft(event.target.value as RequirementStatus)} disabled={disabled}>
          {Object.entries(REQUIREMENT_LABELS).filter(([key]) => key !== "NOT_NEEDED" || step.optional)
            .map(([key, title]) => <option key={key} value={key}>{title}</option>)}
        </select>
      </label>
      <label>Private note
        <textarea rows={2} maxLength={2000} value={note} onChange={event => setNoteDraft(event.target.value)}
          placeholder="Where to pick up next" disabled={disabled} />
      </label>
      <button className="button primary" disabled={disabled || (status === savedStatus && note === savedNote)}>
        {busy ? "Saving…" : "Save progress"}
      </button>
    </form>
  </section>;
}
