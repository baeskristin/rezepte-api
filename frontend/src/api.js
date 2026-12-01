const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || "/api/rezepte").replace(/\/+$/, "");

export function recipesEndpoint() {
  return apiBaseUrl;
}

export function recipeEndpoint(recipeId) {
  return `${apiBaseUrl}/${encodeURIComponent(recipeId)}`;
}
