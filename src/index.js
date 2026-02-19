import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { getConfig, setConfig, isConfigured } from './config.js';
import {
  searchProducts,
  getProduct,
  listCategories,
  getShoppingSession,
  createShoppingSession,
  addToCart,
  getRecommendations,
  getTrendingProducts,
  getSimilarProducts
} from './api.js';

const program = new Command();

// ============================================================
// Helpers
// ============================================================

function printSuccess(message) {
  console.log(chalk.green('✓') + ' ' + message);
}

function printError(message) {
  console.error(chalk.red('✗') + ' ' + message);
}

function printTable(data, columns) {
  if (!data || data.length === 0) {
    console.log(chalk.yellow('No results found.'));
    return;
  }

  // Calculate column widths
  const widths = {};
  columns.forEach(col => {
    widths[col.key] = col.label.length;
    data.forEach(row => {
      const val = String(col.format ? col.format(row[col.key], row) : (row[col.key] ?? ''));
      if (val.length > widths[col.key]) widths[col.key] = val.length;
    });
    // Cap column width at 40
    widths[col.key] = Math.min(widths[col.key], 40);
  });

  // Header
  const header = columns.map(col => col.label.padEnd(widths[col.key])).join('  ');
  console.log(chalk.bold(chalk.cyan(header)));
  console.log(chalk.dim('─'.repeat(header.length)));

  // Rows
  data.forEach(row => {
    const line = columns.map(col => {
      const val = String(col.format ? col.format(row[col.key], row) : (row[col.key] ?? ''));
      return val.substring(0, widths[col.key]).padEnd(widths[col.key]);
    }).join('  ');
    console.log(line);
  });

  console.log(chalk.dim(`\n${data.length} result(s)`));
}

function printJson(data) {
  console.log(JSON.stringify(data, null, 2));
}

async function withSpinner(message, fn) {
  const spinner = ora(message).start();
  try {
    const result = await fn();
    spinner.stop();
    return result;
  } catch (error) {
    spinner.stop();
    throw error;
  }
}

function requireAuth() {
  if (!isConfigured()) {
    printError('Klarna API key not configured.');
    console.log('\nRun the following to configure:');
    console.log(chalk.cyan('  klarnacomopenai config set --api-key <key>'));
    process.exit(1);
  }
}

// ============================================================
// Program metadata
// ============================================================

program
  .name('klarnacomopenai')
  .description(chalk.bold('Klarna OpenAI CLI') + ' - Shopping and product search from your terminal')
  .version('1.0.0');

// ============================================================
// CONFIG
// ============================================================

const configCmd = program.command('config').description('Manage CLI configuration');

configCmd
  .command('set')
  .description('Set configuration values')
  .option('--api-key <key>', 'Klarna API Key')
  .option('--region <region>', 'Region (us, eu, etc.)', 'us')
  .action((options) => {
    if (options.apiKey) {
      setConfig('apiKey', options.apiKey);
      printSuccess(`API Key set`);
    }
    if (options.region) {
      setConfig('region', options.region);
      printSuccess(`Region set to: ${options.region}`);
    }
    if (!options.apiKey && !options.region) {
      printError('No options provided. Use --api-key or --region');
    }
  });

configCmd
  .command('show')
  .description('Show current configuration')
  .action(() => {
    const apiKey = getConfig('apiKey');
    const region = getConfig('region');

    console.log(chalk.bold('\nKlarna OpenAI CLI Configuration\n'));
    console.log('API Key: ', apiKey ? chalk.green('*'.repeat(8)) : chalk.red('not set'));
    console.log('Region:  ', region ? chalk.green(region) : chalk.yellow('not set'));
    console.log('');
  });

// ============================================================
// PRODUCTS
// ============================================================

const productsCmd = program.command('products').description('Manage products');

productsCmd
  .command('search')
  .description('Search for products')
  .option('-q, --query <query>', 'Search query')
  .option('--size <n>', 'Number of results', '10')
  .option('--min-price <price>', 'Minimum price')
  .option('--max-price <price>', 'Maximum price')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const products = await withSpinner('Searching products...', () =>
        searchProducts({
          query: options.query,
          size: parseInt(options.size),
          min_price: options.minPrice,
          max_price: options.maxPrice
        })
      );

      if (options.json) {
        printJson(products);
        return;
      }

      printTable(products, [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name', format: (v) => v?.substring(0, 40) || '' },
        { key: 'price', label: 'Price', format: (v) => v ? `$${v}` : '' },
        { key: 'currency', label: 'Currency' },
        { key: 'brand', label: 'Brand' },
        { key: 'category', label: 'Category' }
      ]);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

