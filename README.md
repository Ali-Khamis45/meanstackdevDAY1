# Pizza Paradise 🍕✨

A premium, highly-aesthetic, responsive pizza recipe finder web application built using **Bootstrap 5**, **Vanilla HTML/CSS**, and **Vanilla JavaScript**. The application pulls live data from the **Forkify API** and presents it with an artisanal, modern Italian pizzeria visual style.

---

## 📸 Screenshots & Project Walkthrough

Here is a step-by-step tour of the application, verified and recorded in action:

### 1. Main Landing & Pizza Grid
On page load, the app triggers an asynchronous `fetch()` query to load default pizza recipes. The cards render with smooth animations, custom shadows, and dynamic tags showing the recipe's social popularity rank and publisher.
![Main Pizza Grid](assets/initial_page_load.png)

### 2. Live Client-Side Search Filtering
Users can search for any ingredient or keyword (e.g., "dough"). The app executes a highly optimized standard `for` loop to filter results on-the-fly, displaying matches instantly without requesting the API again (preventing API 400 Bad Request errors for custom searches).
![Searching for Dough](assets/search_results_dough.png)

### 3. Interactive Recipe Details Modal
Clicking on any pizza card pops up a details modal containing a hero image, social rank badge, publisher name, recipe ID, and direct action buttons to view full instructions or visit the publisher's site.
![Details Modal](assets/recipe_details_modal.png)

---

## 🛠️ Tech Stack & Architecture

- **Structure**: Semantic HTML5 & Bootstrap 5
- **Style System**: Custom CSS variables for an artisanal theme (Warm Terracotta red `#e0533c`, Olive/Basil Green `#4a5d4e`, Cream `#fcfaf7`, and Charcoal text `#2a201c`). Styled with glassmorphism overlays and scale-lift micro-interactions.
- **Fonts**: Google Fonts (`Outfit` for crisp modern sans-serif body, `Playfair Display` for elegant serif headings).
- **Icons**: Bootstrap Icons CDN.
- **Logic**: Vanilla ES6 JavaScript (No bulky libraries, keeping code structure readable for beginners).
- **Backend API**: Forkify Recipe API (`https://forkify-api.herokuapp.com/api/search?q=pizza`).

---

## 📝 Technical Report & Design Decisions

### 1. Asynchronous Fetch & Manual Parsing
Instead of using automated parsing shortcuts, the fetch logic utilizes standard ES6 `async`/`await` primitives to query the remote API. The response stream is read as raw text and manually parsed using `JSON.parse`:
```javascript
const response = await fetch(`${API_BASE_URL}?q=${encodeURIComponent(query)}`);
const rawText = await response.text();
const data = JSON.parse(rawText);
```
This gives developers exact control over the response stream and error handling.

### 2. Standard `for` Loops for Data Processing
To keep execution efficient and beginner-friendly, all iteration is processed using standard `for` loops rather than high-level array methods (like `.map()` or `.forEach()`):
- **Filtering**: Iterates over the cached `recipes` list checking title and publisher matches.
- **Rendering**: Iterates over the matching list, dynamically constructing columns and appending them to the DOM.
```javascript
for (let i = 0; i < recipeList.length; i++) {
  const recipe = recipeList[i];
  // construct elements...
}
```

### 3. Client-Side Search Protection
The Forkify API strictly limits searches to a predefined list of tags, returning a `400 Bad Request` for custom search inputs (such as "pepperoni", "dough", or "fruit"). To resolve this, **Pizza Paradise** pulls the main pizza collection on startup and filters search terms locally in JavaScript. This allows users to find *any* keyword instantly and avoids API call overheads.

---

## 📂 Project Structure

```bash
meanstackdevDAY1/
├── assets/                       # Image assets & verification screenshots
│   ├── initial_page_load.png
│   ├── search_results_dough.png
│   ├── recipe_details_modal.png
│   └── pizza_syntax_verify.webp  # Browser verification session recording
├── index.html                    # Main web layout & UI components
├── style.css                     # Custom design layout & stylesheets
├── app.js                        # App state, API fetch, and search logic
├── pizza_hero.png                # Custom generated high-res hero banner image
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
