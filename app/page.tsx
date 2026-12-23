"use client";

import { FormEvent, ReactNode, useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, Circle, Loader2, Monitor, Smartphone } from "lucide-react";
import { topicPresets } from "@/lib/topics";
import { pipelineSteps, type AspectRatio, type PipelineStep, type PublicJobState } from "@/lib/types";

const fieldClass =
  "w-full rounded border border-reel-line bg-reel-field px-3 py-2 text-sm text-reel-text outline-none focus:border-reel-accent disabled:opacity-40";

export default function Home() {
  const [topicId, setTopicId] = useState("");
  const [prompt, setPrompt] = useState("Why Roman concrete lasts for 2,000 years");
  const [vibe, setVibe] = useState("Curious and fast");
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("9:16");
  const [job, setJob] = useState<PublicJobState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const steps = job?.steps ?? pipelineSteps;
  const isBusy = isSubmitting || job?.status === "queued" || job?.status === "running";

  function showVideo(blob: Blob | null) {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    objectUrlRef.current = blob ? URL.createObjectURL(blob) : null;
    setVideoSrc(objectUrlRef.current);
  }

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!job?.id || job.status === "completed" || job.status === "failed") {
      return;
    }

    const intervalId = window.setInterval(async () => {
      try {
        const next = await readJson(await fetch(`/api/generate/${job.id}`, { cache: "no-store" }));
        setJob(next);
        if (next.error) {
          setError(next.error);
        }
      } catch (pollError) {
        setError(messageOf(pollError, "Could not read the progress."));
      }
    }, 1500);

    return () => window.clearInterval(intervalId);
  }, [job?.id, job?.status]);

  useEffect(() => {
    if (job?.status !== "completed" || !job.videoUrl) {
      return;
    }

    let isCurrent = true;
    fetch(job.videoUrl, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Could not load the video.");
        }
        const blob = await response.blob();
        if (isCurrent) {
          showVideo(blob);
        }
      })
      .catch((videoError) => setError(messageOf(videoError, "Could not load the video.")));

    return () => {
      isCurrent = false;
    };
  }, [job?.status, job?.videoUrl]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    setJob(null);
    showVideo(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(topicId ? { aspectRatio, topicId } : { aspectRatio, prompt, vibe })
      });
      setJob(await readJson(response));
    } catch (submitError) {
      setError(messageOf(submitError, "Could not start."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-[1500px] px-6 py-8">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold">Promptreel</h1>
        <p className="mt-1 text-sm text-reel-muted">Write a prompt, get a narrated video of about 40 seconds.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)_360px]">
        <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
          <Field label="Topic" htmlFor="topic">
            <select id="topic" value={topicId} onChange={(event) => setTopicId(event.target.value)} className={fieldClass}>
              <option value="">Use my prompt</option>
              {topicPresets.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Prompt" htmlFor="prompt">
            <textarea
              id="prompt"
              rows={5}
              value={prompt}
              disabled={topicId !== ""}
              onChange={(event) => setPrompt(event.target.value)}
              className={`${fieldClass} resize-none`}
            />
          </Field>

          <Field label="Mood" htmlFor="vibe">
            <input
              id="vibe"
              value={vibe}
              disabled={topicId !== ""}
              onChange={(event) => setVibe(event.target.value)}
              className={fieldClass}
            />
          </Field>

          <Field label="Format">
            <div className="grid grid-cols-2 gap-2">
              <FormatButton
                active={aspectRatio === "9:16"}
                icon={<Smartphone className="h-4 w-4" />}
                label="9:16"
                onClick={() => setAspectRatio("9:16")}
              />
              <FormatButton
                active={aspectRatio === "16:9"}
                icon={<Monitor className="h-4 w-4" />}
                label="16:9"
                onClick={() => setAspectRatio("16:9")}
              />
            </div>
          </Field>

          <button
            type="submit"
            disabled={isBusy}
            className="flex h-11 items-center justify-center gap-2 rounded bg-reel-accent text-sm font-semibold text-black disabled:opacity-50"
          >
            {isBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {isBusy ? "Working" : "Make the video"}
          </button>
        </form>

        <section className="flex items-start justify-center">
          <Preview aspectRatio={job?.input.aspectRatio ?? aspectRatio} videoSrc={videoSrc} />
        </section>

        <aside className="flex min-w-0 flex-col gap-6">
          <section>
            <h2 className="mb-3 text-sm font-semibold">Progress</h2>
            <ol className="space-y-3">
              {steps.map((step) => (
                <ProgressRow key={step.id} step={step} />
              ))}
            </ol>
            {error ? (
              <p className="mt-4 flex gap-2 text-sm text-red-300">
                <AlertTriangle className="mt-0.5 h-4 w-4 flex-none" />
                <span className="min-w-0 break-words">{error}</span>
              </p>
            ) : null}
          </section>

          {job?.payload ? (
            <section className="min-w-0">
              <h2 className="mb-1 text-sm font-semibold">{job.payload.title}</h2>
              <p className="mb-4 text-sm text-reel-muted">{job.payload.description}</p>
              <ol className="space-y-3">
                {job.payload.scenes.map((scene, index) => (
                  <li key={index} className="border-l border-reel-line pl-3 text-sm">
                    <p>{scene.scriptSegment.replace(/\[pause=[^\]]*\]/g, "").trim()}</p>
                    <p className="mt-1 text-xs text-reel-muted">
                      {(scene.actualDuration ?? scene.duration).toFixed(1)} s,{" "}
                      {scene.pexelsUrl ? (
                        <a href={scene.pexelsUrl} target="_blank" rel="noreferrer" className="underline">
                          {scene.searchQuery} on Pexels
                        </a>
                      ) : (
                        scene.searchQuery
                      )}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          <p className="text-xs text-reel-muted">
            Videos provided by{" "}
            <a href="https://www.pexels.com" target="_blank" rel="noreferrer" className="underline">
              Pexels
            </a>
          </p>
        </aside>
      </div>
    </main>
  );
}

async function readJson(response: Response) {
  const data = (await response.json()) as PublicJobState & { error?: string };
  if (!response.ok) {
    throw new Error(data.error || `The server answered with ${response.status}.`);
  }
  return data;
}

function messageOf(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function Field({ label, htmlFor, children }: { label: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm text-reel-muted">
        {label}
      </label>
      {children}
    </div>
  );
}

function FormatButton({
  active,
  icon,
  label,
  onClick
}: {
  active: boolean;
  icon: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex h-10 items-center justify-center gap-2 rounded border text-sm ${
        active ? "border-reel-accent text-reel-accent" : "border-reel-line text-reel-muted"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function Preview({ aspectRatio, videoSrc }: { aspectRatio: AspectRatio; videoSrc: string | null }) {
  const size = aspectRatio === "9:16" ? "aspect-[9/16] h-[640px]" : "aspect-video w-full";

  return (
    <div className={`grid max-w-full place-items-center overflow-hidden rounded bg-reel-field ${size}`}>
      {videoSrc ? (
        <video src={videoSrc} controls loop playsInline className="h-full w-full object-contain" />
      ) : (
        <p className="px-6 text-center text-sm text-reel-muted">The video appears here.</p>
      )}
    </div>
  );
}

function ProgressRow({ step }: { step: PipelineStep }) {
  return (
    <li className="flex gap-3 text-sm">
      <StatusIcon status={step.status} />
      <div className="min-w-0">
        <p>{step.label}</p>
        {step.message ? <p className="break-words text-xs text-reel-muted">{step.message}</p> : null}
      </div>
    </li>
  );
}

function StatusIcon({ status }: { status: PipelineStep["status"] }) {
  const className = "mt-0.5 h-4 w-4 flex-none";

  switch (status) {
    case "completed":
      return <Check className={`${className} text-reel-accent`} />;
    case "running":
      return <Loader2 className={`${className} animate-spin text-reel-accent`} />;
    case "failed":
      return <AlertTriangle className={`${className} text-red-300`} />;
    default:
      return <Circle className={`${className} text-reel-line`} />;
  }
}
