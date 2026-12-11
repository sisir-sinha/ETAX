const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);

function send(res, status, body) {
  res.setHeader("Cache-Control", "no-store");
  return res.status(status).json(body);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { error: "Method not allowed." });
  }

  // The endpoint is same-origin only, in addition to requiring a staff session.
  const origin = req.headers.origin;
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  try {
    if (!origin || new URL(origin).host !== host) return send(res, 403, { error: "Invalid request origin." });
  } catch {
    return send(res, 403, { error: "Invalid request origin." });
  }

  const imgbbKey = process.env.IMGBB_API_KEY;
  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!imgbbKey || !supabaseUrl || !supabaseKey) {
    return send(res, 503, { error: "Image hosting is not configured on the server." });
  }

  const authorization = req.headers.authorization || "";
  const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return send(res, 401, { error: "Sign in to upload images." });

  let stage = "Supabase session validation";
  try {
    let userResponse;
    try {
      userResponse = await fetch(`${supabaseUrl.replace(/\/$/, "")}/auth/v1/user`, {
        headers: { apikey: supabaseKey, Authorization: `Bearer ${token}` },
      });
    } catch (error) {
      console.error("[imgbb-upload] Supabase auth request failed:", error?.name || "Error");
      return send(res, 503, { error: "Could not reach the sign-in service. Please retry." });
    }
    if (!userResponse.ok) return send(res, 401, { error: "Your session is invalid or expired." });
    const user = await userResponse.json();

    stage = "Supabase staff-role verification";
    const profileUrl = new URL(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/profiles`);
    profileUrl.searchParams.set("id", `eq.${user.id}`);
    profileUrl.searchParams.set("select", "role");
    let profileResponse;
    try {
      profileResponse = await fetch(profileUrl, {
        headers: { apikey: supabaseKey, Authorization: `Bearer ${token}` },
      });
    } catch (error) {
      console.error("[imgbb-upload] Supabase profile request failed:", error?.name || "Error");
      return send(res, 503, { error: "Could not verify dashboard permissions. Please retry." });
    }
    if (!profileResponse.ok) return send(res, 403, { error: "Could not verify upload permissions." });
    const profiles = await profileResponse.json();
    if (!Array.isArray(profiles) || !["admin", "editor"].includes(profiles[0]?.role)) {
      return send(res, 403, { error: "Only dashboard staff can upload images." });
    }

    stage = "request-body parsing";
    let body;
    try {
      body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    } catch {
      return send(res, 400, { error: "The image upload request is not valid JSON." });
    }
    const contentType = String(body?.contentType || "").toLowerCase();
    const base64 = String(body?.base64 || "");
    const name = String(body?.name || "image").replace(/[\r\n]/g, " ").slice(0, 120);
    if (!IMAGE_TYPES.has(contentType)) {
      return send(res, 415, { error: "Choose a JPG, PNG, WEBP, GIF, or AVIF image." });
    }
    if (!base64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
      return send(res, 400, { error: "The uploaded image data is invalid." });
    }
    if (base64.length > Math.ceil(MAX_IMAGE_BYTES * 4 / 3) + 8) {
      return send(res, 413, { error: "Images must be 3 MB or smaller." });
    }
    stage = "image-data decoding";
    const imageBytes = Buffer.from(base64, "base64");
    if (!imageBytes.length || imageBytes.length > MAX_IMAGE_BYTES) {
      return send(res, 413, { error: "Images must be 3 MB or smaller." });
    }

    stage = "ImgBB request construction";
    const form = new FormData();
    form.append("image", new Blob([imageBytes], { type: contentType }), name);
    form.append("name", name.replace(/\.[^.]+$/, "").slice(0, 80));
    const uploadUrl = new URL("https://api.imgbb.com/1/upload");
    uploadUrl.searchParams.set("key", imgbbKey);
    stage = "ImgBB network upload";
    let uploadResponse;
    try {
      uploadResponse = await fetch(uploadUrl, { method: "POST", body: form });
    } catch (error) {
      console.error("[imgbb-upload] ImgBB request failed:", error?.name || "Error");
      return send(res, 502, { error: "Could not reach ImgBB. Please retry the image upload." });
    }
    stage = "ImgBB response parsing";
    const result = await uploadResponse.json().catch(() => null);
    const hostedUrl = result?.data?.display_url || result?.data?.url;
    if (!uploadResponse.ok || result?.success !== true || !hostedUrl) {
      return send(res, 502, { error: "ImgBB could not host this image. Try again or use another image." });
    }

    return send(res, 200, {
      url: hostedUrl,
      id: String(result.data.id || ""),
      width: Number(result.data.width) || null,
      height: Number(result.data.height) || null,
    });
  } catch (error) {
    console.error("[imgbb-upload] Unexpected failure at", stage, ":", error?.name || "Error");
    return send(res, 500, { error: `Image upload failed during ${stage}. Please retry; if it persists, contact support.` });
  }
}
