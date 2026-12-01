import { useState } from "react";
import Icon from "./Icon.jsx";

async function getApiError(response, fallback) {
  try {
    const data = await response.json();
    return data.fehler ?? data.message ?? fallback;
  } catch {
    return `${fallback} (HTTP ${response.status})`;
  }
}

export default function CreateRecipeForm({ onClose, onCreated }) {
  const [actionError, setActionError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setActionError("");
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

      onCreated();
    } catch (error) {
      setActionError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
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
            onClick={onClose}
            disabled={isSubmitting}
          >
            <Icon name="close" />
          </button>
        </div>
        <form className="recipe-form" onSubmit={handleSubmit}>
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
              onClick={onClose}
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
  );
}