productsCmd
  .command('get <product-id>')
  .description('Get product details')
  .option('--json', 'Output as JSON')
  .action(async (productId, options) => {
    requireAuth();
    try {
      const product = await withSpinner('Fetching product...', () => getProduct(productId));

      if (options.json) {
        printJson(product);
        return;
      }

      console.log(chalk.bold('\nProduct Details\n'));
      console.log('ID:          ', chalk.cyan(product.id || 'N/A'));
      console.log('Name:        ', chalk.bold(product.name || 'N/A'));
      console.log('Description: ', product.description || 'N/A');
      console.log('Price:       ', product.price ? `$${product.price}` : 'N/A');
      console.log('Currency:    ', product.currency || 'N/A');
      console.log('Brand:       ', product.brand || 'N/A');
      console.log('Category:    ', product.category || 'N/A');
      console.log('In Stock:    ', product.in_stock ? chalk.green('Yes') : chalk.red('No'));
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

productsCmd
  .command('categories')
  .description('List product categories')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const categories = await withSpinner('Fetching categories...', () => listCategories());

      if (options.json) {
        printJson(categories);
        return;
      }

      printTable(categories, [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name' },
        { key: 'count', label: 'Products', format: (v) => v?.toString() || '0' }
      ]);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// SHOPPING
// ============================================================

const shoppingCmd = program.command('shopping').description('Manage shopping sessions');

shoppingCmd
  .command('session <session-id>')
  .description('Get shopping session details')
  .option('--json', 'Output as JSON')
  .action(async (sessionId, options) => {
    requireAuth();
    try {
      const session = await withSpinner('Fetching session...', () => getShoppingSession(sessionId));

      if (options.json) {
        printJson(session);
        return;
      }

      console.log(chalk.bold('\nShopping Session\n'));
      console.log('Session ID: ', chalk.cyan(session.id || sessionId));
      console.log('Locale:     ', session.locale || 'N/A');
      console.log('Products:   ', session.products?.length || 0);
      console.log('Total:      ', session.total ? `$${session.total}` : 'N/A');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

shoppingCmd
  .command('create')
  .description('Create a new shopping session')
  .option('--locale <locale>', 'Locale (e.g., en-US)', 'en-US')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const session = await withSpinner('Creating session...', () =>
        createShoppingSession({ locale: options.locale })
      );

      if (options.json) {
        printJson(session);
        return;
      }

      printSuccess(`Shopping session created: ${chalk.bold(session.id || 'N/A')}`);
      console.log('Locale: ', session.locale || 'N/A');
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

shoppingCmd
  .command('add-to-cart <session-id>')
  .description('Add product to cart')
  .requiredOption('-p, --product <id>', 'Product ID')
  .option('-q, --quantity <n>', 'Quantity', '1')
  .option('--json', 'Output as JSON')
  .action(async (sessionId, options) => {
    requireAuth();
    try {
      const cart = await withSpinner('Adding to cart...', () =>
        addToCart(sessionId, {
          product_id: options.product,
          quantity: parseInt(options.quantity)
        })
      );

      if (options.json) {
        printJson(cart);
        return;
      }

      printSuccess('Product added to cart');
      console.log('Session ID: ', sessionId);
      console.log('Items:      ', cart.items?.length || 0);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// RECOMMENDATIONS
// ============================================================

const recommendationsCmd = program.command('recommendations').description('Get product recommendations');

recommendationsCmd
  .command('get')
  .description('Get product recommendations')
  .option('--product-ids <ids>', 'Comma-separated product IDs')
  .option('--limit <n>', 'Number of recommendations', '5')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const productIds = options.productIds ? options.productIds.split(',') : [];
      const recommendations = await withSpinner('Fetching recommendations...', () =>
        getRecommendations({
          product_ids: productIds,
          limit: parseInt(options.limit)
        })
      );

      if (options.json) {
        printJson(recommendations);
        return;
      }

      printTable(recommendations, [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name', format: (v) => v?.substring(0, 40) || '' },
        { key: 'price', label: 'Price', format: (v) => v ? `$${v}` : '' },
        { key: 'score', label: 'Score', format: (v) => v?.toFixed(2) || '' }
      ]);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

recommendationsCmd
  .command('trending')
  .description('Get trending products')
  .option('--category <category>', 'Filter by category')
  .option('--limit <n>', 'Number of products', '10')
  .option('--json', 'Output as JSON')
  .action(async (options) => {
    requireAuth();
    try {
      const products = await withSpinner('Fetching trending products...', () =>
        getTrendingProducts({
          category: options.category,
          limit: parseInt(options.limit)
        })
      );

      if (options.json) {
        printJson(products);
        return;
      }

      printTable(products, [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name', format: (v) => v?.substring(0, 40) || '' },
        { key: 'price', label: 'Price', format: (v) => v ? `$${v}` : '' },
        { key: 'category', label: 'Category' }
      ]);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

recommendationsCmd
  .command('similar <product-id>')
  .description('Get similar products')
  .option('--limit <n>', 'Number of products', '5')
  .option('--json', 'Output as JSON')
  .action(async (productId, options) => {
    requireAuth();
    try {
      const products = await withSpinner('Fetching similar products...', () =>
        getSimilarProducts(productId, { limit: parseInt(options.limit) })
      );

      if (options.json) {
        printJson(products);
        return;
      }

      printTable(products, [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name', format: (v) => v?.substring(0, 40) || '' },
        { key: 'price', label: 'Price', format: (v) => v ? `$${v}` : '' },
        { key: 'similarity', label: 'Similarity', format: (v) => v?.toFixed(2) || '' }
      ]);
    } catch (error) {
      printError(error.message);
      process.exit(1);
    }
  });

// ============================================================
// Parse
// ============================================================

program.parse(process.argv);

if (process.argv.length <= 2) {
  program.help();
}
