<!--
Proposing an article? Thank you. The full guide is CONTRIBUTING.md:
https://github.com/velxio/velxio_blog/blob/main/CONTRIBUTING.md

For a change to the site itself (layout, scripts, fixes), delete the
checklist and describe the change instead.
-->

## The article

**Title:**
**Slug:** `src/data/blog/en/<slug>.md`
**Velxio project:** https://velxio.dev/...
**Published elsewhere first?** No / Yes: <URL> (then `canonicalURL` is set)

A sentence or two on what the article is about and who it is for.

## Checklist

- [ ] I wrote this article (and every co-author agrees to publish it here).
- [ ] I have the right to publish every picture and video in it.
- [ ] I read the rights and license section of CONTRIBUTING.md and agree to it.
- [ ] My author entry is in `src/data/authors.ts` (key = my GitHub username in lower case).
- [ ] Only the English file is new under `src/data/blog/en/` (plus my own translations, if any). I did not run `npm run new`.
- [ ] The front matter has `author`, `pubDatetime`, `title`, `translationKey`, `description` and `tags`.
- [ ] Pictures are WebP (or SVG), under `public/blog-shots/community/<slug>/`, each with alt text.
- [ ] The Velxio project linked or embedded in the article is public and runs.
- [ ] `npm run build:full` finishes without errors.
