import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";

import type { systems } from "./themes";

type SystemFont = (typeof systems)[number]["font"];

export const FONT_FAMILY: Record<SystemFont, string> = {
	"JetBrains Mono": "JetBrains Mono",
	"Ubuntu Mono": "JetBrains Mono",
	Hack: "JetBrains Mono",
	Inter: "JetBrains Mono",
	"Noto Sans": "JetBrains Mono",
	"Noto Sans Mono": "JetBrains Mono",
	"Roboto Mono": "JetBrains Mono",
	"Iosevka Term": "JetBrains Mono",
	"DejaVu Sans Mono": "JetBrains Mono",
	"Liberation Mono": "JetBrains Mono",
	"Cascadia Mono": "JetBrains Mono",
	"SF Mono": "JetBrains Mono",
	Monospace: "JetBrains Mono",
	Cantarell: "JetBrains Mono",
};

export function fontStack(family = "JetBrains Mono"): string {
	return `'${family}', ui-monospace, 'SF Mono', Menlo, Monaco, monospace`;
}
