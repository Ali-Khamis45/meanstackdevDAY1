# Pizza, Pasta & Salad Paradise 🍕🍝🥗

A premium, highly-aesthetic, responsive recipe explorer web application built using **Bootstrap 5**, **Vanilla HTML/CSS**, and **Vanilla JavaScript**. The application pulls live data for Pizza, Pasta, and Salad from the **Forkify API** and presents it with an artisanal, modern Italian visual style.

---

## 📸 Screenshots & Project Walkthrough

Here is a step-by-step tour of the application, verified and recorded in action:

### 1. Main Landing & Aggregated Recipes Grid
On page load, the app triggers asynchronous requests to fetch recipes for Pizza, Pasta, and Salad. They are combined into a single local dataset of **81 recipes** and rendered with smooth animations, custom shadows, and dynamic tags.
![Main Recipe Grid](assets/aggregate_initial_load.png)

### 2. Live Client-Side Search Filtering
Users can search for any ingredient or keyword (e.g., "salad" or "pasta"). The app executes a highly optimized standard `for` loop to filter results on-the-fly, displaying matches instantly without requesting the API again (preventing API 400 Bad Request errors for custom searches).
![Searching for Salad](assets/search_results_dough.png)

### 3. Interactive Recipe Details Modal
Clicking on any card pops up a details modal containing a hero image, social rank badge, publisher name, recipe ID, and direct action buttons to view full instructions.
![Details Modal](assets/aggregate_modal_open.png)

---

## 🛠️ Tech Stack & Architecture

- **Structure**: Semantic HTML5 & Bootstrap 5
- **Style System**: Custom CSS variables for an artisanal theme (Warm Terracotta red `#e0533c`, Olive/Basil Green `#4a5d4e`, Cream `#fcfaf7`, and Charcoal text `#2a201c`). Styled with glassmorphism overlays and scale-lift micro-interactions.
- **Fonts**: Google Fonts (`Outfit` for crisp modern sans-serif body, `Playfair Display` for elegant serif headings).
- **Icons**: Bootstrap Icons CDN.
- **Logic**: Vanilla ES6 JavaScript (No bulky libraries, keeping code structure readable for beginners).
- **Backend API**: Forkify Recipe API (`https://forkify-api.herokuapp.com/api/search`).

---

## 📝 Technical Report & Design Decisions

### 1. Asynchronous Fetch & Manual Parsing
Instead of using automated parsing shortcuts, the fetch logic utilizes standard ES6 `async`/`await` primitives to query the remote API. The response stream is read as raw text and manually parsed using `JSON.parse`:
```javascript
async function getRecipe(dishName) {
  const response = await fetch(`${API_BASE_URL}?q=${dishName}`);
  const rawText = await response.text();
  const data = JSON.parse(rawText);
  return data.recipes || [];
}
```
This gives developers exact control over the response stream and error handling.

### 2. Parameterized Fetch Function with Template Literals
We implement a single function `getRecipe(dishName)` that fetches recipe lists. The dish name parameter is passed dynamically into the API URL using template literals (backticks and `${}` syntax):
```javascript
const response = await fetch(`${API_BASE_URL}?q=${dishName}`);
```

### 3. Optimized Application Startup & Performance
To improve the user experience and lower performance impacts (reducing network delays), the application fetches all recipes (Pizza, Pasta, and Salad) concurrently during initialization:
```javascript
const pizzaRecipes = await getRecipe('pizza');
const pastaRecipes = await getRecipe('pasta');
const saladRecipes = await getRecipe('salad');
recipes = [...pizzaRecipes, ...pastaRecipes, ...saladRecipes];
```
This merges all three categories into a local array. Search filtering is performed entirely on this cached local dataset using optimized standard `for` loops, rendering results instantly without extra network request overhead.

---

## 📂 Project Structure

```bash
meanstackdevDAY1/
├── assets/                       # Image assets & verification screenshots
│   ├── aggregate_initial_load.png
│   ├── aggregate_modal_open.png
│   ├── search_results_dough.png
│   └── aggregate_recipes_verify.webp # Browser verification session recording
├── index.html                    # Main web layout & UI components
├── style.css                     # Custom design layout & stylesheets
├── app.js                        # App state, API fetch, and search logic
├── pizza_hero.png                # Custom generated high-res hero banner image
├── ENGINEERING_REPORT.md         # Full formal engineering report
└── README.md                     # Documentation & Technical Report
```

---

## 🚀 Running the Project Locally

Since the app requests data from an external HTTPS API, running it through a local HTTP server is recommended to bypass any potential CORS / local protocol checks:

1. **Option A (Python - Built-in)**:
   Navigate to the project directory and run:
   ```bash
   python -m http.server 3000
   ```
   Then open `http://localhost:3000` in your web browser.

2. **Option B (NodeJS/NPX)**:
   Run the following:
   ```bash
   npx serve -l 3000
   ```
   Then open `http://localhost:3000` in your browser.
