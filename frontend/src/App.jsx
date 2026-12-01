import { useEffect, useState } from "react";
import "./App.css";

const icons = {
  bowl: (
    <>
      <path d="M4 11h16a8 8 0 0 1-16 0Z" />
      <path d="M6 7c.5-1 1-1 1.5 0M11 5c.5-1 1-1 1.5 0M16 7c.5-1 1-1 1.5 0" />
      <path d="M8 19h8" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  people: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="10" cy="7" r="4" />
      <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  star: (
    <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  trash: (
    <>
      <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6" />
      <path d="M10 11v5m4-5v5" />
    </>
  ),
  close: <path d="m18 6-12 12M6 6l12 12" />,
  leaf: (
    <>
      <path d="M20 4c-8 0-14 3-14 10a6 6 0 0 0 6 6c7 0 8-8 8-16Z" />
      <path d="M4 21c2-5 5-8 11-11" />
    </>
  ),
};

function Icon({ name, className = "" }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[name]}
    </svg>
  );
}

function normalizeRecipe({ id, title, minutes, servings, rating, price, ingredients }) {
  return {
    id,
    title,
    minutes,
    servings,
    rating: Number.parseInt(rating, 10) || null,
    price: Number(price),
    ingredients: ingredients ?? [],
  };
}

async function fetchRecipes() {
  const response = await fetch("/api/rezepte");
  if (!response.ok) {
    throw new Error(`Rezepte konnten nicht geladen werden (${response.status})`);
  }
  const data = await response.json();
  return data.map(normalizeRecipe);
}

async function getApiError(response, fallback) {
  try {
    const data = await response.json();
    return data.fehler ?? data.message ?? fallback;
  } catch {
    return `${fallback} (HTTP ${response.status})`;
  }
}

