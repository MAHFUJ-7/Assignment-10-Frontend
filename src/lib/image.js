function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the selected image"));
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not decode the selected image"));
    img.src = src;
  });
}

/**
 * Resize + compress an image in the browser so avatars stay small enough for
 * both imgBB uploads and the local fallback data URL.
 */
export async function compressImage(file, maxSize = 512, quality = 0.86) {
  const dataUrl = await readAsDataUrl(file);
  const img = await loadImage(dataUrl);
  const scale = Math.min(1, maxSize / Math.max(img.width || 1, img.height || 1));
  const width = Math.max(1, Math.round((img.width || maxSize) * scale));
  const height = Math.max(1, Math.round((img.height || maxSize) * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.fillStyle = "#fbece6";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const blob = await new Promise((resolve) =>
    canvas.toBlob((result) => resolve(result), "image/jpeg", quality),
  );
  return blob || file;
}

export async function uploadAvatar(file) {
  if (!file) throw new Error("Please choose an image file");
  if (!String(file.type || "").startsWith("image/")) {
    throw new Error("Only image files are allowed");
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error("Image must be smaller than 8 MB");
  }

  let payload = file;
  try {
    payload = await compressImage(file, 512);
  } catch {
    payload = file;
  }

  const formData = new FormData();
  formData.append("file", payload, `hemora-avatar-${Date.now()}.jpg`);

  const res = await fetch("/api/upload", { method: "POST", body: formData });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.url) {
    throw new Error(data?.message || "Could not upload the image. Please try again.");
  }
  return data;
}
