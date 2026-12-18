import Link from "next/link";
import { Brand } from "./brand";

export function Footer() {
  return <footer className="bg-[#171c1b] px-5 py-10 text-[#d7dfda] sm:px-8"><div className="mx-auto flex max-w-6xl flex-col gap-8 sm:flex-row sm:items-end sm:justify-between"><div><div className="[&_a]:text-white"><Brand /></div><p className="mt-4 max-w-sm text-sm leading-6 text-[#aeb9b2]">A focused tool for retrieving social video when you have the required authorization.</p></div><div className="flex flex-wrap gap-x-6 gap-y-3 text-sm"><Link className="hover:text-white" href="/privacy">Privacy policy</Link><Link className="hover:text-white" href="/terms">Terms</Link><a className="hover:text-white" href="mailto:hello@reelgrab.example">Contact</a></div></div><div className="mx-auto mt-9 max-w-6xl border-t border-white/10 pt-5 text-xs text-[#84918a]">© {new Date().getFullYear()} ReelGrab. Use only with permission.</div></footer>;
}
