// Faces for the five answers and one character per emotional age, in the bold comic style of /portal/img/domains/persona.
window.EMOTION_ART = (() => {
  "use strict";
  const K = "#111", P = "#FF7DB0", B = "#1F5BFF", Y = "#FFD21F", O = "#FF4A1C", W = "#fff";
  const COLORS = ["#FF6A45", "#FFA94D", "#FFD21F", "#A9E5A0", "#8FD3FF"];
  const group = inner => `<g stroke="${K}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" fill="none">${inner}</g>`;
  const path = (d, fill = "none", more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
  const dot = (x, y, r, fill = K, more = 'stroke="none"') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
  const FEATURES = [
    path("M28 34l16 9M72 34l-16 9") + dot(37, 50, 5) + dot(63, 50, 5) + path("M30 74c4-14 36-14 40 0z", W) + path("M43 65v8M57 65v8", "none", 'stroke-width="3"') + path("M22 16C16 8 24 6 22-2M78 16c6-8-2-10 0-18"),
    path("M30 38l13 4M70 38l-13 4") + dot(37, 50, 5) + dot(63, 50, 5) + path("M36 72c6-9 22-9 28 0"),
    dot(37, 46, 5) + dot(63, 46, 5) + path("M36 68h28"),
    dot(37, 46, 5) + dot(63, 46, 5) + path("M34 64c8 10 24 10 32 0"),
    path("M29 47c4 5 12 5 16 0M55 47c4 5 12 5 16 0") + path("M32 62c8 14 28 14 36 0") + dot(26, 60, 4, P) + dot(74, 60, 4, P),
  ];
  const face = level => `<svg viewBox="0 -6 100 108" aria-hidden="true">${group(dot(50, 52, 42, COLORS[level], "") + FEATURES[level])}</svg>`;

  // One head, half pink and half blue like the app's own character, with a prop for each age.
  const head = path("M-62 90V0c0-38 26-62 62-62V90z", P) + path("M62 90V0c0-38-26-62-62-62V90z", B);
  const eyes = (left, right) => dot(-28, -2, 14, W, "") + dot(28, -2, 14, W, "") + dot(-26 + left, 0, 6) + dot(26 + right, 0, 6);
  const PEOPLE = [
    head + path("M-46-28l28 12M46-28l-28 12") + eyes(2, -2) + path("M-22 48c6-26 38-26 44 0z", W) + path("M-10 34v10M10 34v10", "none", 'stroke-width="4"')
      + path("M-6-62c-8-16 10-18 4-34M8-62c4-10 12-10 12-22") + path("M96-70L70-20h20l-14 44 44-58H98l16-36z", Y) + path("M-100-50l-20 40h16l-12 34 36-46h-18l14-28z", Y),
    path("M-62-4C-70-60-30-84 4-78c40-6 72 26 58 74", K) + head + path("M-62-22L-40-60l12 22 14-30 14 28 18-28 10 30 20-16 14 32c-30-22-72-22-102 0z", K) + eyes(0, 4) + path("M-14 34c10-8 22-4 30 4")
      + path("M-72-6v34M72-6v34", "none", 'stroke-width="18"') + path("M-72-14c0-90 144-90 144 0", "none", 'stroke-width="8"') + path("M-112 88l44-46M112 88L68 42", "none", 'stroke-width="9"') + path("M-150 90a34 12 0 0 1 68 0zM82 90a34 12 0 0 1 68 0z", O),
    head + eyes(3, 3) + path("M-22 28c10 16 34 16 44 0") + path("M-70-34c0-52 140-52 140 0l22 10H-92z", "#A9E5A0") + path("M-50-44c30 10 70 10 100 0")
      + path("M104 90V-20", "none", 'stroke-width="7"') + path("M104-20h52l-14 16 14 16h-52z", O) + path("M-140 60h40v30h-40z", Y) + path("M-130 60v-12h20v12"),
    head + eyes(0, 0) + path("M-20 30c12 10 28 10 40 0") + path("M-66-30h132l-8-34H-58z", W) + path("M-70-30h140v14H-70z", K) + dot(0, -46, 9, Y, "")
      + dot(116, 38, 40, Y, "") + dot(116, 38, 12, W, "") + path("M116-14v104M64 38h104M79 1l74 74M153 1L79 75"),
    path("M-62 20c-20 60 10 90 62 90s82-30 62-90z", W) + head.replace(/V90z/g, "V60z").replace(/90V0/g, "60V0") + path("M-40 0c4 6 16 6 20 0M20 0c4 6 16 6 20 0") + path("M-54 34c20-16 40-12 54-2 14-10 34-14 54 2 2 40-24 62-54 62S-56 74-54 34z", W) + path("M-14 52c8 8 20 8 28 0") + path("M-46-22c8-8 18-8 26-2M46-22c-8-8-18-8-26-2", "none", 'stroke-width="8" stroke="#fff"')
      + path("M92 50h60c0 26-8 40-30 40s-30-14-30-40z", W) + path("M152 58c18-4 18 20-4 18M110 38c-6-10 6-12 0-24M130 38c-6-10 6-12 0-24"),
  ];
  const BACK = ["#FF9EC4", "#FFD21F", "#8FD3FF", "#A9E5A0", "#FFC9A3"];
  const scene = tier => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 290"><defs><pattern id="ea-dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2" fill="${K}" opacity=".18"/></pattern></defs><path d="M0 0h480v290H0z" fill="${tier === 1 ? "#FFE98A" : BACK[tier]}"/><path d="M0 0h480v290H0z" fill="url(#ea-dots)"/><path d="M0 246h480v44H0z" fill="${W}"/>${group(path("M0 246h480"))}<g transform="translate(240 ${tier === 4 ? 106 : 129}) scale(1.3)">${group(PEOPLE[tier])}</g></svg>`;
  return { face, scene, COLORS };
})();
