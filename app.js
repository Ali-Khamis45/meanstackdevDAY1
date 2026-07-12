/**
 * Pizza Paradise Application Logic
 * Implements recipe fetching, rendering, dynamic search/filter, and modal detail views.
 */

// Application Constants
const API_BASE_URL = 'https://forkify-api.herokuapp.com/api/search';
const DEFAULT_QUERY = 'pizza';

// Application State
let recipes = [];
let bootstrapModal = null;

// DOM Elements
const loadingSpinner = document.getElementById('loading-spinner');
const errorAlert = document.getElementById('error-alert');
const errorMessage = document.getElementById('error-message');
const recipeGrid = document.getElementById('recipe-grid');
const recipeCountBadge = document.getElementById('recipe-count-badge');
const noResults = document.getElementById('no-results');
const searchedTermSpan = document.getElementById('searched-term');
const searchInput = document.getElementById('recipe-search-input');
const searchBtn = document.getElementById('search-btn');
const resetSearchBtn = document.getElementById('reset-search-btn');
const retryBtn = document.getElementById('retry-btn');
const suggestedSearchLinks = document.querySelectorAll('.suggested-search');

// Modal Elements
const modalRecipeImage = document.getElementById('modal-recipe-image');
const modalRecipePublisherBadge = document.getElementById('modal-recipe-publisher-badge');
const modalRecipeRank = document.getElementById('modal-recipe-rank');
const modalRecipeTitle = document.getElementById('recipeDetailModalLabel');
const modalRecipePublisher = document.getElementById('modal-recipe-publisher');
const modalRecipePublisherUrl = document.getElementById('modal-recipe-publisher-url');
const modalRecipeId = document.getElementById('modal-recipe-id');
const modalRecipeSourceUrl = document.getElementById('modal-recipe-source-url');

/**
 * Initialize application events and load default recipe data.
 */
document.addEventListener('DOMContentLoaded', () => {
  // Initialize Bootstrap modal instance
  bootstrapModal = new bootstrap.Modal(document.getElementById('recipeDetailModal'));
  
  // Load default pizza, pasta, and salad recipes
  fetchRecipes();

  // Setup Event Listeners
  setupEventListeners();
});

/**
 * Configure DOM event listeners.
 */
function setupEventListeners() {
  // Search button click
  searchBtn.addEventListener('click', handleSearch);

  // Search input "Enter" key press
  searchInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  });

  // Suggested searches clicks
  suggestedSearchLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const query = link.getAttribute('data-query');
      searchInput.value = query;
      filterRecipes(query);
      
      // Scroll to recipes section smoothly
      document.getElementById('recipes-section').scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Reset search button
  resetSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    filterRecipes('');
  });

  // Retry fetching button
  retryBtn.addEventListener('click', () => {
    fetchRecipes();
  });
}

/**
 * Single function to fetch recipes for a given dish name using fetch, async/await, and template literals (backticks/$)
 * @param {string} dishName The name of the dish (e.g. 'pizza', 'pasta', 'salad')
 */
async function getRecipe(dishName) {
  const response = await fetch(`${API_BASE_URL}?q=${dishName}`);
  const rawText = await response.text();
  const data = JSON.parse(rawText);
  return data.recipes || [];
}

/**
 * Fetches and aggregates recipes for Pizza, Pasta, and Salad on application load.
 */
async function fetchRecipes() {
  showLoading();
  hideError();
  hideNoResults();
  hideGrid();

  try {
    // Call the single getRecipe function for pizza, pasta, and salad to load all of them
    const pizzaRecipes = await getRecipe('pizza');
    const pastaRecipes = await getRecipe('pasta');
    const saladRecipes = await getRecipe('salad');
    
    // Combine all 3 recipe arrays
    recipes = [...pizzaRecipes, ...pastaRecipes, ...saladRecipes];
    
    // Filter and render the initial recipes list
    filterRecipes(searchInput.value.trim());
  } catch (error) {
    console.error('Error fetching recipes:', error);
    showError(error.message || 'Failed to connect to the Forkify server. Please try checking your internet connection.');
    updateRecipeCount(0);
  } finally {
    hideLoading();
  }
}

/**
 * Handles search input submission.
 */
function handleSearch() {
  const query = searchInput.value.trim();
  filterRecipes(query);
}

/**
 * Filter recipes locally based on search query.
 * @param {string} query Search query term
 */
