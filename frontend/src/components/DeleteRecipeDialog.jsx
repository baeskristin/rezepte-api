import { useState } from "react";
import Icon from "./Icon.jsx";
import "./Dialog.css";
import "./DeleteRecipeDialog.css";
import { recipeEndpoint } from "../api.js";

async function getApiError(response, fallback) {
  try {
    const data = await response.json();
    return data.fehler ?? data.message ?? fallback;
  } catch {
    return `${fallback} (HTTP ${response.status})`;
  }
}

export default function DeleteRecipeDialog({ recipe, onClose, onDeleted }) {
  const [apiKey, setApiKey] = useState("");
  const [actionError, setActionError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setActionError("");
    if (!apiKey.trim()) {
      setActionError("Bitte gib den API-Schlüssel ein, um das Rezept zu löschen.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(recipeEndpoint(recipe.id), {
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

      onDeleted(recipe.id);
    } catch (error) {
      setActionError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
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
            onClick={onClose}
            disabled={isSubmitting}
          >
            <Icon name="close" />
          </button>
        </div>
        <p className="delete-copy">
          „{recipe.title}“ wird dauerhaft aus deiner Liste entfernt.
        </p>
        <form className="recipe-form" onSubmit={handleSubmit}>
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
              onClick={onClose}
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
  );
}
