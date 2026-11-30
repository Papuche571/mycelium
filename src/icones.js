// Petites icônes des colonies (SVG 24×24, tracé clair sur une pastille de la couleur de l'ère).
const G = {
  champignon: '<path d="M4 12a8 7 0 0 1 16 0z"/><path d="M10 12v7h4v-7"/>',
  morille: '<path d="M12 3c4 2 5 6 4 10H8c-1-4 0-8 4-10z"/><path d="M10 7l4 2M9 10l6 1"/><path d="M10.5 13v6h3v-6"/>',
  mousse: '<path d="M3 18c2-5 4-5 5 0c1-6 5-6 6 0c1-5 4-5 6 0"/>',
  souche: '<path d="M6 9v9h12V9"/><ellipse cx="12" cy="9" rx="6" ry="2"/><path d="M4 18h16"/>',
  hyphes: '<path d="M12 3v18M12 9l-6 4M12 13l6 4M12 6l5-2M12 16l-4 4"/>',
  rond: '<circle cx="12" cy="5" r="1.6"/><circle cx="18" cy="9" r="1.6"/><circle cx="17" cy="16" r="1.6"/><circle cx="7" cy="16" r="1.6"/><circle cx="6" cy="9" r="1.6"/><circle cx="12" cy="19" r="1.6"/>',
  arbre: '<path d="M12 3l7 11H5z"/><path d="M12 14v6"/>',
  truffe: '<path d="M6 14c0-5 3-8 6-8s6 3 6 8-3 5-6 5-6 0-6-5z"/><path d="M10 11h.1M14 13h.1M11 15h.1"/>',
  fourmi: '<circle cx="6" cy="12" r="2"/><circle cx="12" cy="12" r="2.4"/><circle cx="18" cy="12" r="2"/><path d="M10 9l-2-3M14 9l2-3M10 15l-2 3M14 15l2 3"/>',
  lichen: '<path d="M4 17c2-7 14-7 16 0z"/><path d="M8 13h.1M12 11h.1M16 13h.1"/>',
  reseau: '<circle cx="6" cy="6" r="2"/><circle cx="18" cy="7" r="2"/><circle cx="12" cy="18" r="2"/><circle cx="12" cy="11" r="1.5"/><path d="M7.5 7.5L11 10M16.5 8L13 10M12 12.5V16"/>',
  tronc: '<path d="M9 21V5c0-1 6-1 6 0v16"/><path d="M9 9h6M9 14h6"/>',
  bulles: '<circle cx="8" cy="15" r="3"/><circle cx="15" cy="10" r="4"/><circle cx="16" cy="18" r="1.8"/>',
  nuage: '<path d="M7 17h10a4 4 0 0 0 0-8 5 5 0 0 0-9.5 1.5A3.3 3.3 0 0 0 7 17z"/>',
  planete: '<circle cx="12" cy="12" r="5.5"/><path d="M3 15c4 2 14-1 18-6"/>',
  atome: '<circle cx="12" cy="12" r="1.8"/><ellipse cx="12" cy="12" rx="9" ry="3.5"/><ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(-60 12 12)"/>',
  comete: '<circle cx="16" cy="8" r="3"/><path d="M13.5 10.5L4 20M14 12l-6 7M12 9.5L5 15"/>',
  spirale: '<path d="M12 12c0-1.5 2-1.5 2 0s-1.5 3-3.5 2.5S8 11 10 9s6-1.5 6.5 2.5S14 18 10.5 17 5 12 7 8s9-4 11 1"/>',
  galaxie: '<ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-20 12 12)"/><circle cx="12" cy="12" r="2"/>',
  etoile: '<path d="M12 3l2.5 6 6.5.5-5 4.2 1.6 6.3L12 16.6 6.4 20l1.6-6.3-5-4.2 6.5-.5z"/>',
  lutin: '<path d="M12 2l-5 9h10z"/><circle cx="12" cy="14" r="3"/><path d="M8 21c0-3 2-4 4-4s4 1 4 4"/><path d="M17 11l2 1"/>',
  // pour les améliorations générales
  clic: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10M12 9.5a1.5 1.5 0 0 1 3 0V11M15 10.5a1.5 1.5 0 0 1 3 0V15c0 3-2 6-6 6s-5.5-2-7-5l-1-2a1.5 1.5 0 0 1 2.5-1.5L9 15"/>',
  soleil: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  chapeau: '<path d="M3 13a9 7 0 0 1 18 0z"/><path d="M7 10h.1M12 8h.1M16 10h.1"/><path d="M5 16h14"/>',
  lamelles: '<path d="M3 9a9 4 0 0 0 18 0z"/><path d="M6 10.5l1.5 2.5M9 11.5l.8 2.5M12 12v2.5M15 11.5l-.8 2.5M18 10.5l-1.5 2.5"/><path d="M11 14v6h2v-6"/>',
  eclat: '<path d="M12 2l1.5 5.5L19 6l-3.5 4.5L21 13l-5.5 1L17 20l-5-3.5L7 20l1.5-6L3 13l5.5-2.5L5 6l5.5 1.5z"/>',
  goutte: '<path d="M12 3c3 5 6 8 6 11a6 6 0 0 1-12 0c0-3 3-6 6-11z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>',
  racines: '<path d="M4 7h16"/><path d="M12 7v5M12 12l-4 4-1 4M12 12l4 3 2 4M12 12v8M8 16l-3 1M16 15l3-1"/>',
  brume: '<path d="M3 8h12M6 12h15M3 16h10M9 20h10"/>',
  humus: '<path d="M3 10h18M3 15h18"/><path d="M6 12.5h.1M11 12.5h.1M17 12.5h.1M8 18h.1M14 18h.1M5 7h.1M12 6h.1M18 7h.1"/>',
  galerie: '<path d="M3 6h18"/><path d="M8 6c0 4 3 4 3 7s-4 2-4 6M11 13h6c2 0 2 3 0 4"/><circle cx="7" cy="19" r="1.3"/>',
  paume: '<path d="M7 12V6a1.5 1.5 0 0 1 3 0v5M10 10V4.5a1.5 1.5 0 0 1 3 0V10M13 10V5.5a1.5 1.5 0 0 1 3 0V11M16 11V8a1.5 1.5 0 0 1 3 0v6c0 4-3 7-7 7-3 0-5-2-6-4l-2-4a1.5 1.5 0 0 1 2.5-1.5L7 14"/>',
  sucre: '<path d="M12 3l7 4v8l-7 4-7-4V7z"/><path d="M12 11v8M5 7l7 4 7-4"/>',
  couronne: '<path d="M4 18L3 8l5 4 4-7 4 7 5-4-1 10z"/><path d="M4 21h16"/>',
  geant: '<path d="M4 20l6-14 4 7 3-4 4 11z"/><path d="M8.5 10l1.5 1.5 1.5-1"/>',
  sablier: '<path d="M6 3h12M6 21h12M7 3c0 6 10 6 10 9s-10 3-10 9M17 3c0 6-10 6-10 9s10 3 10 9"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  vague: '<path d="M2 9c3-3 5 3 8 0s5-3 8 0 4 0 4 0M2 15c3-3 5 3 8 0s5-3 8 0 4 0 4 0"/>',
  vent: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',
  constellation: '<circle cx="5" cy="17" r="1.4"/><circle cx="10" cy="9" r="1.4"/><circle cx="15" cy="13" r="1.4"/><circle cx="19" cy="5" r="1.4"/><path d="M6 16l3.4-5.8M11.2 9.8l2.6 2.4M15.8 11.8L18.4 6.2"/>',
  explosion: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M5 19l3-3M16 8l3-3"/>',
  luciole: '<ellipse cx="12" cy="13" rx="3" ry="5"/><path d="M12 8V5M9 10L5 7M15 10l4-3"/><circle cx="12" cy="16" r="1.4"/>',
};
const PAR_COLONIE = {
  mousse: "mousse", souche: "souche", hyphes: "hyphes", rond: "rond", foret: "arbre", morilliere: "morille",
  truffiere: "truffe", fourmis: "fourmi", panellus: "champignon", lichen: "lichen", cordyceps: "hyphes",
  mycorhizes: "reseau", armillaire: "champignon", penicillium: "bulles", prototaxites: "tronc", nuages: "nuage",
  fermentation: "bulles", gaia: "planete", reacteur: "atome", panspermie: "comete", nebuleuse: "spirale",
  galaxie: "galaxie", etoile: "etoile", lutins: "lutin",
};

