import { homeOg } from "@/utils/og-image";

export const dynamic = "force-static";

export function GET() {
	return homeOg("dark");
}
