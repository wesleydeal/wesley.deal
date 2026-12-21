// Keep Hugo's links and list in place. CSS decides when the margin fits.
function mountSidenotes(stage) {
  const prose = stage.querySelector(".page > .prose");
  const notes = prose?.querySelector(".footnotes");
  if (!notes || !window.ResizeObserver) return;

  const refs = Array.from(prose.querySelectorAll(".footnote-ref"));
  const pairs = Array.from(notes.querySelectorAll(":scope > ol > li"), note => ({
    note,
    links: refs.filter(ref => ref.hash === "#" + note.id)
  }));
  if (!pairs.length || pairs.some(pair => !pair.links.length)) return;

  const symbols = ["star", "dagger", "double", "section", "parallel", "pilcrow"];
  const symbolic = pairs.length <= symbols.length;
  prose.classList.toggle("symbolic-notes", symbolic);
  for (const [index, { note, links }] of pairs.entries()) {
    const number = links[0].textContent;
    note.dataset.number = number;
    if (symbolic) {
      const mark = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      mark.setAttribute("class", "note-mark");
      mark.setAttribute("aria-hidden", "true");
      mark.innerHTML = `<use href="#ico-note-${symbols[index]}"/>`;
      note.prepend(mark);
      note.setAttribute("aria-label", "Footnote " + number);
      for (const link of links) {
        link.setAttribute("aria-label", "Footnote " + number);
        link.replaceChildren(mark.cloneNode(true));
      }
    }
    for (const element of [note, ...links]) {
      const highlight = () => {
        const active = [note, ...links].some(el => el.matches(":hover, :focus-within"));
        for (const el of [note, ...links]) el.classList.toggle("note-active", active);
      };
      for (const event of ["mouseenter", "mouseleave", "focusin", "focusout"]) {
        element.addEventListener(event, highlight);
      }
    }
  }

  function layout() {
    if (getComputedStyle(notes).position !== "absolute") return;
    const origin = notes.getBoundingClientRect().top;
    let bottom = -16;
    const offsets = pairs.map(({ note, links }) => {
      const top = Math.max(bottom + 16, links[0].getBoundingClientRect().top - origin);
      bottom = top + note.getBoundingClientRect().height;
      return top;
    });
    pairs.forEach(({ note }, i) => note.style.top = offsets[i] + "px");
    prose.style.setProperty("--notes-height", Math.ceil(bottom) + "px");
  }

  prose.classList.add("has-sidenotes");
  const observer = new ResizeObserver(layout);
  observer.observe(stage);
  observer.observe(prose);
  for (const { note } of pairs) observer.observe(note);
  document.fonts.ready.then(layout);
  layout();
  return () => observer.disconnect();
}
