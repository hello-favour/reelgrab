"use client";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Brand } from "./brand";

const links = [{ href: "#how-it-works", label: "How it works" }, { href: "#platforms", label: "Platforms" }, { href: "#faq", label: "FAQ" }];
export function Header() {
  const [open, setOpen] = useState(false);
  return <header className="border-b border-[#e7e8e8] bg-[#fcfcfb]"><div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 sm:px-8"><Brand /><nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">{links.map((link) => <Link key={link.href} className="text-sm font-medium text-[#62686b] hover:text-[#17191c]" href={link.href}>{link.label}</Link>)}</nav><a className="hidden rounded-lg bg-[#17191c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#303438] md:inline-flex" href="#download">Get started</a><button className="inline-flex size-10 items-center justify-center rounded-lg text-[#17191c] md:hidden" type="button" aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen((current) => !current)}><span className="sr-only">{open ? "Close navigation" : "Open navigation"}</span>{open ? <X aria-hidden="true" size={22} /> : <Menu aria-hidden="true" size={22} />}</button></div>{open && <nav id="mobile-navigation" aria-label="Mobile navigation" className="border-t border-[#e7e8e8] px-5 py-4 md:hidden"><div className="mx-auto flex max-w-6xl flex-col gap-1">{links.map((link) => <Link key={link.href} className="rounded-lg px-3 py-3 text-sm font-medium text-[#454a4d] hover:bg-[#f1f2f1]" href={link.href} onClick={() => setOpen(false)}>{link.label}</Link>)}<a className="mt-2 rounded-lg bg-[#17191c] px-3 py-3 text-center text-sm font-semibold text-white" href="#download" onClick={() => setOpen(false)}>Get started</a></div></nav>}</header>;
}
