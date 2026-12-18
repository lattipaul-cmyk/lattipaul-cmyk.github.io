const API = (window.TWT_API_BASE || "").replace(/\/$/, "");
const $ = (id) => document.getElementById(id);
async function api(path, opts = {}) {
  if (!API) throw new Error("Backend is not configured yet (see config.js).");
  const r = await fetch(API + path, { credentials: "include", ...opts });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || ("Request failed: " + r.status));
  return data;
}
async function refresh() {
  try {
    const me = await api("/api/me");
    $("status").textContent = me.connected ? "Connected to TikTok." : "Not connected.";
    $("connect").hidden = me.connected; $("tool").hidden = !me.connected;
    if (me.connected) $("who").textContent = "Connected as " + (me.display_name || "your TikTok account");
  } catch (e) { $("status").textContent = e.message; $("connect").hidden = false; }
}
$("login").onclick = () => { if (API) location.href = API + "/auth/tiktok"; };
$("upload").onclick = async () => {
  const f = $("file").files[0];
  if (!f) return ($("result").textContent = "Choose a video first.");
  if (!$("rights").checked) return ($("result").textContent = "Confirm you have the rights to this video.");
  if (f.size > 64 * 1024 * 1024) return ($("result").textContent = "This version accepts videos up to 64 MB.");
  $("result").textContent = "Uploading to your TikTok drafts…";
  try {
    const body = new FormData(); body.append("video", f);
    const out = await api("/api/upload", { method: "POST", body });
    $("result").textContent = "Done. Open your TikTok inbox notifications to finish and publish your draft. Reference: " + out.publish_id;
  } catch (e) { $("result").textContent = e.message; }
};
$("disconnect").onclick = async () => {
  if (!confirm("Disconnect TikTok and delete your TWT Creator Tool data?")) return;
  await api("/api/disconnect", { method: "POST" }); refresh();
};
refresh();
