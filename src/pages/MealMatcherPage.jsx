import { useMemo, useRef, useState } from "react";
import "../styles/meal-matcher.css";

const INGREDIENTS = [
  { key: "aguacate", label: "Aguacate" },
  { key: "cebolla", label: "Cebolla" },
  { key: "jitomate_fresco", label: "Jitomate fresco" },
  { key: "limon_verde", label: "Limón verde" },
  { key: "huevo", label: "Huevo" },
  { key: "queso", label: "Queso" },
  { key: "pollo", label: "Pollo" },
  { key: "arroz", label: "Arroz" },
  { key: "frijol", label: "Frijol" },
  { key: "tortilla", label: "Tortilla" },
  { key: "papa", label: "Papa" },
  { key: "zanahoria", label: "Zanahoria" },
];

const RECIPES = [
  {
    id: 1,
    name: "Guacamole clásico",
    image:
      "https://images.unsplash.com/photo-1603889487737-1fea29c4a08b?auto=format&fit=crop&w=900&q=80",
    description: "Dip fresco de aguacate con verduras, ideal para acompañar tacos o tostadas.",
    prepTime: "10 min",
    difficulty: "Fácil",
    ingredients: ["aguacate", "cebolla", "jitomate_fresco", "limon_verde"],
    steps: [
      "Corta el aguacate y retira la pulpa.",
      "Machaca el aguacate en un recipiente.",
      "Agrega cebolla, jitomate fresco y jugo de limón verde.",
      "Mezcla suavemente y sirve fresco.",
    ],
  },
  {
    id: 2,
    name: "Huevos a la mexicana",
    image:
      "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=900&q=80",
    description: "Desayuno rápido con huevo, jitomate y cebolla.",
    prepTime: "15 min",
    difficulty: "Fácil",
    ingredients: ["huevo", "cebolla", "jitomate_fresco"],
    steps: [
      "Pica la cebolla y el jitomate fresco.",
      "Sofríe la cebolla por unos minutos.",
      "Agrega el jitomate y cocina ligeramente.",
      "Añade los huevos batidos y mezcla hasta cocinar.",
    ],
  },
  {
    id: 3,
    name: "Quesadillas sencillas",
    image:
      "https://images.unsplash.com/photo-1618040996337-56904b7850b9?auto=format&fit=crop&w=900&q=80",
    description: "Quesadillas doradas, rápidas y perfectas para una cena ligera.",
    prepTime: "12 min",
    difficulty: "Fácil",
    ingredients: ["tortilla", "queso"],
    steps: [
      "Calienta una tortilla en comal.",
      "Agrega queso al centro.",
      "Dobla la tortilla y cocina por ambos lados.",
      "Sirve caliente.",
    ],
  },
  {
    id: 4,
    name: "Tacos de pollo",
    image:
      "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=900&q=80",
    description: "Tacos caseros con pollo, tortilla y un toque de limón.",
    prepTime: "25 min",
    difficulty: "Media",
    ingredients: ["pollo", "tortilla", "cebolla", "limon_verde"],
    steps: [
      "Cocina o deshebra el pollo.",
      "Calienta las tortillas.",
      "Sirve el pollo sobre las tortillas.",
      "Agrega cebolla y limón verde al gusto.",
    ],
  },
  {
    id: 5,
    name: "Arroz con verduras",
    image:
      "https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=900&q=80",
    description: "Arroz casero con verduras para una comida simple y llenadora.",
    prepTime: "30 min",
    difficulty: "Media",
    ingredients: ["arroz", "zanahoria", "papa", "cebolla"],
    steps: [
      "Lava el arroz.",
      "Pica la zanahoria, papa y cebolla.",
      "Sofríe ligeramente las verduras.",
      "Agrega arroz y agua, cocina hasta que esté suave.",
    ],
  },
  {
    id: 6,
    name: "Bowl de frijol con arroz",
    image:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80",
    description: "Platillo económico y completo con arroz, frijol y verduras.",
    prepTime: "20 min",
    difficulty: "Fácil",
    ingredients: ["arroz", "frijol", "cebolla", "jitomate_fresco"],
    steps: [
      "Calienta el arroz y los frijoles.",
      "Pica cebolla y jitomate fresco.",
      "Sirve todo en un bowl.",
      "Mezcla y acompaña con limón si tienes.",
    ],
  },
];

