// One output page per language for every file in pages/. Each file sets its own permalink.
export default {
  pagination: { data: "i18n.languages", size: 1, alias: "language", addAllPagesToCollections: true },
  eleventyComputed: {
    lang: (data) => data.language.code,
  },
};
