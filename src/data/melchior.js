// MELCHIOR·1, the student. Each project is a node on the rotating globe.
// Nodes are named for the transuranium elements in order, like the element
// labels on the MAGI's star-chart screen.
//
// These ten are placeholders. To add a real project, replace `...draft(n)` with:
//   title, year, status, blurb, tags: [...], links: [{ label, url }]
// lat / lon place the node on the globe, in degrees (lat -90..90, lon -180..180).

const draft = (n) => ({
  title: `PROJECT ${String(n).padStart(2, "0")}`,
  year: "2026",
  status: "PLACEHOLDER",
  blurb: "Placeholder entry. A short description of the project, what it does and what was learned, goes here.",
  tags: ["TBD"],
  links: [],
});

export const studentProjects = [
  { id: "es", element: "Einsteinium", symbol: "Es", number: 99, lat: 32, lon: -18, ...draft(1) },
  { id: "fm", element: "Fermium", symbol: "Fm", number: 100, lat: -12, lon: 28, ...draft(2) },
  { id: "md", element: "Mendelevium", symbol: "Md", number: 101, lat: 58, lon: 70, ...draft(3) },
  { id: "no", element: "Nobelium", symbol: "No", number: 102, lat: -40, lon: -62, ...draft(4) },
  { id: "lr", element: "Lawrencium", symbol: "Lr", number: 103, lat: 12, lon: 118, ...draft(5) },
  { id: "rf", element: "Rutherfordium", symbol: "Rf", number: 104, lat: 44, lon: -140, ...draft(6) },
  { id: "db", element: "Dubnium", symbol: "Db", number: 105, lat: -28, lon: 165, ...draft(7) },
  { id: "sg", element: "Seaborgium", symbol: "Sg", number: 106, lat: -62, lon: 58, ...draft(8) },
  { id: "bh", element: "Bohrium", symbol: "Bh", number: 107, lat: 18, lon: -92, ...draft(9) },
  { id: "hs", element: "Hassium", symbol: "Hs", number: 108, lat: 72, lon: -40, ...draft(10) },
];