export function icone(id, teinte) {
  const glyphe = G[PAR_COLONIE[id]] ?? G.champignon;
  return `<svg class="icone" viewBox="0 0 52 52" aria-hidden="true">
    <circle cx="26" cy="26" r="24" fill="${teinte}" fill-opacity=".18" stroke="${teinte}" stroke-width="1.5"/>
    <g transform="translate(14 14)" fill="none" stroke="${teinte}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${glyphe}</g>
  </svg>`;
}

// Icône d'une amélioration générale (champ `icone` dans AMELIORATIONS).
// `rang` (1, 2, 3) ajoute une petite pastille : sert aux améliorations de colonie.
export function iconeGlyphe(cle, teinte, rang = 0) {
  const badge = rang ? `<circle cx="42" cy="42" r="9" fill="#1d1a12" stroke="${teinte}" stroke-width="1.5"/>
    <text x="42" y="46" text-anchor="middle" font-size="11" font-weight="700" fill="${teinte}">${"I".repeat(rang)}</text>` : "";
  return `<svg class="icone" viewBox="0 0 52 52" aria-hidden="true">
    <circle cx="26" cy="26" r="24" fill="${teinte}" fill-opacity=".18" stroke="${teinte}" stroke-width="1.5"/>
    <g transform="translate(14 14)" fill="none" stroke="${teinte}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${G[cle] ?? G.soleil}</g>${badge}
  </svg>`;
}

// Icône d'une amélioration de colonie : celle de la colonie, avec son niveau (I, II, III).
export const iconeAmeliorationColonie = (id, teinte, rang) => iconeGlyphe(PAR_COLONIE[id] ?? "champignon", teinte, rang);
