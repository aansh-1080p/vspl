export const maxBytes = 4 * 1024 * 1024;
export const formats = ".pdf,.jpg,.jpeg,.png";
export function fileError(file: File) {
  if (!file.size) return "The selected file is empty.";
  if (file.size > maxBytes) return "Choose a file no larger than 4 MB.";
  if (!/\.(pdf|jpe?g|png)$/i.test(file.name))
    return "Choose a PDF, JPG or PNG file.";
  return "";
}
