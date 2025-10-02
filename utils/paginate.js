/**
 * Reusable pagination helper
 * @param {Object} model - Mongoose model
 * @param {Object} query - Mongoose query filter
 * @param {Object} value - Validated params (from Joi or any validator)
 * @param {Object} populate - Populate config for mongoose-paginate-v2
 * @param {String} select - Fields to exclude/include
 * @param {Object} sort - Sort options
 */
const paginateData = async (model, query, value, populate, select, sort) => {
  let result;

  if (value.pagination === "none") {
    const data = await model
      .find(query)
      .populate(populate)
      .select(select)
      .sort(sort);

    result = {
      docs: data,
    };
  } else {
    const options = {
      page: value.page,
      limit: value.per_page,
      populate,
      select,
      sort,
    };

    result = await model.paginate(query, options);
  }

  return {
    data: result.docs,
    total: result.totalDocs,
    per_page: result.limit,
    current_page: result.page,
    last_page: result.totalPages,
    hasNextPage: result.hasNextPage,
    hasPrevPage: result.hasPrevPage,
  };
};

module.exports = paginateData;
