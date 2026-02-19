import axios from 'axios';
import { getConfig } from './config.js';

const BASE_URL = 'https://www.klarna.com/us/shopping/public/openai/v0';

/**
 * Make an authenticated API request
 */
async function apiRequest(method, endpoint, data = null, params = null) {
  const apiKey = getConfig('apiKey');
  const region = getConfig('region') || 'us';

  if (!apiKey) {
    throw new Error('API key not configured. Run: klarnacomopenai config set --api-key <key>');
  }

  const config = {
    method,
    url: `${BASE_URL}${endpoint}`,
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    }
  };

  if (params) config.params = params;
  if (data) config.data = data;

  try {
    const response = await axios(config);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
}

function handleApiError(error) {
  if (error.response) {
    const status = error.response.status;
    const data = error.response.data;

    if (status === 401) {
      throw new Error('Authentication failed. Check your API key.');
    } else if (status === 403) {
      throw new Error('Access forbidden. Check your API permissions.');
    } else if (status === 404) {
      throw new Error('Resource not found.');
    } else if (status === 429) {
      throw new Error('Rate limit exceeded. Please wait before retrying.');
    } else {
      const message = data?.message || data?.error || JSON.stringify(data);
      throw new Error(`API Error (${status}): ${message}`);
    }
  } else if (error.request) {
    throw new Error('No response from Klarna API. Check your internet connection.');
  } else {
    throw error;
  }
}

// ============================================================
// PRODUCTS
// ============================================================

export async function searchProducts({ query, size = 10, min_price, max_price } = {}) {
  const params = {};
  if (query) params.q = query;
  if (size) params.size = size;
  if (min_price) params.min_price = min_price;
  if (max_price) params.max_price = max_price;

  const data = await apiRequest('GET', '/products', null, params);
  return data.products || [];
}

export async function getProduct(productId) {
  const data = await apiRequest('GET', `/products/${productId}`);
  return data;
}

export async function listCategories() {
  const data = await apiRequest('GET', '/categories');
  return data.categories || [];
}

// ============================================================
// SHOPPING
// ============================================================

export async function getShoppingSession(sessionId) {
  const data = await apiRequest('GET', `/shopping-sessions/${sessionId}`);
  return data;
}

export async function createShoppingSession({ products, locale = 'en-US' } = {}) {
  const body = {
    products: products || [],
    locale
  };

  const data = await apiRequest('POST', '/shopping-sessions', body);
  return data;
}

export async function addToCart(sessionId, { product_id, quantity = 1 } = {}) {
  const body = {
    product_id,
    quantity
  };

  const data = await apiRequest('POST', `/shopping-sessions/${sessionId}/cart`, body);
  return data;
}

// ============================================================
// RECOMMENDATIONS
// ============================================================

export async function getRecommendations({ product_ids, limit = 5 } = {}) {
  const params = {};
  if (product_ids) params.product_ids = product_ids.join(',');
  if (limit) params.limit = limit;

  const data = await apiRequest('GET', '/recommendations', null, params);
  return data.recommendations || [];
}

export async function getTrendingProducts({ category, limit = 10 } = {}) {
  const params = {};
  if (category) params.category = category;
  if (limit) params.limit = limit;

  const data = await apiRequest('GET', '/trending', null, params);
  return data.products || [];
}

export async function getSimilarProducts(productId, { limit = 5 } = {}) {
  const params = { limit };

  const data = await apiRequest('GET', `/products/${productId}/similar`, null, params);
  return data.products || [];
}
