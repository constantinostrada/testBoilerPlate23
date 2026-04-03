/**
 * In-memory database for inventory items.
 * Replace this with a real database (e.g., PostgreSQL, MongoDB) in production.
 *
 * Each item has the shape:
 * {
 *   id: string,
 *   name: string,
 *   quantity: number,
 *   price: number,
 *   isArchived: boolean,
 *   createdAt: string (ISO 8601),
 *   updatedAt: string (ISO 8601),
 * }
 */

let items = [
  {
    id: '1',
    name: 'Widget A',
    quantity: 100,
    price: 9.99,
    isArchived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Gadget B',
    quantity: 50,
    price: 24.99,
    isArchived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

let nextId = 3;

/**
 * Returns all items, optionally including archived ones.
 * @param {boolean} includeArchived
 * @returns {Array}
 */
function getItems(includeArchived = false) {
  if (includeArchived) {
    return [...items];
  }
  return items.filter((item) => item.isArchived === false);
}

/**
 * Returns a single item by id regardless of archived status.
 * @param {string} id
 * @returns {object|undefined}
 */
function getItemById(id) {
  return items.find((item) => item.id === id);
}

/**
 * Creates a new item.
 * @param {object} data
 * @returns {object} the created item
 */
function createItem(data) {
  const now = new Date().toISOString();
  const item = {
    id: String(nextId++),
    name: data.name,
    quantity: data.quantity ?? 0,
    price: data.price ?? 0,
    isArchived: false,
    createdAt: now,
    updatedAt: now,
  };
  items.push(item);
  return item;
}

/**
 * Archives (soft-deletes) an item by setting isArchived = true.
 * If the item does not exist, returns null.
 * If the item is already archived, returns it unchanged (idempotent).
 * @param {string} id
 * @returns {object|null} the updated item, or null if not found
 */
function archiveItem(id) {
  const item = getItemById(id);
  if (!item) {
    return null;
  }
  item.isArchived = true;
  item.updatedAt = new Date().toISOString();
  return item;
}

module.exports = { getItems, getItemById, createItem, archiveItem };
