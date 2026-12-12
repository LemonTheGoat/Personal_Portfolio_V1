import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const CACHE_DIR = resolve(__dirname, "../../.cache/logos");

const BASE_URL =
	"https://raw.githubusercontent.com/fastfetch-cli/fastfetch/refs/heads/dev/src/logo/ascii/";

const FALLBACK_GENTOO_LOGO = `$1         -/oyddmdhs+:.
     -o$2dNMMMMMMMMNNmhy+$1-\`
   -y$2NMMMMMMMMMMMNNNmmdhy$1+-
 \`o$2mMMMMMMMMMMMMNmdmmmmddhhy$1/\`
 om$2MMMMMMMMMMMN$1hhyyyo$2hmdddhhhd$1o\`
.y$2dMMMMMMMMMMd$1hs++so/s$2mdddhhhhdm$1+\`
 oy$2hdmNMMMMMMMN$1dyooy$2dmddddhhhhyhN$1d.
  :o$2yhhdNNMMMMMMMNNNmmdddhhhhhyym$1Mh
    .:\`$2+sydNMMMMMNNNmmmdddhhhhhhmM$1my
       /m$2MMMMMMNNNmmmdddhhhhhmMNh$1s:
    \`o$2NMMMMMMMNNNmmmddddhhdmMNhs$1+\`
  \`s$2NMMMMMMMMNNNmmmdddddmNMmhs$1/.
 /N$2MMMMMMMMNNNNmmmdddmNMNdso$1:\`
+M$2MMMMMMNNNNNmmmmdmNMNdso$1/-
yM$2MNNNNNNNmmmmmNNMmhs+/$1-\`
/h$2MMNNNNNNNNMNdhs++/$1-\`
\`/$2ohdmmddhys+++/:$1.\`
  \`-//////:--.`;

export async function fetchLogo(distro: string): Promise<string> {
	const cachePath = resolve(CACHE_DIR, `${distro}.txt`);
	if (existsSync(cachePath)) {
		return readFileSync(cachePath, "utf-8");
	}
	try {
		const logo = await fetch(`${BASE_URL}/${distro.at(0)}/${distro}.txt`);
		if (!logo.ok) {
			return FALLBACK_GENTOO_LOGO;
		}
		const text = await logo.text();
		mkdirSync(CACHE_DIR, { recursive: true });
		writeFileSync(cachePath, text);
		return text;
	} catch {
		return FALLBACK_GENTOO_LOGO;
	}
}
