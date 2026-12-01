import { useEffect, useState } from "react";
import DeleteRecipeDialog from "./DeleteRecipeDialog.jsx";
import Icon from "./Icon.jsx";
import "./RecipeList.css";
import { recipesEndpoint } from "../api.js";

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
  const response = await fetch(recipesEndpoint());
  if (!response.ok) {
    throw new Error(`Rezepte konnten nicht geladen werden (${response.status})`);
  }
  const data = await response.json();
  return data.map(normalizeRecipe);
}

export default function RecipeList({
  refreshKey,
  successMessage,
  onCreateClick,
  onSuccessMessage,
}) {
  const [recipes, setRecipes] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loadError, setLoadError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [recipeToDelete, setRecipeToDelete] = useState(null);

  useEffect(() => {
    let isCurrent = true;

    fetchRecipes()
      .then((data) => {
        if (isCurrent) setRecipes(data);
      })
      .catch((error) => {
        if (isCurrent) setLoadError(error.message);
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [refreshKey]);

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
    <>
      <div className="section-top">
        <div>
          <p className="section-kicker">FRISCH AUS DEINER SAMMLUNG</p>
          <h2 id="recipe-heading">Alle Rezepte</h2>
        </div>
        <div className="section-actions">
          <button className="primary-button" type="button" onClick={onCreateClick}>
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
                <span className="card-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="dish-illustration">
                  <Icon name="bowl" />
                </span>
                {recipe.rating && (
                  <span className="rating-badge">
                    <Icon name="star" />
                    {recipe.rating} {recipe.rating === 1 ? "Stern" : "Sterne"}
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
                        onSuccessMessage("");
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
                    {recipe.servings} {recipe.servings === 1 ? "Portion" : "Portionen"}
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

      {recipeToDelete && (
        <DeleteRecipeDialog
          recipe={recipeToDelete}
          onClose={() => setRecipeToDelete(null)}
          onDeleted={(recipeId) => {
            setRecipes((currentRecipes) =>
              currentRecipes.filter((recipe) => recipe.id !== recipeId),
            );
            setRecipeToDelete(null);
            onSuccessMessage("Rezept wurde gelöscht.");
          }}
        />
      )}
    </>
  );
}
