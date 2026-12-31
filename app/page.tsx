import { App } from "@/components/app";
import { offered } from "@/lib/backend";

/** Made for each request: which ERPs there are is read from the server's settings when it runs, not when it is built. */
export const dynamic = "force-dynamic";
export default function Page() { return <App erps={offered()} />; }
