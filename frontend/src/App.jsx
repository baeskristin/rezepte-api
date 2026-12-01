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

export default function App() {
  const [rezepte, setRezepte] = useState([]);
  const [suche, setSuche] = useState("");
  const [fehler, setFehler] = useState("");
  const [laedt, setLaedt] = useState(true);

  useEffect(() => {
    fetch("/api/rezepte")
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Rezepte konnten nicht geladen werden (${response.status})`);
        }
        return response.json();
      })
      .then((data) => {
        setRezepte(
          data.map(({ id, title, minutes, servings, rating, price, ingredients }) => ({
            id,
            titel: title,
            minuten: minutes,
            portionen: servings,
            bewertung: Number.parseInt(rating, 10) || null,
            preis: Number(price),
            zutaten: ingredients ?? [],
          })),
        );
      })
      .catch((error) => {
        setFehler(error.message);
      })
      .finally(() => {
        setLaedt(false);
      });
  }, []);

  const gefilterteRezepte = rezepte.filter((rezept) => {
    const suchtext = suche.trim().toLocaleLowerCase("de");
    return (
      rezept.titel.toLocaleLowerCase("de").includes(suchtext) ||
      rezept.zutaten.some((zutat) =>
        zutat.name.toLocaleLowerCase("de").includes(suchtext),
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
            <label className="search-box">
              <Icon name="search" />
              <span className="visually-hidden">Rezepte oder Zutaten suchen</span>
              <input
                type="search"
                placeholder="Rezept oder Zutat suchen"
                value={suche}
                onChange={(event) => setSuche(event.target.value)}
              />
              <kbd>/</kbd>
            </label>
          </div>

          <div className="results-line">
            <span>
              {gefilterteRezepte.length}{" "}
              {gefilterteRezepte.length === 1 ? "Rezept" : "Rezepte"}
            </span>
            <span className="results-rule" />
            <span>Mit Liebe gesammelt</span>
          </div>

          {fehler ? (
            <p className="message message-error" role="alert">
              {fehler}
            </p>
          ) : laedt ? (
            <p className="message" role="status">
              Deine Rezepte werden geladen …
            </p>
          ) : gefilterteRezepte.length === 0 ? (
            <p className="message">
              Keine Rezepte gefunden. Versuch es mit einem anderen Suchbegriff.
            </p>
          ) : (
            <div className="recipe-grid">
              {gefilterteRezepte.map((rezept, index) => (
                <article className="recipe-card" key={rezept.id}>
                  <div className={`recipe-art recipe-art-${index % 4}`}>
                    <span className="card-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="dish-illustration">
                      <Icon name="bowl" />
                    </span>
                    {rezept.bewertung && (
                      <span className="rating-badge">
                        <Icon name="star" />
                        {rezept.bewertung}{" "}
                        {rezept.bewertung === 1 ? "Stern" : "Sterne"}
                      </span>
                    )}
                  </div>

                  <div className="card-content">
                    <div className="card-title-row">
                      <h3>{rezept.titel}</h3>
                      {rezept.preis > 0 && (
                        <span className="price">
                          {rezept.preis.toLocaleString("de-DE", {
                            style: "currency",
                            currency: "EUR",
                          })}
                        </span>
                      )}
                    </div>

                    <div className="recipe-meta">
                      <span>
                        <Icon name="clock" />
                        {rezept.minuten} Min.
                      </span>
                      <span>
                        <Icon name="people" />
                        {rezept.portionen}{" "}
                        {rezept.portionen === 1 ? "Portion" : "Portionen"}
                      </span>
                    </div>

                    <div className="ingredient-list">
                      {rezept.zutaten.length > 0 ? (
                        rezept.zutaten.slice(0, 3).map((zutat) => (
                          <span className="ingredient-chip" key={zutat.name}>
                            {zutat.amount} {zutat.name}
                          </span>
                        ))
                      ) : (
                        <span className="ingredient-empty">Noch keine Zutaten</span>
                      )}
                      {rezept.zutaten.length > 3 && (
                        <span className="ingredient-more">
                          +{rezept.zutaten.length - 3}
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
    </div>
  );
}
