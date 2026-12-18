"use client";

import { AlertCircle, Check, Clipboard, Link2, LoaderCircle, Search, ShieldCheck, X } from "lucide-react";
import { useMemo, useState } from "react";
import { detectPlatform, platforms, type Platform } from "@/lib/platforms";
import { PlatformMark } from "./platform-mark";
import { VideoPreview } from "./video-preview";

type WorkflowState = "idle" | "loading" | "success" | "error";
const platformOrder: Platform[] = ["instagram", "facebook", "tiktok"];

export function DownloadExperience({ focusPlatform }: { focusPlatform?: Platform } = {}) {
  const [url, setUrl] = useState("");
  const [state, setState] = useState<WorkflowState>("idle");
  const [message, setMessage] = useState("");
  const detected = useMemo(() => detectPlatform(url), [url]);
  const activePlatform = detected ?? (focusPlatform ? platforms[focusPlatform] : null);

  async function handlePaste() {
    if (!navigator.clipboard?.readText) { setState("error"); setMessage("Clipboard access is unavailable. Paste the link directly into the field."); return; }
    try { setUrl(await navigator.clipboard.readText()); setState("idle"); setMessage(""); }
    catch { setState("error"); setMessage("Clipboard permission was not granted. Paste the link directly into the field."); }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!detectPlatform(url)) { setState("error"); setMessage("Enter a valid Instagram, Facebook, or TikTok video URL to continue."); return; }
    setState("loading"); setMessage("");
    window.setTimeout(() => { setState("success"); setMessage("Mock preview loaded for frontend testing. No media was retrieved."); }, 500);
  }

  const heading = focusPlatform ? `${platforms[focusPlatform].label} video downloader` : "Save the videos you’re authorized to keep.";
  const description = focusPlatform ? `Paste an eligible ${platforms[focusPlatform].label} link to check its availability. ReelGrab only supports authorized retrieval.` : "Paste a supported link, connect the right account when available, and keep your workflow simple.";

  return <section id="download" className="relative overflow-hidden px-5 pb-16 pt-16 sm:px-8 sm:pb-24 sm:pt-24"><div className="mx-auto max-w-4xl text-center"><p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#dfe7e1] bg-[#f4faf5] px-3 py-1.5 text-xs font-semibold text-[#25754a]"><ShieldCheck aria-hidden="true" size={15} />Built for authorized media retrieval</p><h1 className="mx-auto max-w-3xl text-balance text-4xl font-semibold leading-[1.06] tracking-[-0.055em] text-[#17191c] sm:text-5xl md:text-6xl">{heading}</h1><p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-7 text-[#62686b] sm:text-lg">{description}</p></div><div className="mx-auto mt-9 max-w-3xl sm:mt-11"><form onSubmit={handleSubmit} className="rounded-2xl border border-[#e0e3e1] bg-white p-3 shadow-[0_14px_38px_rgba(20,24,22,0.06)] sm:p-4"><label htmlFor="video-url" className="sr-only">Video URL</label><div className="flex flex-col gap-2 sm:flex-row"><div className="relative min-w-0 flex-1"><Link2 aria-hidden="true" size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#737a7b]" /><input id="video-url" value={url} onChange={(event) => { setUrl(event.target.value); setState("idle"); setMessage(""); }} className="h-13 w-full rounded-xl border border-transparent bg-[#f4f5f4] py-3 pl-11 pr-20 text-sm text-[#17191c] outline-none placeholder:text-[#858b8c] focus:border-[#78c99a] focus:bg-white sm:text-base" placeholder="Paste a video link here" inputMode="url" autoComplete="url" aria-describedby="url-helper workflow-message" />{url && <button type="button" className="absolute right-2 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#6d7375] hover:bg-white hover:text-[#17191c]" onClick={() => { setUrl(""); setState("idle"); setMessage(""); }}><span className="sr-only">Clear URL</span><X aria-hidden="true" size={17} /></button>}</div><div className="flex gap-2"><button type="button" onClick={handlePaste} className="inline-flex h-13 items-center justify-center gap-2 rounded-xl border border-[#dde0df] px-4 text-sm font-semibold text-[#41484a] hover:bg-[#f6f7f6]" aria-label="Paste a video URL from clipboard"><Clipboard aria-hidden="true" size={17} /><span className="hidden sm:inline">Paste</span></button><button type="submit" disabled={state === "loading"} className="inline-flex h-13 flex-1 items-center justify-center gap-2 rounded-xl bg-[#1d2422] px-5 text-sm font-semibold text-white hover:bg-[#313a37] disabled:cursor-wait disabled:bg-[#5d6763] sm:flex-none">{state === "loading" ? <LoaderCircle aria-hidden="true" size={18} className="animate-spin" /> : <Search aria-hidden="true" size={18} />}{state === "loading" ? "Checking" : "Get video"}</button></div></div><div className="flex min-h-8 items-center justify-between gap-3 px-1 pt-3"><p id="url-helper" className="text-xs leading-5 text-[#747b7d]">Only download videos you own or are authorized to retrieve.</p>{detected && <span className="hidden shrink-0 items-center gap-1.5 text-xs font-semibold sm:inline-flex" style={{ color: detected.accent }}><PlatformMark platform={detected.id} size={14} />{detected.label} detected</span>}</div><div id="workflow-message" aria-live="polite" className="px-1">{state === "error" && <p className="flex items-center gap-2 text-sm text-[#b13b35]"><AlertCircle aria-hidden="true" size={16} />{message}</p>}{state === "success" && <p className="flex items-center gap-2 text-sm text-[#21864c]"><Check aria-hidden="true" size={16} />{message}</p>}</div></form><div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-[#697072]" aria-label="Supported platforms"><span className="font-medium text-[#505759]">Works with</span>{platformOrder.map((platform) => <span key={platform} className="inline-flex items-center gap-1.5"><PlatformMark platform={platform} size={16} />{platforms[platform].label}</span>)}</div>{state === "success" && activePlatform && <div className="mx-auto mt-8 max-w-2xl text-left"><VideoPreview platform={activePlatform} /></div>}</div></section>;
}
