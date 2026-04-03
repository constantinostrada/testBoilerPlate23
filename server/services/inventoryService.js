const { inventoryData } = require('../data/inventoryData');

/**
 * Retrieves a paginated, filtered list of inventory items.
 *
 * @param {Object} filters - Filter options
 * @param {string} filters.search - Search term for name (case-insensitive)
 * @param {string} filters.category - Category filter
 * @param {string} filters.status - Status filter
 * @param {boolean} filters.includeArchived - Whether to include archived items
 * @param {number} page - Current page number (1-based)
 * @param {number} limit - Number of items per page
 * @returns {Object} Paginated result with data and metadata
 */
function getInventory(filters, page, limit) {
  const { search, category, status, includeArchived } = filters;

  let items = [...inventoryData];

  // Filter archived items
  if (!includeArchived) {
    items = items.filter((item) => item.isArchived === false);
  }

  // Filter by search term (case-insensitive match on name)
  if (search) {
    const searchLower = search.toLowerCase();
    items = items.filter((item) =>
      item.name.toLowerCase().includes(searchLower)
    );
  }

  // Filter by category (case-insensitive exact match)
  if (category) {
    const categoryLower = category.toLowerCase();
    items = items.filter(
      (item) => item.category.toLowerCase() === categoryLower
    );
  }

  // Filter by status (case-insensitive exact match)
  if (status) {
    const statusLower = status.toLowerCase();
    items = items.filter(
      (item) => item.status.toLowerCase() === statusLower
    );
  }

  const total = items.length;
  const totalPages = Math.ceil(total / limit);
  const offset = (page - 1) * limit;
  const paginatedItems = items.slice(offset, offset + limit);

  return {
    data: paginatedItems,
    pagination: {
      total,
      page,
      limit,
      totalPages,
    },
  };
}

module.exports = { getInventory };
