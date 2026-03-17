export const paginate = ({ query, page = 1, limit = 20, sort = '-createdAt' }) => {
  const pageNumber = Number(page) || 1;
  const pageSize = Math.min(Number(limit) || 20, 100);
  const skip = (pageNumber - 1) * pageSize;

  return {
    skip,
    limit: pageSize,
    sort,
    page: pageNumber,
    pageSize,
  };
};
