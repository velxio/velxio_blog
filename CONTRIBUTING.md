# Writing for the Velxio blog

Anyone can propose an article for the [Velxio blog](https://velxio.dev/blog/)
by opening a pull request against this repository.

**The full guide is on the blog: [Write for the Velxio blog](https://velxio.dev/blog/contribute/).**
It covers what we publish, the author list, the front matter, pictures, live
simulations, translations and the rights you grant. Read it before you start.

In short:

1. Fork this repository and create a branch.
2. First article only: add yourself to
   [`src/data/authors.ts`](./src/data/authors.ts), with your GitHub username
   in lower case as the key.
3. Write the article in English, in `src/data/blog/en/<slug>.md`, with its
   pictures (WebP) in `public/blog-shots/community/<slug>/`. Do not run
   `npm run new`.
4. Preview it with `npm install` and `npm run dev`
   (`http://localhost:4321/blog/`), then check it with `npm run build:full`.
5. Open a pull request and fill in the checklist.

Not comfortable with Git?
[Open an issue](https://github.com/velxio/velxio_blog/issues/new) with a link
to your draft and we will help you get it published.

The guide's source is [`src/pages/contribute.md`](./src/pages/contribute.md):
to improve the guide, change it there.
