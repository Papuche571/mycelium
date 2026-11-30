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
      // Vrai document HTML (sinon Safari passe en mode « quirks ») pour la version installée sur GitHub Pages.
      if (!/^<!doctype/i.test(String(f.source))) f.source = '<!doctype html>\n<html lang="fr">\n' + f.source;
    }
  },
};

// Le build produit un seul fichier dist/index.html, qu'on peut ouvrir d'un double-clic
// ou publier tel quel.
export default defineConfig({ plugins: [viteSingleFile(), titreEnHaut] });
