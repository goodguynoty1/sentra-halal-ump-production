export const formatDate = (
  value: string,
  options: Intl.DateTimeFormatOptions,
): string => new Date(value).toLocaleDateString("id-ID", options);
