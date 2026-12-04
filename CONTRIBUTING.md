# Writing for the Velxio blog

The [Velxio blog](https://velxio.dev/blog/) publishes articles by the Velxio
team and by the people who use Velxio: makers, students, teachers and
engineers. Anyone can propose an article by opening a pull request against
this repository. A merged article is published at `velxio.dev/blog` under
your name, with your links, and it is translated into the blog's eight other
languages.

This guide covers what we publish, how to write and preview a post, and what
happens after you open the pull request. It is modelled on the
[Espressif Developer Portal contribution guide](https://developer.espressif.com/pages/contribution-guide/).

Not comfortable with Git? [Open an issue](https://github.com/velxio/velxio_blog/issues/new)
with a link to your draft (a Google Doc, a blog post, a Markdown file) and we
will help you turn it into a pull request.

## Contents

- [What we publish](#what-we-publish)
- [Already published somewhere else?](#already-published-somewhere-else)
- [The workflow at a glance](#the-workflow-at-a-glance)
- [1. Fork, clone and install](#1-fork-clone-and-install)
- [2. Add yourself as an author](#2-add-yourself-as-an-author)
- [3. Create the post](#3-create-the-post)
- [4. Write it](#4-write-it)
- [5. Images, video and live simulations](#5-images-video-and-live-simulations)
- [6. Preview and check](#6-preview-and-check)
- [7. Open the pull request](#7-open-the-pull-request)
- [Translations](#translations)
- [Rights and license](#rights-and-license)
- [Questions](#questions)

## What we publish

Articles that teach the reader something about electronics or embedded
programming, where Velxio is part of the story. For example:

- **A project you built or simulated in Velxio**, with a link to the project
  so readers can open it and press Run.
- **Tutorials**: a sensor, a protocol, a board, a display, a technique.
- **Teaching with Velxio**: a course project, a lab setup, what worked with
  your students and what did not.
- **Simulator first, hardware second**: a design you prototyped in Velxio
  and then built on a real board, and what changed between the two.
- **Deep dives**: ports, emulation, tools you built around Velxio.

What we do not accept:

- Articles with no connection to electronics, embedded programming or Velxio.
- Advertising, or articles whose main purpose is to place links (to a store,
  a service or another site).
- Text or images you did not create and have no permission to use.
- AI-generated text you have not checked. You may use AI tools to help with
  language and editing, but you must have built and tested what you
  describe, and you are responsible for every sentence in the article.

## Already published somewhere else?

That is fine. Add `canonicalURL` to the front matter with the address of the
original, so search engines know where it first appeared. Adapting the
article for a Velxio reader (lead with the circuit, link the project, embed
the live simulation) makes it more useful here than a straight copy.

## The workflow at a glance

1. Fork this repository and create a branch.
2. First article only: add yourself to the author registry.
3. Write the article in English, in `src/data/blog/en/<slug>.md`.
4. Put its images in `public/blog-shots/community/<slug>/`.
5. Preview it locally and run the checks.
6. Open a pull request and fill in the checklist.
7. A maintainer reviews it; you push fixes to the same branch.
8. After the merge, the article goes live within a day, and the translations
   follow over the next week or so.

## 1. Fork, clone and install

You need [Git](https://git-scm.com/) and [Node.js](https://nodejs.org/) 20
or newer.

Fork [velxio/velxio_blog](https://github.com/velxio/velxio_blog) on GitHub,
then:

```bash
git clone https://github.com/<your-username>/velxio_blog.git
cd velxio_blog
git switch -c post/<slug>
npm install
```

## 2. Add yourself as an author

Skip this step if you have published here before.

Authors live in [`src/data/authors.ts`](./src/data/authors.ts). Add an entry
whose key is your GitHub username in lower case:

```ts
export const AUTHORS: Record<string, AuthorInfo> = {
  // ...existing entries...
  "your-github-username": {
    name: "Your Name",
    bio: "One sentence about you, in English.",
    github: "https://github.com/your-github-username",
    website: "https://your-site.example", // optional
    linkedin: "https://www.linkedin.com/in/you", // optional
    avatar: "/blog/authors/your-github-username.webp", // optional
  },
};
```

- **bio**: one sentence, in English. It is shown under your name at the end
  of every article you sign, in every language, and it is not translated.
- **avatar** (optional): a square photo, WebP, at least 160 x 160 px and
  under 50 KB, saved as `public/authors/<key>.webp`. Note the `/blog/`
  prefix in the path you write in `authors.ts`. Without an avatar, the card
  shows your initials.

Every co-author of an article needs an entry too.

## 3. Create the post

Create one file, the English version: `src/data/blog/en/<slug>.md`.

The slug is the article's address: `velxio.dev/blog/posts/<slug>/`. Use
lower case words separated by hyphens, short, with the key words of the
title and no date. For example: `line-following-robot-autonomous-parking`.

Do not run `npm run new`. It creates a placeholder in each of the nine
languages, and a placeholder stops the automatic translation of that
language.

Start the file with this front matter:

```yaml
---
author: your-github-username
pubDatetime: 2026-12-10T12:00:00Z
title: "A line-following robot that parks itself, simulated in Velxio"
translationKey: line-following-robot-autonomous-parking
description: "One or two sentences: what the article covers and what the reader gets from it."
tags:
  - arduino
  - robotics
  - sensors
ogImage: "/blog/blog-shots/community/line-following-robot-autonomous-parking/cover.webp"
draft: false
---
```

| Field | Required | What to put |
|---|---|---|
| `author` | yes | Your author key. For several authors, a list: `author: [key-one, key-two]`. |
| `pubDatetime` | yes | Date and time in UTC, ISO 8601. A future date hides the article until then. The maintainer may move it to the merge date. |
| `title` | yes | Specific and short, under about 70 characters. No ending period. |
| `translationKey` | yes | The slug. It links the nine language versions of the article. Never change it after publication. |
| `description` | yes | One or two sentences, no links or formatting. Shown on cards, in search results and when the link is shared. |
| `tags` | yes | Three to six, lower case, hyphens between words. Reuse existing tags when they fit (see below). |
| `ogImage` | no | The cover picture (see [Images](#images)). Without it, a card with the title is generated. |
| `canonicalURL` | no | Only when the article was published somewhere else first. |
| `draft` | no | `true` keeps the article out of the build. Leave it out or set `false` to publish. |

Leave out `featured`: maintainers set it.

Tags already in use include `arduino`, `esp32`, `esp32-s3`,
`raspberry-pi-pico`, `rp2040`, `xiao`, `m5stack`, `sensors`, `display`,
`i2c`, `spi`, `serial`, `led`, `simulation`, `tutorial`, `beginner`,
`graphics` and `game`. Avoid tags that are too general (`electronics`,
`iot`) and tags that only fit your article.

## 4. Write it

Write in English, for a reader who knows some electronics but not your
project. Plain words, short sentences.

- **Open with the result.** What the project does, with a picture or the
  live simulation, before the details.
- **Then how it works**: the circuit, the code that matters, the decisions
  and why you made them.
- **End with what you learned** or what a reader could build next.
- **Headings**: `##` for sections, `###` for subsections. The title is
  already the page heading; do not repeat it with `#`.
- **Code**: fenced blocks with the language (```` ```cpp ````,
  ```` ```python ````). Show the parts that matter; link the full sketch
  in the Velxio project rather than pasting hundreds of lines.
- **Links**: link the Velxio project, the parts' datasheets and the
  libraries you used. Credit other people's work.
- **No emojis**, in the text or in headings.
- **Length**: what the subject needs. Most articles land between 800 and
  2,500 words.

## 5. Images, video and live simulations

### Images

- Folder: `public/blog-shots/community/<slug>/`.
- Format: WebP for photos and screenshots, SVG for diagrams. Convert with
  `cwebp -q 80 in.png -o out.webp` or [Squoosh](https://squoosh.app/).
- Size: at most 1600 px wide, and under about 300 KB each.
- In the article, the path starts with `/blog/`:

  ```md
  ![The robot stopped in the third parking space, with the LCD showing "PARKED"](/blog/blog-shots/community/<slug>/parked.webp)
  ```

- The text in brackets (alt text) is required. Describe what the picture
  shows, for readers who cannot see it. It is translated with the article.
- Cover (`ogImage`): 1200 x 600 px, WebP. Keep important content away from
  the edges; social networks crop it.
- Only pictures you made or have permission to use. Name the source when
  it is not you.

### Live simulation

The best thing a Velxio article can do is let the reader run the circuit.
Make the project public in Velxio, open it and choose **Share**. The
**Embed** snippet there contains the address you need,
`https://velxio.dev/embed/<project-id>`. Put that address in this block
(the blog's own styles size it, so leave out the snippet's `style`):

```html
<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/<project-id>"
          title="Line-following robot, live simulation"
          loading="lazy" allowfullscreen></iframe>
</div>
```

The embed shows a picture of the circuit and starts only when the reader
presses Run, so it costs nothing until then. Gallery examples work the same
way, with `https://velxio.dev/embed/example/<example-id>`. Arduino (AVR),
Raspberry Pi Pico and ESP32 projects run inside the article; others show an
"Open in Velxio" card instead.

### Video

Upload the video to YouTube and embed it from the privacy-enhanced domain:

```html
<div style="position: relative; aspect-ratio: 16 / 9; margin: 1.5rem 0;">
  <iframe src="https://www.youtube-nocookie.com/embed/<video-id>"
          title="The robot parking itself in the simulator"
          style="position: absolute; inset: 0; width: 100%; height: 100%; border: 0;"
          loading="lazy" allowfullscreen></iframe>
</div>
```

Do not commit video files to the repository.

## 6. Preview and check

```bash
npm run dev
```

Open `http://localhost:4321/blog/posts/<slug>/`. Check the pictures, the
links, the embed and the author card at the end.

Before you open the pull request, run the same build the site runs, with
the type check first:

```bash
npm run build:full
```

It must finish without errors.

## 7. Open the pull request

Commit your files (the article, its pictures, and the author entry and
avatar if they are new), push the branch to your fork, and open a pull
request against `main` of `velxio/velxio_blog`.

- Title: `post: <the article title>`.
- One article per pull request.
- Fill in the checklist in the description.

A maintainer will read the article for fit, technical accuracy and clarity,
open the project to check that it runs, and leave comments. Push your
changes to the same branch; the pull request updates by itself. We aim to
reply within a week.

After the merge, the site is rebuilt every night, so the article is live
within a day.

## Translations

The blog is published in nine languages: English, Spanish, Portuguese
(Brazil), Italian, French, Simplified Chinese, German, Japanese and Russian.

- You write in English. After the merge, the other eight versions are
  machine-translated, one language per night.
- If you are a native speaker of one of those languages, you can include
  your own translation in the pull request:
  `src/data/blog/<locale>/<slug-in-that-language>.md`, where `<locale>` is
  `es`, `pt-br`, `it`, `fr`, `zh-cn`, `de`, `ja` or `ru`. Use the same
  front matter as the English file and the same `translationKey`;
  translate only `title`, `description` and the text. That language is then
  not machine-translated.
- If you wrote the article in another language first, send the English
  version too: it is the source of the machine translations.

## Rights and license

- You keep the copyright of your text and pictures.
- By opening a pull request you confirm that you wrote the article (or that
  every co-author agrees to its publication), and that you have the right
  to publish every picture and video in it.
- You give Velxio a permanent, non-exclusive permission to publish the
  article on velxio.dev, to translate it, and to make editorial changes
  (formatting, typos, broken links). Non-exclusive means you can publish it
  anywhere else as well.
- The site's code is under the [MIT license](./LICENSE). Articles and
  pictures belong to their authors and are published on the terms above.
- To have an article of yours taken down later, open an issue.

## Questions

[Open an issue](https://github.com/velxio/velxio_blog/issues) in this
repository, ask on the [Velxio Discord](https://discord.gg/3mARjJrh4E), or
write to [hola@velxio.dev](mailto:hola@velxio.dev).
