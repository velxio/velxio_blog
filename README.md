# Velxio Blog

This repository is the source of the [Velxio blog](https://velxio.dev/blog/):
articles about electronics, microcontrollers and circuit simulation, published
in nine languages.

[Velxio](https://velxio.dev) is a free, open-source simulator for Arduino,
ESP32, Raspberry Pi Pico and more, that runs in the browser. The blog is
written by the Velxio team and by the people who use it.

## Write for the Velxio blog

Built something in Velxio? Teaching with it? Found a trick worth sharing?
You can publish it here.

- Your article appears at `velxio.dev/blog` under your name, with links to
  your GitHub, your website and LinkedIn.
- It is translated into Spanish, Portuguese, Italian, French, Chinese,
  German, Japanese and Russian, so it reaches readers far beyond English.
- Readers can run your circuit inside the article: a Velxio project can be
  embedded as a live simulation.

### What we publish

Articles that teach something about electronics or embedded programming,
where Velxio is part of the story:

- A project you built or simulated in Velxio
- A tutorial: a sensor, a protocol, a board, a display, a technique
- Teaching with Velxio: a course project, a lab, what worked with students
- A design you prototyped in Velxio and then built on real hardware
- Deep dives: ports, emulation, tools around Velxio

No advertising, no articles written to place links, and no AI-generated text
you have not checked yourself. Already published it on your own blog? That
is fine: we link to your original.

### How to publish

1. **Fork** this repository and create a branch.
2. **Add yourself** to the author list in
   [`src/data/authors.ts`](./src/data/authors.ts) (first article only).
3. **Write the article in English** as a Markdown file,
   `src/data/blog/en/<slug>.md`, with its pictures in
   `public/blog-shots/community/<slug>/`.
4. **Preview it** on your computer:
   ```bash
   npm install
   npm run dev     # then open http://localhost:4321/blog/
   ```
5. **Open a pull request** and fill in the checklist. We review it with you,
   and after the merge the article is live within a day.

Every detail (front matter, pictures, live simulations, translations, rights)
is in the guide on the blog:
**[Write for the Velxio blog](https://velxio.dev/blog/contribute/)**.

### Not comfortable with Git?

[Open an issue](https://github.com/velxio/velxio_blog/issues/new) with a link
to your draft (a Google Doc, a blog post, a Markdown file) and we will help you
get it published.

## Questions

- [Open an issue](https://github.com/velxio/velxio_blog/issues) in this
  repository
- Ask on the [Velxio Discord](https://discord.gg/3mARjJrh4E)
- Write to [hola@velxio.dev](mailto:hola@velxio.dev)

## For maintainers

How the site is built (Astro, the nine-language routing, search and the
automatic translation pipeline) is documented in [CLAUDE.md](./CLAUDE.md).

## License

The site's code is under the [MIT license](./LICENSE). Articles and pictures
belong to their authors; the terms they are published under are in the
[guide](https://velxio.dev/blog/contribute/#rights-and-license).
