import { Aperture } from "lucide-react";
import Link from "next/link";

export function Brand() {
  return <Link className="inline-flex items-center gap-2 rounded-sm text-[#17191c] focus-visible:outline-offset-4" href="/" aria-label="ReelGrab home"><span className="flex size-8 items-center justify-center rounded-lg bg-[#17191c] text-white"><Aperture aria-hidden="true" size={18} strokeWidth={2.2} /></span><span className="text-lg font-semibold tracking-[-0.04em]">ReelGrab</span></Link>;
}
