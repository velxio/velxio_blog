export const SITE = {
  website: "https://velxio.dev/",
  author: "Velxio",
  profile: "https://velxio.dev/",
  desc: "Velxio Blog — software development, engineering and technology articles in 9 languages.",
  title: "Velxio Blog",
  ogImage: "astropaper-og.jpg",
  lightAndDarkMode: true,
  postPerIndex: 4,
  postPerPage: 6,
  scheduledPostMargin: 15 * 60 * 1000, // 15 minutes
  showArchives: true,
  showBackButton: true,
  editPost: {
    enabled: false,
    text: "Edit page",
    url: "https://github.com/velxio/blog/edit/main/",
  },
  dynamicOgImage: true,
  dir: "ltr",
  /** Default site language. Per-page lang is set by the route. */
  lang: "en",
  timezone: "UTC",
} as const;
