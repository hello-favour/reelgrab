import { Camera, MessageCircle, Music2 } from "lucide-react";
import type { Platform } from "@/lib/platforms";
const icons = { instagram: Camera, facebook: MessageCircle, tiktok: Music2 };
export function PlatformMark({ platform, size = 18 }: { platform: Platform; size?: number }) { const Icon = icons[platform]; return <Icon aria-hidden="true" size={size} strokeWidth={2.1} />; }
