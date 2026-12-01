// One output page per language for every work file.
export default {
  layout: "work.njk",
  tags: "works",
  pagination: { data: "i18n.languages", size: 1, alias: "language", addAllPagesToCollections: true },
  permalink: "/{{ language.code }}/works/{{ page.fileSlug }}/",
  eleventyComputed: {
    lang: (data) => data.language.code,
  },
};
