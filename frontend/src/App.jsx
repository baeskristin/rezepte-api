import { useState } from "react";
import CreateRecipeForm from "./components/CreateRecipeForm.jsx";
import Icon from "./components/Icon.jsx";
import RecipeList from "./components/RecipeList.jsx";
import "./components/common.css";
import "./App.css";

export default function App() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  function handleRecipeCreated() {
    setIsCreateDialogOpen(false);
    setRefreshKey((currentKey) => currentKey + 1);
    setSuccessMessage("Rezept wurde erstellt.");
  }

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
          <RecipeList
            refreshKey={refreshKey}
            successMessage={successMessage}
            onCreateClick={() => {
              setSuccessMessage("");
              setIsCreateDialogOpen(true);
            }}
            onSuccessMessage={setSuccessMessage}
          />
        </section>
      </main>

      <footer className="footer">
        <span>Mit Appetit gemacht</span>
        <Icon name="leaf" />
      </footer>

      {isCreateDialogOpen && (
        <CreateRecipeForm
          onClose={() => setIsCreateDialogOpen(false)}
          onCreated={handleRecipeCreated}
        />
      )}
    </div>
  );
}