function getIngredientLabel(key) {
  return INGREDIENTS.find((item) => item.key === key)?.label || key;
}

function getMatchColorClass(match) {
  if (match >= 70) return "match-high";
  if (match >= 40) return "match-medium";
  return "match-low";
}

function calculateRecipeMatch(recipe, availableIngredients) {
  const availableSet = new Set(availableIngredients);

  const ownedIngredients = recipe.ingredients.filter((ingredient) =>
    availableSet.has(ingredient)
  );

  const missingIngredients = recipe.ingredients.filter(
    (ingredient) => !availableSet.has(ingredient)
  );

  const matchPercentage = Math.round(
    (ownedIngredients.length / recipe.ingredients.length) * 100
  );

  return {
    ...recipe,
    ownedIngredients,
    missingIngredients,
    matchPercentage,
  };
}

export default function MealMatcherPage() {
  const fileInputRef = useRef(null);

  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [detectedIngredient, setDetectedIngredient] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [manualIngredient, setManualIngredient] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  const bestMatch = useMemo(() => {
    if (!recipes.length) return 0;
    return Math.max(...recipes.map((recipe) => recipe.matchPercentage));
  }, [recipes]);

  const stats = {
    ingredientsCount: ingredients.length,
    recipesCount: recipes.length,
    bestMatch,
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setSelectedImage(file);
    setPreviewUrl(URL.createObjectURL(file));
    setDetectedIngredient(null);
  };

  const handleDrop = (event) => {
    event.preventDefault();

    const file = event.dataTransfer.files?.[0];

    if (!file) return;

    setSelectedImage(file);
    setPreviewUrl(URL.createObjectURL(file));
    setDetectedIngredient(null);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
  };

  const scanIngredient = async () => {
    if (!selectedImage || isScanning) return;

    setIsScanning(true);
    setDetectedIngredient(null);

    /*
      Aquí después conectamos tu IA real.

      Ejemplo futuro:
      const formData = new FormData();
      formData.append("file", selectedImage);

      const response = await fetch("http://localhost:5000/api/predict", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      setDetectedIngredient({
        key: data.ingredient,
        label: data.label,
        confidence: data.confidence,
      });
    */

    setTimeout(() => {
      const randomIngredient =
        INGREDIENTS[Math.floor(Math.random() * INGREDIENTS.length)];

      setDetectedIngredient({
        key: randomIngredient.key,
        label: randomIngredient.label,
        confidence: 0.92,
      });

      setIsScanning(false);
    }, 1600);
  };

  const addIngredient = (ingredientKey) => {
    if (!ingredientKey) return;

    const exists = ingredients.includes(ingredientKey);

    if (exists) {
      setManualIngredient("");
      return;
    }

    setIngredients((current) => [...current, ingredientKey]);
    setManualIngredient("");
  };

  const removeIngredient = (ingredientKey) => {
    setIngredients((current) =>
      current.filter((ingredient) => ingredient !== ingredientKey)
    );
  };

  const clearIngredients = () => {
    setIngredients([]);
    setRecipes([]);
    setHasSearched(false);
  };

  const searchRecipes = () => {
    setHasSearched(true);

    const matchedRecipes = RECIPES.map((recipe) =>
      calculateRecipeMatch(recipe, ingredients)
    ).sort((a, b) => b.matchPercentage - a.matchPercentage);

    setRecipes(matchedRecipes);
  };

  return (
    <main className="meal-page">
      <section className="meal-hero">
        <div>
          <span className="meal-kicker">IA de cocina inteligente</span>
          <h1>Meal Matcher</h1>
          <p>
            Escanea los ingredientes que tienes en casa y descubre qué platillos
            puedes preparar hoy.
          </p>
        </div>

        <div className="hero-stats">
          <article>
            <strong>{stats.ingredientsCount}</strong>
            <span>Ingredientes</span>
          </article>

          <article>
            <strong>{stats.recipesCount}</strong>
            <span>Recetas</span>
          </article>

          <article>
            <strong>{stats.bestMatch}%</strong>
            <span>Mejor match</span>
          </article>
        </div>
      </section>

      <section className="meal-workspace">
        <article className="glass-card scanner-card">
          <div className="card-heading">
            <div>
              <span className="section-icon">✨</span>
              <h2>Escáner IA</h2>
            </div>
            <p>Sube una imagen del ingrediente.</p>
          </div>

          <div
            className={`upload-zone ${previewUrl ? "has-image" : ""}`}
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              hidden
              onChange={handleFileChange}
            />

            {previewUrl ? (
              <div className="image-preview">
                <img src={previewUrl} alt="Ingrediente seleccionado" />
                {isScanning && <div className="scanner-line" />}
              </div>
            ) : (
              <div className="upload-empty">
                <div className="upload-icon">📷</div>
                <strong>Arrastra o sube una imagen</strong>
                <span>Compatible con cámara o archivo</span>
              </div>
            )}
          </div>

          <div className="scanner-actions">
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => fileInputRef.current?.click()}
            >
              Subir imagen
            </button>

            <button
              className="btn btn-primary"
              type="button"
              disabled={!selectedImage || isScanning}
              onClick={scanIngredient}
            >
              {isScanning ? "Analizando..." : "Analizar ingrediente"}
            </button>
          </div>

          {detectedIngredient && (
            <div className="detected-box">
              <div>
                <span>Ingrediente detectado</span>
                <strong>{detectedIngredient.label}</strong>
                <small>
                  Confianza: {Math.round(detectedIngredient.confidence * 100)}%
                </small>
              </div>

              <button
                className="btn btn-primary"
                type="button"
                onClick={() => addIngredient(detectedIngredient.key)}
              >
                Agregar
              </button>
            </div>
          )}
        </article>

        <article className="glass-card inventory-card">
          <div className="card-heading">
            <div>
              <span className="section-icon">🥬</span>
              <h2>Tus ingredientes</h2>
            </div>
            <p>Agrega o elimina ingredientes antes de buscar recetas.</p>
          </div>

          <div className="manual-add">
            <select
              value={manualIngredient}
              onChange={(event) => setManualIngredient(event.target.value)}
            >
              <option value="">Selecciona ingrediente...</option>
              {INGREDIENTS.map((ingredient) => (
                <option key={ingredient.key} value={ingredient.key}>
                  {ingredient.label}
                </option>
              ))}
            </select>

            <button
              className="btn btn-dark"
              type="button"
              onClick={() => addIngredient(manualIngredient)}
            >
              Agregar
            </button>
          </div>

          <div className="ingredient-list">
            {ingredients.length === 0 ? (
              <div className="empty-ingredients">
                Todavía no has agregado ingredientes.
              </div>
            ) : (
              ingredients.map((ingredient) => (
                <button
                  key={ingredient}
                  type="button"
                  className="ingredient-pill"
                  onClick={() => removeIngredient(ingredient)}
                  title="Eliminar ingrediente"
                >
                  {getIngredientLabel(ingredient)}
                  <span>×</span>
                </button>
              ))
            )}
          </div>

          <div className="inventory-actions">
            <button
              className="btn btn-primary"
              type="button"
              disabled={ingredients.length === 0}
              onClick={searchRecipes}
            >
              Buscar recetas
            </button>

            <button
              className="btn btn-ghost"
              type="button"
              disabled={ingredients.length === 0}
              onClick={clearIngredients}
            >
              Limpiar todo
            </button>
          </div>
        </article>
      </section>

      <section className="recipes-section">
        <div className="section-title">
          <div>
            <span className="meal-kicker">Recomendaciones</span>
            <h2>Platillos sugeridos</h2>
          </div>

          {hasSearched && (
            <span className="recipes-count">{recipes.length} recetas encontradas</span>
          )}
        </div>

        {!hasSearched ? (
          <div className="empty-state">
            <div>🍽️</div>
            <h3>Agrega ingredientes para descubrir recetas</h3>
            <p>
              Cuando tengas tu lista lista, presiona “Buscar recetas” y aquí
              aparecerán las mejores coincidencias.
            </p>
          </div>
        ) : (
          <div className="recipe-grid">
            {recipes.map((recipe) => (
              <article className="recipe-card" key={recipe.id}>
                <div className="recipe-image">
                  <img src={recipe.image} alt={recipe.name} />
                  <span
                    className={`match-badge ${getMatchColorClass(
                      recipe.matchPercentage
                    )}`}
                  >
                    {recipe.matchPercentage}% match
                  </span>
                </div>

                <div className="recipe-content">
                  <h3>{recipe.name}</h3>
                  <p>{recipe.description}</p>

                  <div className="mini-info">
                    <span>⏱ {recipe.prepTime}</span>
                    <span>🔥 {recipe.difficulty}</span>
                  </div>

                  <div className="ingredients-preview">
                    <div>
                      <strong>Tienes</strong>
                      <span>
                        {recipe.ownedIngredients.length
                          ? recipe.ownedIngredients
                              .map((item) => getIngredientLabel(item))
                              .join(", ")
                          : "Ninguno"}
                      </span>
                    </div>

                    <div>
                      <strong>Faltan</strong>
                      <span>
                        {recipe.missingIngredients.length
                          ? recipe.missingIngredients
                              .map((item) => getIngredientLabel(item))
                              .join(", ")
                          : "Nada"}
                      </span>
                    </div>
                  </div>

                  <button
                    className="btn btn-primary btn-full"
                    type="button"
                    onClick={() => setSelectedRecipe(recipe)}
                  >
                    Ver receta
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {selectedRecipe && (
        <div className="modal-backdrop" onClick={() => setSelectedRecipe(null)}>
          <article className="recipe-modal" onClick={(event) => event.stopPropagation()}>
            <button
              className="modal-close"
              type="button"
              onClick={() => setSelectedRecipe(null)}
            >
              ×
            </button>

            <div className="modal-image">
              <img src={selectedRecipe.image} alt={selectedRecipe.name} />
            </div>

            <div className="modal-content">
              <span
                className={`match-badge ${getMatchColorClass(
                  selectedRecipe.matchPercentage
                )}`}
              >
                {selectedRecipe.matchPercentage}% coincidencia
              </span>

              <h2>{selectedRecipe.name}</h2>
              <p>{selectedRecipe.description}</p>

              <div className="modal-meta">
                <span>⏱ {selectedRecipe.prepTime}</span>
                <span>🔥 {selectedRecipe.difficulty}</span>
              </div>

              <div className="modal-columns">
                <div>
                  <h4>Ingredientes que tienes</h4>
                  <ul>
                    {selectedRecipe.ownedIngredients.length ? (
                      selectedRecipe.ownedIngredients.map((ingredient) => (
                        <li key={ingredient}>{getIngredientLabel(ingredient)}</li>
                      ))
                    ) : (
                      <li>Ninguno</li>
                    )}
                  </ul>
                </div>

                <div>
                  <h4>Ingredientes faltantes</h4>
                  <ul>
                    {selectedRecipe.missingIngredients.length ? (
                      selectedRecipe.missingIngredients.map((ingredient) => (
                        <li key={ingredient}>{getIngredientLabel(ingredient)}</li>
                      ))
                    ) : (
                      <li>No te falta nada</li>
                    )}
                  </ul>
                </div>
              </div>

              <div className="steps-box">
                <h4>Preparación</h4>
                <ol>
                  {selectedRecipe.steps.map((step, index) => (
                    <li key={`${step}-${index}`}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          </article>
        </div>
      )}
    </main>
  );
}