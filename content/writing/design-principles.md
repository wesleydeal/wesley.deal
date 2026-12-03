+++
title = "Design Principles for my Website"
subtitle = "OR: codifying and post-hoc rationalizing the choices I've made thus far"
date = 2025-07-14
+++

I'm a tech guy, and as a general rule, tech guys don't make great UIs. Nonetheless, I enjoy tinkering with websites and graphic design as a bit of a hobby. This site has become something of a playground for me to exercise my CSS skills, and I've decided it's time to put in writing some of the ideas that have been in my head while I mess with it.

## A. Technical
1. Do much with little: a standard text-only blog page should require `<512KB` of resources on first load.
2. If it's needed to render the page, load it all at once, as quickly as possible. No import chains.
3. But if it's not, load it later. Prefer hiding the asynchronous nature, silently degrading until the resource is loaded.
4. The page should gracefully degrade for older/simpler browsers.
5. Avoid loading images where possible.

## B. Aesthetic
1. Eschew corporate "flat design" and reflexive minimalism.
2. Borrow elements from different eras of computing history, including 1980s terminals and graphical desktop environments from 1993–2009.
3. Gradients are underrated.
4. Not everything needs rounded corners.
5. Depth adds interest and helps the user feel grounded, if it is coherent.
6. Use relative colors, such that the page looks good with ANY selected primary color.
7. This isn't Neocities: keep styles coherent such that most of the site is obviously in the same design language.
8. This isn't Serious Business: a little bit of whimsy doesn't hurt.

## C. Usability & Accessibility
1. Interactable elements should be obvious, and their function telegraphed by their appearance.
2. Headings and body text should be readable with a sane size and line width.
3. Images need alt tags.
4. Semantic HTML elements are preferred to `<div>` and `<span>`.
5. Consider screen sizes from 350×350 to 4K at standard DPI.
6. Contrast matters.
7. Neither light mode nor dark mode receives preferential treatment.
