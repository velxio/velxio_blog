/**
 * Author registry — keyed by the `author` frontmatter value.
 *
 * Same idea as Espressif's developer-portal `data/authors/*.json`: an
 * article signs with a short key and the site renders a full identity
 * (name, bio, links) from here. Unknown keys degrade to a bare name so
 * a typo never breaks a build. The default key matches
 * `SITE.author` ("Velxio"), which every existing post inherits.
 *
 * To add an author: add an entry here, then set `author: "<key>"` in
 * the post frontmatter (or a list, `author: [key1, key2]`, for a post
 * with several authors). Community authors use their GitHub username in
 * lower case as the key; see src/pages/contribute.md. Avatars are optional:
 * drop a square WebP in `public/authors/` and reference it as
 * `/blog/authors/<file>`; authors without one get an initials badge.
 */

export interface AuthorInfo {
  name: string;
  /** One sentence, in English. It is not translated. */
  bio: string;
  github?: string;
  website?: string;
  linkedin?: string;
  /** Absolute public path (including the /blog base), e.g. "/blog/authors/foo.webp". */
  avatar?: string;
}

export const AUTHORS: Record<string, AuthorInfo> = {
  Velxio: {
    name: "David Montero",
    bio: "Creator of Velxio, the open-source circuit and Arduino simulator.",
    github: "https://github.com/davidmonterocrespo24",
    website: "https://velxio.dev",
    avatar: "/blog/authors/david-montero.webp",
  },
};

export function getAuthor(key: string | undefined): AuthorInfo {
  if (key && AUTHORS[key]) return AUTHORS[key];
  return { name: key || "Velxio", bio: "" };
}

/** The `author` frontmatter value as a list of keys (one or several). */
export function authorKeys(
  author: string | readonly string[] | undefined
): string[] {
  if (Array.isArray(author)) return [...author];
  return author ? [author as string] : [];
}
