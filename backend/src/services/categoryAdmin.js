const createCategoryRecord = async (Model, data) => {
  const duplicate = await Model.findOne({ slug: data.slug });
  if (duplicate) throw Object.assign(new Error(`A category with slug '${data.slug}' already exists.`), { statusCode: 400 });
  const latest = await Model.find().sort({ displayOrder: -1 }).limit(1).select('displayOrder').lean();
  const nextOrder = Number(latest?.[0]?.displayOrder ?? 0) + 1;
  return Model.create({ ...data, displayOrder: data.displayOrder === undefined ? nextOrder : data.displayOrder, isActive: data.isActive !== false });
};
module.exports = { createCategoryRecord };
