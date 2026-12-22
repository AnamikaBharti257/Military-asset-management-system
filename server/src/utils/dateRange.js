export const buildDateFilter = (from, to) => {
  const filter = {};
  if (from) filter.gte = new Date(from);
  if (to) {
    const end = new Date(to);
    end.setUTCHours(23, 59, 59, 999); 
    filter.lte = end;
  }
  return Object.keys(filter).length ? filter : undefined;
};