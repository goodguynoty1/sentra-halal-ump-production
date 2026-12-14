// Mengambil nama berkas bersih dari URL (membuang prefix timestamp "168920193_")
export const getCleanFileName = (url: string): string => {
  try {
    const last = decodeURIComponent(url).split("/").pop() ?? url;
    return last.replace(/^\d+_/, "");
  } catch {
    return url;
  }
};
