import { renderToString } from "react-dom/server";
import App from "./App.jsx";

// Build-time only: scripts/prerender.js bakes the page's text into
// dist/index.html, so crawlers see content without running JavaScript.

export function render() {
  return renderToString(<App />);
}

// Pages besides the home page. None yet in the rebuild.
export function pages() {
  return [];
}
