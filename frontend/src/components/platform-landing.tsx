import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { Platform } from "@/lib/platforms";
import { DownloadExperience } from "./download-experience";
import { Footer } from "./footer";
import { Header } from "./header";
import { LandingSections } from "./landing-sections";

export function buildPlatformMetadata(platform: string): Metadata { const name = `${platform.charAt(0).toUpperCase()}${platform.slice(1)}`; return { title: `${name} video downloader`, description: `Check whether an ${name} video is available through an authorized ReelGrab workflow.` }; }
export function PlatformLanding({ platform }: { platform: Platform }) { return <><Header /><main><div className="mx-auto max-w-6xl px-5 pt-7 sm:px-8"><Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#61696a] hover:text-[#17191c]"><ArrowLeft aria-hidden="true" size={16} />All platforms</Link></div><DownloadExperience focusPlatform={platform} /><LandingSections /></main><Footer /></>; }
