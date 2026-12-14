import { getTokenFromClient } from "./getTokenFromClient";

const SERVER_URL = (process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000").replace(/\/$/, "");

export const apiRequest = async (path, options = {}) => {
  const { skipAuth = false, ...requestOptions } = options;
  const token = skipAuth ? undefined : await getTokenFromClient();
  const headers = new Headers(requestOptions.headers || {});
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const isFormData = typeof FormData !== "undefined" && requestOptions.body instanceof FormData;
  if (requestOptions.body && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${SERVER_URL}${path}`, {
    ...requestOptions,
    headers,
    cache: "no-store",
  });

  let result = {};
  try {
    result = await response.json();
  } catch {
    result = {};
  }

  if (!response.ok) {
    const error = new Error(result.message || result.msg || "Something went wrong. Please try again.");
    error.status = response.status;
    throw error;
  }

  return result;
};

export const toBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });

export const uploadMenuImage = async (file) => {
  if (!file) throw new Error("Choose an image first.");
  if (!file.type.startsWith("image/")) throw new Error("Only image files are allowed.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Each image must be smaller than 5 MB.");
  const image = await toBase64(file);
  const result = await apiRequest("/uploads/image", {
    method: "POST",
    body: JSON.stringify({ image, name: file.name }),
  });
  return result.url;
};


export const uploadProfileImage = async (file) => {
  if (!file) throw new Error("Choose an image first.");
  if (!file.type.startsWith("image/")) throw new Error("Only image files are allowed.");
  if (file.size > 5 * 1024 * 1024) throw new Error("The image must be smaller than 5 MB.");
  const image = await toBase64(file);
  const result = await apiRequest("/uploads/profile-image", {
    method: "POST",
    body: JSON.stringify({ image, name: file.name }),
  });
  return result.url;
};
