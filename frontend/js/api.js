export async function uploadFile(file) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("/api/parse", { method: "POST", body: formData });
  if (!res.ok) {
    throw new Error("Upload failed");
  }
  return res.json();
}

export async function exportList(payload) {
  const res = await fetch("/api/export", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error("Export failed");
  }
  return res.blob();
}