function filterRecipes(query) {
  hideError();
  hideNoResults();

  if (!query) {
    renderRecipes(recipes);
    updateRecipeCount(recipes.length);
    showGrid();
    return;
  }

  const filtered = [];
  // Use a standard for loop to filter the recipes
  for (let i = 0; i < recipes.length; i++) {
    const recipe = recipes[i];
    const titleMatch = recipe.title.toLowerCase().includes(query.toLowerCase());
    const publisherMatch = recipe.publisher.toLowerCase().includes(query.toLowerCase());
    if (titleMatch || publisherMatch) {
      filtered.push(recipe);
    }
  }

  if (filtered.length === 0) {
    hideGrid();
    showNoResults(query);
    updateRecipeCount(0);
  } else {
    renderRecipes(filtered);
    updateRecipeCount(filtered.length);
    showGrid();
  }
}

/**
 * Dynamic HTML generation and rendering of recipes to the grid container.
 * @param {Array} recipeList Array of recipe objects
 */
function renderRecipes(recipeList) {
  recipeGrid.innerHTML = '';

  // Use a standard for loop to iterate through the recipe list
  for (let i = 0; i < recipeList.length; i++) {
    const recipe = recipeList[i];
    
    // Create card column
    const col = document.createElement('div');
    col.className = 'col animate-fade-in';

    // Round social rank to nearest integer
    const rank = Math.round(recipe.social_rank);
    
    // Create card element
    col.innerHTML = `
      <div class="recipe-card" data-id="${recipe.recipe_id}">
        <div class="card-img-wrapper">
          <img src="${recipe.image_url}" alt="${recipe.title}" onerror="this.src='pizza_hero.png'">
          <div class="card-badge">${recipe.publisher}</div>
          <div class="rank-pill">
            <i class="bi bi-star-fill text-warning me-1"></i> ${rank}/100
          </div>
        </div>
        <div class="card-body-custom">
          <h3 class="recipe-card-title">${escapeHTML(recipe.title)}</h3>
          <div class="publisher-name text-muted">
            <i class="bi bi-patch-check-fill me-2"></i> ${escapeHTML(recipe.publisher)}
          </div>
        </div>
        <div class="card-footer-custom">
          <span class="text-accent fw-bold small">ID: ${recipe.recipe_id}</span>
          <button class="btn btn-view-details">View Details</button>
        </div>
      </div>
    `;

    // Add click handler to open details
    col.querySelector('.recipe-card').addEventListener('click', () => {
      openRecipeDetails(recipe);
    });

    recipeGrid.appendChild(col);
  }
}

/**
 * Open details modal for selected recipe.
 * @param {Object} recipe Recipe object data
 */
function openRecipeDetails(recipe) {
  modalRecipeImage.src = recipe.image_url;
  modalRecipeImage.onerror = () => {
    modalRecipeImage.src = 'pizza_hero.png';
  };
  modalRecipePublisherBadge.textContent = recipe.publisher;
  modalRecipeRank.textContent = Math.round(recipe.social_rank);
  modalRecipeTitle.textContent = recipe.title;
  modalRecipePublisher.textContent = recipe.publisher;
  modalRecipePublisherUrl.href = recipe.publisher_url;
  modalRecipeId.textContent = recipe.recipe_id;
  modalRecipeSourceUrl.href = recipe.source_url;

  bootstrapModal.show();
}

/**
 * Helper to escape HTML characters preventing XSS injection.
 * @param {string} text Text to escape
 */
function escapeHTML(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}

// UI State Toggles

function showLoading() {
  loadingSpinner.classList.remove('d-none');
}

function hideLoading() {
  loadingSpinner.classList.add('d-none');
}

function showError(msg) {
  errorMessage.textContent = msg;
  errorAlert.classList.remove('d-none');
}

function hideError() {
  errorAlert.classList.add('d-none');
}

function showNoResults(query) {
  searchedTermSpan.textContent = query;
  noResults.classList.remove('d-none');
}

function hideNoResults() {
  noResults.classList.add('d-none');
}

function showGrid() {
  recipeGrid.classList.remove('d-none');
}

function hideGrid() {
  recipeGrid.classList.add('d-none');
}

function updateRecipeCount(count) {
  recipeCountBadge.textContent = `${count} ${count === 1 ? 'Recipe' : 'Recipes'} Available`;
}
