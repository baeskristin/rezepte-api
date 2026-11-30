INSERT INTO recipes (id, title, minutes, servings, rating, price)
VALUES
    (1, 'Spaghetti Carbonara', 20, 2, '4 Stars', 1.50),
    (2, 'Pizza', 15, 1, '3 Stars', 3.50),
    (3, 'Chili Sin Carne', 40, 2, '5 Stars', 1.50),
    (4, 'Pasta Pan', 25, 3, '2 Stars', 2.00);

INSERT INTO ingredients (id, name)
VALUES
    (1, 'Spaghetti'),
    (2, 'Egg'),
    (3, 'Cheese'),
    (4, 'Tomato Sauce'),
    (5, 'Beans');

INSERT INTO recipe_ingredients (recipe_id, ingredient_id, amount)
VALUES
    (1, 1, '200 g'),
    (1, 2, '2 pieces'),
    (1, 3, '50 g'),

    (2, 4, '150 g'),
    
    (3, 5, '300 g');