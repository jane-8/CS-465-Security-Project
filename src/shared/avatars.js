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

  // Register each companion by stable ID so setup and warnings share one avatar catalog.
  const AVATARS = [
    { id: "bunny", name: "Bunny", palette: "pink", create: createBunny },
    { id: "dinosaur", name: "Dinosaur", palette: "teal", create: createDinosaur },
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
