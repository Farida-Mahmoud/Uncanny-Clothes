// Build Mongo filter, sort, select, and pagination options from request query
function buildProductFilter(q = {}) {
  const filter = {};

  // Category / subcategory
  if (q.category) filter.category = q.category;
  if (q.subcategory) filter.subcategory = q.subcategory;

  // Text search on title or description
  if (q.search) {
    const regex = new RegExp(String(q.search), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  // Price range
  if (q.minPrice || q.maxPrice) {
    filter.price = {};
    if (q.minPrice) filter.price.$gte = Number(q.minPrice);
    if (q.maxPrice) filter.price.$lte = Number(q.maxPrice);
  }

  // In stock only
  if (q.inStock === 'true') {
    filter.stock = { $gt: 0 };
  }

  // Active flag
  if (typeof q.isActive !== 'undefined') {
    filter.isActive = String(q.isActive) === 'true';
  }

  // SKU exact match
  if (q.sku) filter.sku = q.sku;

  // Sizes / colors (comma separated)
  if (q.sizes) {
    const sizes = String(q.sizes).split(',').map(s => s.trim()).filter(Boolean);
    if (sizes.length) filter['sizes.name'] = { $in: sizes };
  }
  if (q.colors) {
    const colors = String(q.colors).split(',').map(s => s.trim()).filter(Boolean);
    if (colors.length) {
      filter.$or = filter.$or || [];
      filter.$or.push({ 'colors.name': { $in: colors } });
      filter.$or.push({ 'colors.code': { $in: colors } });
    }
  }

  // Created date range
  if (q.createdAfter || q.createdBefore) {
    filter.createdAt = {};
    if (q.createdAfter) filter.createdAt.$gte = new Date(q.createdAfter);
    if (q.createdBefore) filter.createdAt.$lte = new Date(q.createdBefore);
  }

  return filter;
}

function buildSort(sortParam) {
  if (!sortParam) return { createdAt: -1 };
  // Example: sort=price,-createdAt
  const fields = String(sortParam).split(',').map(s => s.trim()).filter(Boolean);
  if (!fields.length) return { createdAt: -1 };
  const sort = {};
  for (const f of fields) {
    if (f.startsWith('-')) sort[f.substring(1)] = -1;
    else sort[f] = 1;
  }
  return sort;
}

function buildSelect(fieldsParam) {
  if (!fieldsParam) return null;
  // Example: fields=title,price,images
  return String(fieldsParam).split(',').map(s => s.trim()).filter(Boolean).join(' ');
}

function buildPagination(q = {}) {
  const page = Math.max(parseInt(q.page || '1', 10), 1);
  const limit = Math.max(parseInt(q.limit || '10', 10), 1);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

module.exports = {
  buildProductFilter,
  buildSort,
  buildSelect,
  buildPagination,
};
