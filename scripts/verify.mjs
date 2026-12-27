import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const pages = ["index.html", "story.html"];
const pageIds = new Map();
for (const file of pages) {
  const html = read(file);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert(new Set(ids).size === ids.length, `${file} has duplicate IDs`);
  pageIds.set(file, new Set(ids));

  for (const match of html.matchAll(/\b(?:aria-labelledby|aria-describedby|aria-controls)="([^"]+)"/g)) {
    for (const id of match[1].split(/\s+/)) {
      assert(pageIds.get(file).has(id), `${file} references missing ID ${id}`);
    }
  }

  for (const match of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
    const ref = match[1];
    if (/^(?:https?:|data:|mailto:|tel:|javascript:)/i.test(ref)) continue;

    const [relativePath, fragment] = ref.split("#", 2);
    const target = relativePath ? path.resolve(root, relativePath) : path.join(root, file);
    assert(target === root || target.startsWith(`${root}${path.sep}`), `${file} escapes project root via ${ref}`);
    assert(fs.existsSync(target), `${file} references missing file ${ref}`);

    if (fragment) {
      const targetFile = relativePath || file;
      const targetIds = pageIds.get(targetFile) ?? new Set(
        [...fs.readFileSync(target, "utf8").matchAll(/\bid="([^"]+)"/g)].map((item) => item[1])
      );
      assert(targetIds.has(decodeURIComponent(fragment)), `${file} references missing anchor ${ref}`);
    }
  }
}

const index = read("index.html");
for (const id of ["hero-title", "hero-photo", "collection", "gallery", "studio", "lightbox"]) {
  assert(pageIds.get("index.html").has(id), `index.html is missing required ${id}`);
}
assert(index.includes("./signature-graphics.css"), "The portfolio is missing its signature graphic system");
assert(index.includes("./holographic.css"), "The home page is missing the depth and frame layer");
assert(index.includes("./effects.css") && index.includes("./effects.js"), "The home page is missing its atmospheric effects");
assert(index.includes("./cinematic.css") && index.includes("./finishing.css"), "The home page is missing a visual-effects layer");
assert(index.includes("./photo-filters.css") && index.includes("./photo-filters.js"), "The home page is missing its image-effect controls");
assert(index.includes("AI-generated concept art") && index.includes("fictional, not Mahia"), "The AI concept backdrop or fictional figure is not clearly identified");
const cinematicCss = read("cinematic.css");
assert(cinematicCss.includes("./hall-background.jpeg"), "The hero does not use its supplied concept backdrop");
assert(cinematicCss.includes("prefers-reduced-motion"), "The hero scene is missing reduced-motion support");
for (const file of ["effects.css", "effects.js", "cinematic.css", "stained-rose.svg", "photo-filters.css", "photo-filters.js", "finishing.css", "glass.css", "hall-background.jpeg"]) {
  assert(fs.existsSync(path.join(root, file)), `Missing atmospheric effect file ${file}`);
}

const gallerySource = read("gallery-data.js");
const galleryMatch = gallerySource.match(/^\s*window\.GALLERY\s*=\s*(\[[\s\S]*\]);?\s*$/);
assert(galleryMatch, "gallery-data.js does not expose the expected gallery data");
const gallery = JSON.parse(galleryMatch[1]);
assert(gallery.length === 50, `Expected 50 archive works, found ${gallery.length}`);
const workIds = new Set();
const categories = new Set(["Portraits", "Exhibitions", "Art & process"]);
for (const work of gallery) {
  assert(!workIds.has(work.id), `Gallery has duplicate work ID ${work.id}`);
  workIds.add(work.id);
  assert(categories.has(work.category), `Unknown category for work ${work.id}`);
  assert(work.title && work.alt, `Work ${work.id} needs a title and alt text`);
  for (const width of [480, 900, 1500]) {
    const image = path.join(root, "media", `${work.id}-${width}.webp`);
    assert(fs.existsSync(image), `Missing responsive gallery image ${path.relative(root, image)}`);
  }
}

const story = read("story.html");
const storyScript = read("scripts/experience.js");
assert(story.includes("./signature-graphics.css"), "The story chamber is missing its signature graphic system");
assert(story.includes("./holographic.css") && story.includes("./holographic.js"), "The story chamber is missing the holographic layer");
assert(story.includes("./glass.css"), "The story chamber is missing the glass visual layer");
const holographicCss = read("holographic.css");
const effectsCss = read("effects.css");
const holographicScript = read("holographic.js");
const glassCss = read("glass.css");
assert(holographicCss.includes("prefers-reduced-motion"), "Holographic styles are missing reduced-motion rules");
assert(effectsCss.includes("perspective("), "Holographic depth styles are missing");
assert(effectsCss.includes("rotateX(var(--tilt-x") && effectsCss.includes("rotateY(var(--tilt-y"), "Interactive 3D card tilt is missing");
assert(glassCss.includes("backdrop-filter") && glassCss.includes("prefers-reduced-motion"), "The glass visual layer is missing blur or reduced-motion support");
assert(holographicScript.includes("pointermove") && holographicScript.includes("requestAnimationFrame"), "Pointer-driven holographic interaction is missing");
assert(holographicScript.includes("(hover: hover) and (pointer: fine)"), "Holographic tilt is not restricted to fine pointers");
const storyArray = storyScript.match(/const stories = \[([\s\S]*?)\n  \];/);
assert(storyArray, "Story fragments are missing");
const fragmentCount = [...storyArray[1].matchAll(/\boverline:/g)].length;
const fragmentButtons = [...story.matchAll(/data-story-index="(\d+)"/g)].map((match) => Number(match[1]));
assert(fragmentButtons.length === fragmentCount, "Story fragment controls do not match available stories");
assert(fragmentButtons.every((value, index) => value === index), "Story fragment controls must be numbered consecutively");

for (const file of ["style.css", "gallery-refinement.css", "holographic.css", "cinematic.css", "finishing.css", "signature-graphics.css"]) {
  assert(read(file).includes("prefers-reduced-motion"), `${file} is missing reduced-motion rules`);
}
assert(read("signature-graphics.css").includes("backdrop-filter"), "The signature graphic system is missing glass treatment");

for (const file of [
  "public/studio/hellcat-logo.jpeg",
  "public/studio/mahia-portrait.jpeg",
  "public/studio/moonlit-ruins.jpeg",
  "public/studio/painter-concept.jpeg",
  "public/studio/piku-caption.jpeg",
  "public/studio/piku-closeup.jpeg",
  "public/studio/piku-glimpse.jpeg",
  "public/studio/gothic-palace-ai-concept.jpeg",
]) {
  assert(fs.existsSync(path.join(root, file)), `Missing supplied studio asset ${file}`);
}

console.log(`Portfolio checks passed: ${pages.length} pages, ${gallery.length} works with responsive images, ${fragmentCount} story fragments, and all supplied studio assets.`);
