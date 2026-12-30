export const runtime = "nodejs";

const MAX_BYTES = 3 * 1024 * 1024;

export async function POST(request) {
  let formData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ message: "Invalid upload request" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!file || typeof file === "string" || typeof file.arrayBuffer !== "function") {
    return Response.json({ message: "Please choose an image file" }, { status: 400 });
  }

  const mime = String(file.type || "image/jpeg");
  if (!mime.startsWith("image/")) {
    return Response.json({ message: "Only image files are allowed" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ message: "Image must be smaller than 3 MB" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const base64 = buffer.toString("base64");
  const dataUrl = `data:${mime};base64,${base64}`;
  const apiKey = String(process.env.IMGBB_API_KEY || "").trim();

  if (!apiKey) {
    return Response.json({ url: dataUrl, provider: "local-fallback" });
  }

  try {
    const body = new FormData();
    body.append("image", base64);
    body.append("name", `hemora-${Date.now()}`);
    const res = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      body,
    });
    const data = await res.json().catch(() => null);
    const url = data?.data?.url || data?.data?.display_url;
    if (res.ok && data?.success && url) {
      return Response.json({ url, provider: "imgbb" });
    }
    console.warn("imgBB upload failed, using data URL fallback:", data?.error?.message || res.status);
  } catch (error) {
    console.warn("imgBB upload error, using data URL fallback:", error.message);
  }

  return Response.json({ url: dataUrl, provider: "local-fallback" });
}
