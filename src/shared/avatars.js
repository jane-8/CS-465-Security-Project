(() => {
  const SVG_NS = "http://www.w3.org/2000/svg";

  function createShape(documentRef, tag, attributes) {
    const shape = documentRef.createElementNS(SVG_NS, tag);
    Object.entries(attributes).forEach(([name, value]) => {
      shape.setAttribute(name, value);
    });
    return shape;
  }

  function createBunny(documentRef, className) {
    const svg = documentRef.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 76 88");
    svg.classList.add(className);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.append(
      createShape(documentRef, "ellipse", { cx: "25", cy: "22", rx: "9", ry: "21", fill: "#fffdfd", stroke: "#87556a", "stroke-width": "2", transform: "rotate(-9 25 22)" }),
      createShape(documentRef, "ellipse", { cx: "51", cy: "21", rx: "9", ry: "21", fill: "#fffdfd", stroke: "#87556a", "stroke-width": "2", transform: "rotate(9 51 21)" }),
      createShape(documentRef, "ellipse", { cx: "25", cy: "22", rx: "4", ry: "13", fill: "#ec9eb7", transform: "rotate(-9 25 22)" }),
      createShape(documentRef, "ellipse", { cx: "51", cy: "21", rx: "4", ry: "13", fill: "#ec9eb7", transform: "rotate(9 51 21)" }),
      createShape(documentRef, "ellipse", { cx: "38", cy: "67", rx: "22", ry: "17", fill: "#fffdfd", stroke: "#87556a", "stroke-width": "2" }),
      createShape(documentRef, "circle", { cx: "38", cy: "43", r: "23", fill: "#fffdfd", stroke: "#87556a", "stroke-width": "2" }),
      createShape(documentRef, "ellipse", { cx: "25", cy: "80", rx: "10", ry: "5", fill: "#fffdfd", stroke: "#87556a", "stroke-width": "2" }),
      createShape(documentRef, "ellipse", { cx: "51", cy: "80", rx: "10", ry: "5", fill: "#fffdfd", stroke: "#87556a", "stroke-width": "2" }),
      createShape(documentRef, "circle", { cx: "30", cy: "42", r: "2.5", fill: "#49363e" }),
      createShape(documentRef, "circle", { cx: "46", cy: "42", r: "2.5", fill: "#49363e" }),
      createShape(documentRef, "ellipse", { cx: "38", cy: "49", rx: "3", ry: "2", fill: "#bd5f7d" }),
      createShape(documentRef, "circle", { cx: "22", cy: "51", r: "4", fill: "#f4c2d0" }),
      createShape(documentRef, "circle", { cx: "54", cy: "51", r: "4", fill: "#f4c2d0" }),
      createShape(documentRef, "path", { d: "M38 51 Q35 56 32 53 M38 51 Q41 56 44 53", fill: "none", stroke: "#87556a", "stroke-width": "1.5", "stroke-linecap": "round" }),
    );
    return svg;
  }

  function createDinosaur(documentRef, className) {
    const svg = documentRef.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 88 88");
    svg.classList.add(className);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.append(
      createShape(documentRef, "path", { d: "M26 60 Q15 60 9 70 Q18 77 32 68", fill: "#8fd3c7", stroke: "#397a73", "stroke-width": "2", "stroke-linejoin": "round" }),
      createShape(documentRef, "ellipse", { cx: "47", cy: "66", rx: "24", ry: "16", fill: "#a9e2d8", stroke: "#397a73", "stroke-width": "2" }),
      createShape(documentRef, "ellipse", { cx: "47", cy: "68", rx: "13", ry: "10", fill: "#e8f8f4" }),
      createShape(documentRef, "ellipse", { cx: "33", cy: "81", rx: "10", ry: "5", fill: "#a9e2d8", stroke: "#397a73", "stroke-width": "2" }),
      createShape(documentRef, "ellipse", { cx: "60", cy: "81", rx: "10", ry: "5", fill: "#a9e2d8", stroke: "#397a73", "stroke-width": "2" }),
      createShape(documentRef, "path", { d: "M22 37 L27 27 L33 34 L40 22 L46 32 L54 21 L58 35 Q70 41 68 53 Q66 67 49 69 Q31 68 25 57 Q20 48 22 37Z", fill: "#bcebe2", stroke: "#397a73", "stroke-width": "2", "stroke-linejoin": "round" }),
      createShape(documentRef, "path", { d: "M31 57 Q45 52 60 58 L58 65 Q45 70 33 64Z", fill: "#e8f8f4" }),
      createShape(documentRef, "circle", { cx: "40", cy: "43", r: "2.7", fill: "#294b49" }),
      createShape(documentRef, "circle", { cx: "57", cy: "43", r: "2.7", fill: "#294b49" }),
      createShape(documentRef, "circle", { cx: "34", cy: "51", r: "3.5", fill: "#e7a9b8" }),
      createShape(documentRef, "circle", { cx: "63", cy: "51", r: "3.5", fill: "#e7a9b8" }),
      createShape(documentRef, "path", { d: "M45 52 Q49 56 53 52", fill: "none", stroke: "#397a73", "stroke-width": "1.7", "stroke-linecap": "round" }),
      createShape(documentRef, "path", { d: "M31 39 Q34 36 37 38 M53 37 Q57 35 60 38", fill: "none", stroke: "#397a73", "stroke-width": "2", "stroke-linecap": "round" }),
    );
    return svg;
  }

  function createCat(documentRef, className) {
    const svg = documentRef.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 88 88");
    svg.classList.add(className);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.append(
      createShape(documentRef, "path", { d: "M25 64 Q10 59 14 45 Q25 48 30 58", fill: "#c8b3e3", stroke: "#6d5a88", "stroke-width": "2", "stroke-linejoin": "round" }),
      createShape(documentRef, "ellipse", { cx: "46", cy: "66", rx: "24", ry: "16", fill: "#ded1f0", stroke: "#6d5a88", "stroke-width": "2" }),
      createShape(documentRef, "ellipse", { cx: "46", cy: "68", rx: "12", ry: "9", fill: "#f6f1fb" }),
      createShape(documentRef, "ellipse", { cx: "32", cy: "81", rx: "10", ry: "5", fill: "#ded1f0", stroke: "#6d5a88", "stroke-width": "2" }),
      createShape(documentRef, "ellipse", { cx: "59", cy: "81", rx: "10", ry: "5", fill: "#ded1f0", stroke: "#6d5a88", "stroke-width": "2" }),
      createShape(documentRef, "path", { d: "M19 39 L22 15 L40 29 Q45 27 49 29 L67 15 L70 40 Q69 62 45 65 Q21 62 19 39Z", fill: "#e6daf4", stroke: "#6d5a88", "stroke-width": "2", "stroke-linejoin": "round" }),
      createShape(documentRef, "path", { d: "M26 34 L27 22 L37 31 M62 34 L63 22 L52 31", fill: "#c59dd8", stroke: "#9a7ab6", "stroke-width": "1.5", "stroke-linejoin": "round" }),
      createShape(documentRef, "circle", { cx: "35", cy: "42", r: "2.5", fill: "#40364c" }),
      createShape(documentRef, "circle", { cx: "54", cy: "42", r: "2.5", fill: "#40364c" }),
      createShape(documentRef, "path", { d: "M41 50 Q45 53 49 50", fill: "none", stroke: "#6d5a88", "stroke-width": "1.7", "stroke-linecap": "round" }),
      createShape(documentRef, "path", { d: "M45 47 L42 49 L48 49Z", fill: "#bd789f" }),
      createShape(documentRef, "circle", { cx: "29", cy: "51", r: "3.5", fill: "#edc2d1" }),
      createShape(documentRef, "circle", { cx: "60", cy: "51", r: "3.5", fill: "#edc2d1" }),
      createShape(documentRef, "path", { d: "M29 49 L19 47 M29 53 L19 55 M61 49 L71 47 M61 53 L71 55", fill: "none", stroke: "#8b769f", "stroke-width": "1.2", "stroke-linecap": "round" }),
    );
    return svg;
  }

  function createDog(documentRef, className) {
    const svg = documentRef.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 88 88");
    svg.classList.add(className);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.append(
      createShape(documentRef, "path", { d: "M25 65 Q12 65 13 53 Q14 47 21 51 Q27 55 31 61", fill: "#8eb8dc", stroke: "#4d6e8b", "stroke-width": "2", "stroke-linejoin": "round" }),
      createShape(documentRef, "ellipse", { cx: "46", cy: "66", rx: "24", ry: "16", fill: "#b9d8f0", stroke: "#4d6e8b", "stroke-width": "2" }),
      createShape(documentRef, "ellipse", { cx: "46", cy: "68", rx: "12", ry: "9", fill: "#f2f8fd" }),
      createShape(documentRef, "ellipse", { cx: "32", cy: "81", rx: "10", ry: "5", fill: "#b9d8f0", stroke: "#4d6e8b", "stroke-width": "2" }),
      createShape(documentRef, "ellipse", { cx: "59", cy: "81", rx: "10", ry: "5", fill: "#b9d8f0", stroke: "#4d6e8b", "stroke-width": "2" }),
      createShape(documentRef, "ellipse", { cx: "25", cy: "37", rx: "10", ry: "18", fill: "#8eb8dc", stroke: "#4d6e8b", "stroke-width": "2", transform: "rotate(-18 25 37)" }),
      createShape(documentRef, "ellipse", { cx: "65", cy: "37", rx: "10", ry: "18", fill: "#8eb8dc", stroke: "#4d6e8b", "stroke-width": "2", transform: "rotate(18 65 37)" }),
      createShape(documentRef, "circle", { cx: "45", cy: "43", r: "25", fill: "#c8e1f4", stroke: "#4d6e8b", "stroke-width": "2" }),
      createShape(documentRef, "ellipse", { cx: "45", cy: "53", rx: "14", ry: "10", fill: "#f2f8fd" }),
      createShape(documentRef, "circle", { cx: "36", cy: "42", r: "2.5", fill: "#34495d" }),
      createShape(documentRef, "circle", { cx: "54", cy: "42", r: "2.5", fill: "#34495d" }),
      createShape(documentRef, "ellipse", { cx: "45", cy: "50", rx: "4", ry: "3", fill: "#4d6e8b" }),
      createShape(documentRef, "path", { d: "M45 53 Q41 58 37 55 M45 53 Q49 58 53 55", fill: "none", stroke: "#4d6e8b", "stroke-width": "1.7", "stroke-linecap": "round" }),
      createShape(documentRef, "circle", { cx: "29", cy: "52", r: "3.5", fill: "#edc2d1" }),
      createShape(documentRef, "circle", { cx: "61", cy: "52", r: "3.5", fill: "#edc2d1" }),
    );
    return svg;
  }

  function createGiraffe(documentRef, className) {
    const svg = documentRef.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 88 88");
    svg.classList.add(className);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.append(
      createShape(documentRef, "path", { d: "M55 65 Q68 61 72 68 Q67 75 58 72", fill: "none", stroke: "#987432", "stroke-width": "3", "stroke-linecap": "round" }),
      createShape(documentRef, "ellipse", { cx: "42", cy: "68", rx: "23", ry: "15", fill: "#f5d982", stroke: "#987432", "stroke-width": "2" }),
      createShape(documentRef, "rect", { x: "33", y: "39", width: "19", height: "29", rx: "9", fill: "#f8df91", stroke: "#987432", "stroke-width": "2" }),
      createShape(documentRef, "ellipse", { cx: "28", cy: "81", rx: "9", ry: "5", fill: "#f5d982", stroke: "#987432", "stroke-width": "2" }),
      createShape(documentRef, "ellipse", { cx: "50", cy: "81", rx: "9", ry: "5", fill: "#f5d982", stroke: "#987432", "stroke-width": "2" }),
      createShape(documentRef, "circle", { cx: "42", cy: "33", r: "20", fill: "#f8df91", stroke: "#987432", "stroke-width": "2" }),
      createShape(documentRef, "ellipse", { cx: "27", cy: "32", rx: "5", ry: "3", fill: "#f5d982", stroke: "#987432", "stroke-width": "1.5", transform: "rotate(-25 27 32)" }),
      createShape(documentRef, "ellipse", { cx: "57", cy: "32", rx: "5", ry: "3", fill: "#f5d982", stroke: "#987432", "stroke-width": "1.5", transform: "rotate(25 57 32)" }),
      createShape(documentRef, "path", { d: "M34 16 L33 9 M50 16 L51 9", fill: "none", stroke: "#987432", "stroke-width": "3", "stroke-linecap": "round" }),
      createShape(documentRef, "circle", { cx: "33", cy: "8", r: "3.5", fill: "#c78b47" }),
      createShape(documentRef, "circle", { cx: "51", cy: "8", r: "3.5", fill: "#c78b47" }),
      createShape(documentRef, "circle", { cx: "36", cy: "31", r: "2.3", fill: "#55452d" }),
      createShape(documentRef, "circle", { cx: "49", cy: "31", r: "2.3", fill: "#55452d" }),
      createShape(documentRef, "ellipse", { cx: "42", cy: "40", rx: "8", ry: "5", fill: "#fff3cf" }),
      createShape(documentRef, "path", { d: "M39 41 Q42 44 45 41", fill: "none", stroke: "#987432", "stroke-width": "1.5", "stroke-linecap": "round" }),
      createShape(documentRef, "circle", { cx: "31", cy: "39", r: "3", fill: "#e8acaa" }),
      createShape(documentRef, "circle", { cx: "54", cy: "39", r: "3", fill: "#e8acaa" }),
      createShape(documentRef, "circle", { cx: "39", cy: "57", r: "4", fill: "#d09a4d" }),
      createShape(documentRef, "circle", { cx: "49", cy: "63", r: "3.5", fill: "#d09a4d" }),
      createShape(documentRef, "circle", { cx: "33", cy: "70", r: "3", fill: "#d09a4d" }),
    );
    return svg;
  }

  function createFish(documentRef, className) {
    const svg = documentRef.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 88 88");
    svg.classList.add(className);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.append(
      createShape(documentRef, "path", { d: "M25 44 L9 30 Q12 44 9 58Z", fill: "#65bac5", stroke: "#397f8a", "stroke-width": "2", "stroke-linejoin": "round" }),
      createShape(documentRef, "path", { d: "M35 28 Q41 14 53 25 L48 33Z", fill: "#8bd1d8", stroke: "#397f8a", "stroke-width": "2", "stroke-linejoin": "round" }),
      createShape(documentRef, "path", { d: "M34 59 Q41 73 53 62 L48 55Z", fill: "#8bd1d8", stroke: "#397f8a", "stroke-width": "2", "stroke-linejoin": "round" }),
      createShape(documentRef, "ellipse", { cx: "46", cy: "44", rx: "28", ry: "20", fill: "#a9e3e8", stroke: "#397f8a", "stroke-width": "2" }),
      createShape(documentRef, "ellipse", { cx: "43", cy: "52", rx: "16", ry: "8", fill: "#e3f7f8" }),
      createShape(documentRef, "path", { d: "M53 34 Q45 44 53 54", fill: "none", stroke: "#5aa6b0", "stroke-width": "1.7", "stroke-linecap": "round" }),
      createShape(documentRef, "circle", { cx: "59", cy: "38", r: "5", fill: "#fff" }),
      createShape(documentRef, "circle", { cx: "61", cy: "39", r: "2.5", fill: "#294b55" }),
      createShape(documentRef, "path", { d: "M69 46 Q74 49 69 52", fill: "none", stroke: "#397f8a", "stroke-width": "1.6", "stroke-linecap": "round" }),
      createShape(documentRef, "circle", { cx: "56", cy: "49", r: "2.8", fill: "#efb4be" }),
      createShape(documentRef, "circle", { cx: "31", cy: "40", r: "2", fill: "#73c4ce" }),
      createShape(documentRef, "circle", { cx: "37", cy: "48", r: "2", fill: "#73c4ce" }),
      createShape(documentRef, "circle", { cx: "29", cy: "51", r: "1.8", fill: "#73c4ce" }),
    );
    return svg;
  }

  // Register each companion by stable ID so setup and warnings share one avatar catalog.
  const AVATARS = [
    { id: "bunny", name: "Bunny", palette: "pink", create: createBunny },
    { id: "dinosaur", name: "Dinosaur", palette: "teal", create: createDinosaur },
    { id: "cat", name: "Cat", palette: "lavender", create: createCat },
    { id: "dog", name: "Dog", palette: "blue", create: createDog },
    { id: "giraffe", name: "Giraffe", palette: "sunshine", create: createGiraffe },
    { id: "fish", name: "Fish", palette: "ocean", create: createFish },
  ];
  const DEFAULT_ID = "bunny";
  const AVATAR_IDS = new Set(AVATARS.map(({ id }) => id));

  function normalizeId(value) {
    return AVATAR_IDS.has(value) ? value : DEFAULT_ID;
  }

  function list() {
    return AVATARS.map(({ id, name, palette }) => ({ id, name, palette }));
  }

  function createAvatar(id, className, documentRef = document) {
    const avatar = AVATARS.find((item) => item.id === normalizeId(id));
    return avatar.create(documentRef, className);
  }

  globalThis.EmailLinkWarningAvatars = {
    DEFAULT_ID,
    createAvatar,
    list,
    normalizeId,
  };
})();
