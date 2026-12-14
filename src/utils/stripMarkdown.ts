export const stripMarkdown = (text: string): string =>
  text.replace(/[#*`_]/g, "");
