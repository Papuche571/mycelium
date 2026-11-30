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
  // pour les améliorations générales
  clic: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10M12 9.5a1.5 1.5 0 0 1 3 0V11M15 10.5a1.5 1.5 0 0 1 3 0V15c0 3-2 6-6 6s-5.5-2-7-5l-1-2a1.5 1.5 0 0 1 2.5-1.5L9 15"/>',
  soleil: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  luciole: '<ellipse cx="12" cy="13" rx="3" ry="5"/><path d="M12 8V5M9 10L5 7M15 10l4-3"/><circle cx="12" cy="16" r="1.4"/>',
};
const PAR_COLONIE = {
  mousse: "mousse", souche: "souche", hyphes: "hyphes", rond: "rond", foret: "arbre", morilliere: "morille",
  truffiere: "truffe", fourmis: "fourmi", panellus: "champignon", lichen: "lichen", cordyceps: "hyphes",
  mycorhizes: "reseau", armillaire: "champignon", penicillium: "bulles", prototaxites: "tronc", nuages: "nuage",
  fermentation: "bulles", gaia: "planete", reacteur: "atome", panspermie: "comete", nebuleuse: "spirale",
  galaxie: "galaxie", etoile: "etoile",
};

export function icone(id, teinte) {
  const glyphe = G[PAR_COLONIE[id]] ?? G.champignon;
  return `<svg class="icone" viewBox="0 0 52 52" aria-hidden="true">
    <circle cx="26" cy="26" r="24" fill="${teinte}" fill-opacity=".18" stroke="${teinte}" stroke-width="1.5"/>
    <g transform="translate(14 14)" fill="none" stroke="${teinte}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${glyphe}</g>
  </svg>`;
}

// Icône d'une amélioration générale : main (clic), luciole ou soleil (production).
export function iconeGlyphe(cle, teinte) {
  return `<svg class="icone" viewBox="0 0 52 52" aria-hidden="true">
    <circle cx="26" cy="26" r="24" fill="${teinte}" fill-opacity=".18" stroke="${teinte}" stroke-width="1.5"/>
    <g transform="translate(14 14)" fill="none" stroke="${teinte}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${G[cle]}</g>
  </svg>`;
}
