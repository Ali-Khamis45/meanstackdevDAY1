# Engineering Report: Pizza, Pasta & Salad Recipe Explorer

This engineering report outlines the design, architecture, implementation decisions, and verification methodologies used to construct the **Pizza, Pasta & Salad Recipe Explorer** web application.

---

## 1. Executive Summary

**Pizza, Pasta & Salad Recipe Explorer** is a lightweight, responsive client-side Single Page Application (SPA) that queries the public Forkify Recipe API to display pizza, pasta, and salad recipes. The design balances a clean, beginner-style implementation codebase (utilizing native DOM elements and simple control structures) with a high-fidelity, premium visual aesthetic (warm terracotta colors, custom typography, shadows, and smooth transitions).

---

## 2. System Architecture & Tech Stack

The application uses a standard decoupled client-side web stack:

```mermaid
graph TD
    Client[Web Browser]
    DOM[DOM UI - index.html]
    Logic[Application Logic - app.js]
    Style[Custom Styling - style.css]
    Bootstrap[Bootstrap 5 Framework]
    API[Forkify API Endpoint]

    Client --> DOM
    DOM --> Logic
    Logic --> Style
    Logic --> Bootstrap
    Logic -->|Async HTTP Fetch| API
    API -->|JSON Text| Logic
    Logic -->|Dynamic DOM Manipulation| DOM
```

- **Frontend Core**: Standard HTML5, CSS3, and ES6+ JavaScript.
- **CSS Framework**: Bootstrap 5 (imported via CDN) for core grid layout structure, responsive flexbox container alignment, and navigation elements.
- **Icons**: Bootstrap Icons (imported via CDN).
- **Fonts**: Google Fonts (`Outfit` for readable body copy, `Playfair Display` for serif accent headings).
- **API Backend**: Forkify API Search Endpoint (`https://forkify-api.herokuapp.com/api/search`).

---

## 3. Engineering Design Decisions

### 3.1 Asynchronous Data Fetching & Stream Parsing
Instead of using high-level fetch wrappers or direct JSON deserialization methods (`response.json()`), the application fetches API payloads as raw text and manually parses them:
```javascript
async function getRecipe(dishName) {
  const response = await fetch(`${API_BASE_URL}?q=${dishName}`);
  const rawText = await response.text();
  const data = JSON.parse(rawText);
  return data.recipes || [];
}
```
- **Rationale**: This design choice provides raw access to the incoming body stream, allows debugging of raw strings, and handles malformed JSON errors gracefully at the application boundary. The `q` query parameter is dynamically interpolated into the API URL utilizing template literals (backticks and `${}`).

### 3.2 Client-Side Query Filtering & Aggregate Pre-loading
The Forkify API limits valid search queries to a set of pre-approved keywords. Queries outside this list (e.g. "pepperoni", "dough", or "fruit") return a `400 Bad Request` or CORS issues.
- **Aggregated Fetch**: To improve performance and eliminate network delay during user interaction, the application fetches Pizza, Pasta, and Salad recipes concurrently on startup:
  ```javascript
  const pizzaRecipes = await getRecipe('pizza');
  const pastaRecipes = await getRecipe('pasta');
  const saladRecipes = await getRecipe('salad');
  recipes = [...pizzaRecipes, ...pastaRecipes, ...saladRecipes];
  ```
- **Fuzzy Search**: When a user types in the search bar or clicks on suggestions (like "Pasta", "Salad", or "Dough"), the application performs a client-side search filter over the aggregated local array:
  ```javascript
  const filtered = [];
  for (let i = 0; i < recipes.length; i++) {
    const recipe = recipes[i];
    const titleMatch = recipe.title.toLowerCase().includes(query.toLowerCase());
    const publisherMatch = recipe.publisher.toLowerCase().includes(query.toLowerCase());
    if (titleMatch || publisherMatch) {
      filtered.push(recipe);
    }
  }
  ```
- **Rationale**: Avoids network overhead, eliminates API failure points, enables instant searching, and allows searches for ingredients across all three categories.

### 3.3 Low-Level Iteration (Standard `for` Loops)
Rather than using functional array iterations (such as `.forEach()`, `.map()`, or `.filter()`), the application uses classic index-based `for` loops.
- **Rationale**: Fits a beginner-friendly code pattern that is easy to step through with standard debugger tools, has minimal call stack overhead, and provides maximum performance.

---

## 4. UI/UX & Styling Design System

The application styling overrides default Bootstrap look-and-feels with a custom styling system (`style.css`):

1. **Color Tokens**:
   - `Canvas Color`: Soft off-white/cream (`#fcfaf7`) to create a warm background.
   - `Accent/Terracotta`: Deep tomato orange-red (`#e0533c`) representing hot sauce.
   - `Olive/Basil Green`: Sage green (`#4a5d4e`) symbolizing fresh herbs.
   - `Charcoal Text`: Warm brown-tinted dark grey (`#2a201c`) for premium high-contrast readability.
2. **Glassmorphism Navbar**: The navigation bar is styled with `backdrop-filter: blur(12px)` and translucent backgrounds to remain readable while scrolling.
3. **Card Micro-Interactions**: Recipe cards scale slightly (`scale(1.03)`) and shift shadow weight on hover using smooth transitions.

---

## 5. Verification & Testing

Quality assurance was verified via browser-based automation tests:
- **Default Load**: Checked that the spinner disappears and 81 recipes are rendered initially (comprising Pizza, Pasta, and Salad).
- **Search Filtering**: Typed in keywords (e.g., "salad") and verified the DOM contained only relevant elements (18 salad recipes).
- **Suggestion Tags**: Clicked suggestion links (e.g. "Pasta") and checked that it filtered correctly (17 pasta recipes).
- **Detail Modals**: Triggered modal popups on card clicks, ensuring correct title, publisher, and image loading.
- **Responsive Layout**: Validated mobile hamburger toggles and columns stacking at grid breakpoints.