export default function App() {
  const [recipes, setRecipes] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loadError, setLoadError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [recipeToDelete, setRecipeToDelete] = useState(null);
  const [apiKey, setApiKey] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchRecipes()
      .then(setRecipes)
      .catch((error) => setLoadError(error.message))
      .finally(() => setIsLoading(false));
  }, []);

  async function handleCreateRecipe(event) {
    event.preventDefault();
    setActionError("");
    setSuccessMessage("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const recipe = {
      title: String(formData.get("title")).trim(),
      minutes: Number(formData.get("minutes")),
      servings: Number(formData.get("servings")),
      rating: formData.get("rating"),
      price: Number(formData.get("price")),
    };

    try {
      const response = await fetch("/api/rezepte", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(recipe),
      });
      if (!response.ok) {
        throw new Error(await getApiError(response, "Rezept konnte nicht erstellt werden."));
      }

      const newRecipe = await response.json();
      setRecipes((currentRecipes) => [...currentRecipes, normalizeRecipe(newRecipe)]);
      setIsCreateDialogOpen(false);
      setSuccessMessage("Rezept wurde erstellt.");
    } catch (error) {
      setActionError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteRecipe() {
    setActionError("");
    setSuccessMessage("");
    if (!apiKey.trim()) {
      setActionError("Bitte gib den API-Schlüssel ein, um das Rezept zu löschen.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/rezepte/${recipeToDelete.id}`, {
        method: "DELETE",
        headers: { "x-api-key": apiKey.trim() },
      });
      if (!response.ok) {
        throw new Error(
          await getApiError(
            response,
            response.status === 401
              ? "Der API-Schlüssel ist ungültig."
              : "Rezept konnte nicht gelöscht werden.",
          ),
        );
      }

      setRecipes((currentRecipes) =>
        currentRecipes.filter((recipe) => recipe.id !== recipeToDelete.id),
      );
      setRecipeToDelete(null);
      setApiKey("");
      setSuccessMessage("Rezept wurde gelöscht.");
    } catch (error) {
      setActionError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  const filteredRecipes = recipes.filter((recipe) => {
    const normalizedSearch = searchTerm.trim().toLocaleLowerCase("de");
    return (
      recipe.title.toLocaleLowerCase("de").includes(normalizedSearch) ||
      recipe.ingredients.some((ingredient) =>
        ingredient.name.toLocaleLowerCase("de").includes(normalizedSearch),
      )
    );
  });

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Kochzeit Startseite">
          <span className="brand-mark">
            <Icon name="bowl" />
          </span>
          <span className="brand-name">
            kochzeit<span>.</span>
          </span>
        </a>
        <span className="topbar-note">
          <span className="status-dot" />
          Dein digitales Kochbuch
        </span>
      </header>

      <main className="main-content">
        <section className="intro">
          <p className="eyebrow">
            <Icon name="leaf" />
            GUTES ESSEN, GUTE ZEIT
          </p>
          <h1>
            Was kochen wir
            <br />
            <span>heute?</span>
          </h1>
          <p className="intro-copy">
            Finde etwas Leckeres für deinen Tisch.
            <br className="desktop-break" /> Einfach stöbern und inspirieren lassen.
          </p>
        </section>

        <section className="recipe-section" aria-labelledby="recipe-heading">
          <div className="section-top">
            <div>
              <p className="section-kicker">FRISCH AUS DEINER SAMMLUNG</p>
              <h2 id="recipe-heading">Alle Rezepte</h2>
            </div>
            <div className="section-actions">
              <button
                className="primary-button"
                type="button"
                onClick={() => {
                  setActionError("");
                  setSuccessMessage("");
                  setIsCreateDialogOpen(true);
                }}
              >
                <Icon name="plus" />
                Neues Rezept
              </button>
              <label className="search-box">
                <Icon name="search" />
                <span className="visually-hidden">Rezepte oder Zutaten suchen</span>
                <input
                  type="search"
                  placeholder="Rezept oder Zutat suchen"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
                <kbd>/</kbd>
              </label>
            </div>
          </div>

          {actionError && !isCreateDialogOpen && !recipeToDelete && (
            <p className="action-message action-message-error" role="alert">
              {actionError}
            </p>
          )}
          {successMessage && (
            <p className="action-message action-message-success" role="status">
              {successMessage}
            </p>
          )}

          <div className="results-line">
            <span>
              {filteredRecipes.length}{" "}
              {filteredRecipes.length === 1 ? "Rezept" : "Rezepte"}
            </span>
            <span className="results-rule" />
            <span>Mit Liebe gesammelt</span>
          </div>

          {loadError ? (
            <p className="message message-error" role="alert">
              {loadError}
            </p>
          ) : isLoading ? (
            <p className="message" role="status">
              Deine Rezepte werden geladen …
            </p>
          ) : filteredRecipes.length === 0 ? (
            <p className="message">
              Keine Rezepte gefunden. Versuch es mit einem anderen Suchbegriff.
            </p>
          ) : (
            <div className="recipe-grid">
              {filteredRecipes.map((recipe, index) => (
                <article className="recipe-card" key={recipe.id}>
                  <div className={`recipe-art recipe-art-${index % 4}`}>
                    <span className="card-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="dish-illustration">
                      <Icon name="bowl" />
                    </span>
                    {recipe.rating && (
                      <span className="rating-badge">
                        <Icon name="star" />
                        {recipe.rating}{" "}
                        {recipe.rating === 1 ? "Stern" : "Sterne"}
                      </span>
                    )}
                  </div>

                  <div className="card-content">
                    <div className="card-title-row">
                      <h3>{recipe.title}</h3>
                      <div className="card-tools">
                        {recipe.price > 0 && (
                          <span className="price">
                            {recipe.price.toLocaleString("de-DE", {
                              style: "currency",
                              currency: "EUR",
                            })}
                          </span>
                        )}
                        <button
                          className="delete-button"
                          type="button"
                          aria-label={`${recipe.title} löschen`}
                          title="Rezept löschen"
                          onClick={() => {
                            setActionError("");
                            setSuccessMessage("");
                            setApiKey("");
                            setRecipeToDelete(recipe);
                          }}
                        >
                          <Icon name="trash" />
                        </button>
                      </div>
                    </div>

                    <div className="recipe-meta">
                      <span>
                        <Icon name="clock" />
                        {recipe.minutes} Min.
                      </span>
                      <span>
                        <Icon name="people" />
                        {recipe.servings}{" "}
                        {recipe.servings === 1 ? "Portion" : "Portionen"}
                      </span>
                    </div>

                    <div className="ingredient-list">
                      {recipe.ingredients.length > 0 ? (
                        recipe.ingredients.slice(0, 3).map((ingredient) => (
                          <span className="ingredient-chip" key={ingredient.name}>
                            {ingredient.amount} {ingredient.name}
                          </span>
                        ))
                      ) : (
                        <span className="ingredient-empty">Noch keine Zutaten</span>
                      )}
                      {recipe.ingredients.length > 3 && (
                        <span className="ingredient-more">
                          +{recipe.ingredients.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        <span>Mit Appetit gemacht</span>
        <Icon name="leaf" />
      </footer>

      {isCreateDialogOpen && (
        <div className="dialog-backdrop">
          <section
            className="recipe-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-dialog-title"
          >
            <div className="dialog-heading">
              <div>
                <p className="section-kicker">AUS DEINER KÜCHE</p>
                <h2 id="create-dialog-title">Rezept hinzufügen</h2>
              </div>
              <button
                className="dialog-close"
                type="button"
                aria-label="Dialog schließen"
                onClick={() => setIsCreateDialogOpen(false)}
              >
                <Icon name="close" />
              </button>
            </div>
            <form className="recipe-form" onSubmit={handleCreateRecipe}>
              <label>
                Rezeptname
                <input
                  name="title"
                  type="text"
                  maxLength="255"
                  placeholder="z. B. Gemüsepfanne"
                  required
                />
              </label>
              <div className="form-row">
                <label>
                  Zubereitungszeit (Min.)
                  <input name="minutes" type="number" min="1" required />
                </label>
                <label>
                  Portionen
                  <input name="servings" type="number" min="1" required />
                </label>
              </div>
              <div className="form-row">
                <label>
                  Bewertung
                  <select name="rating" defaultValue="5 Sterne" required>
                    <option>1 Stern</option>
                    <option>2 Sterne</option>
                    <option>3 Sterne</option>
                    <option>4 Sterne</option>
                    <option>5 Sterne</option>
                  </select>
                </label>
                <label>
                  Preis pro Portion (€)
                  <input
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0,00"
                    required
                  />
                </label>
              </div>
              {actionError && (
                <p className="dialog-error" role="alert">
                  {actionError}
                </p>
              )}
              <div className="dialog-actions">
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => setIsCreateDialogOpen(false)}
                  disabled={isSubmitting}
                >
                  Abbrechen
                </button>
                <button className="primary-button" type="submit" disabled={isSubmitting}>
                  <Icon name="plus" />
                  {isSubmitting ? "Wird gespeichert …" : "Rezept speichern"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {recipeToDelete && (
        <div className="dialog-backdrop">
          <section
            className="recipe-dialog delete-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
          >
            <div className="dialog-heading">
              <div>
                <p className="section-kicker">REZEPT ENTFERNEN</p>
                <h2 id="delete-dialog-title">Wirklich löschen?</h2>
              </div>
              <button
                className="dialog-close"
                type="button"
                aria-label="Dialog schließen"
                onClick={() => {
                  setRecipeToDelete(null);
                  setActionError("");
                }}
                disabled={isSubmitting}
              >
                <Icon name="close" />
              </button>
            </div>
            <p className="delete-copy">
              „{recipeToDelete.title}“ wird dauerhaft aus deiner Liste entfernt.
            </p>
            <form
              className="recipe-form"
              onSubmit={(event) => {
                event.preventDefault();
                void handleDeleteRecipe();
              }}
            >
              <label>
                API-Schlüssel
                <input
                  type="password"
                  autoComplete="off"
                  value={apiKey}
                  onChange={(event) => setApiKey(event.target.value)}
                  required
                />
              </label>
              {actionError && (
                <p className="dialog-error" role="alert">
                  {actionError}
                </p>
              )}
              <div className="dialog-actions">
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => {
                    setRecipeToDelete(null);
                    setActionError("");
                  }}
                  disabled={isSubmitting}
                >
                  Abbrechen
                </button>
                <button className="danger-button" type="submit" disabled={isSubmitting}>
                  <Icon name="trash" />
                  {isSubmitting ? "Wird gelöscht …" : "Rezept löschen"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
