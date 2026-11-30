import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// Remet <title> et la balise meta tout en haut du fichier : la page publiée
// ne cherche le titre que dans les premiers 8 Ko.
const titreEnHaut = {
  name: "titre-en-haut",
  enforce: "post",
  generateBundle(_, bundle) {
    for (const f of Object.values(bundle)) {
      if (!f.fileName.endsWith(".html")) continue;
      const html = String(f.source);
      const tete = html.match(/<title>.*?<\/title>[^<]*<meta name="viewport"[^>]*>\s*<meta name="claude:viewport-fit-sides"[^>]*>/s);
      if (tete) f.source = tete[0] + "\n" + html.replace(tete[0], "");
    }
  },
};

// Vrai document HTML (sinon Safari passe en mode « quirks »).
const vraiDocument = {
  name: "vrai-document",
  enforce: "post",
  generateBundle(_, bundle) {
    for (const f of Object.values(bundle)) {
      if (f.fileName.endsWith(".html") && !/^<!doctype/i.test(String(f.source)))
        f.source = '<!doctype html>\n<html lang="fr">\n<meta charset="utf-8">\n' + f.source;
    }
  },
};

// `npm run build` : un seul fichier dist/index.html (images comprises), qu'on peut ouvrir d'un double-clic
// ou publier sur claude.ai.
// `npm run build:pages` : version GitHub Pages (appli iPhone), en fichiers séparés : la page est légère et
// s'affiche tout de suite (le fichier unique fait 3 Mo, l'iPhone restait sur une page blanche le temps de le charger).
export default defineConfig(({ mode }) => mode === "pages"
  ? { base: "./", plugins: [vraiDocument] }
  : { plugins: [viteSingleFile(), titreEnHaut, vraiDocument] });
