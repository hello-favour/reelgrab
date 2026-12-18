import { PlatformLanding, buildPlatformMetadata } from "@/components/platform-landing";
export const metadata = buildPlatformMetadata("facebook");
export default function FacebookVideoDownloaderPage() { return <PlatformLanding platform="facebook" />; }
