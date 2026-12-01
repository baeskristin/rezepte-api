INSERT INTO recipes (id, title, minutes, servings, rating, price)
VALUES
    (1, 'Spaghetti Carbonara', 20, 2, '4 Sterne', 1.50),
    (2, 'Pizza', 15, 1, '3 Sterne', 3.50),
    (3, 'Chili ohne Fleisch', 40, 2, '5 Sterne', 1.50),
    (4, 'Nudelpfanne', 25, 3, '2 Sterne', 2.00);

INSERT INTO ingredients (id, name)
VALUES
    (1, 'Spaghetti'),
    (2, 'Eier'),
    (3, 'Käse'),
    (4, 'Tomatensoße'),
    (5, 'Bohnen');

INSERT INTO recipe_ingredients (recipe_id, ingredient_id, amount)
VALUES
    (1, 1, '200 g'),
    (1, 2, '2'),
    (1, 3, '50 g'),

    (2, 4, '150 g'),
    
    (3, 5, '300 g');

SELECT setval(
    pg_get_serial_sequence('recipes', 'id'),
    COALESCE(MAX(id), 1),
    MAX(id) IS NOT NULL
)
FROM recipes;

SELECT setval(
    pg_get_serial_sequence('ingredients', 'id'),
    COALESCE(MAX(id), 1),
    MAX(id) IS NOT NULL
)
FROM ingredients;