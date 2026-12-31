import { Category } from './Category';
import { Product } from './Product';
import { StockMovement } from './StockMovement';

Category.hasMany(Product, {
  foreignKey: 'category_id',
  as: 'products',
  onDelete: 'RESTRICT',
});

Product.belongsTo(Category, {
  foreignKey: 'category_id',
  as: 'category',
});

Product.hasMany(StockMovement, {
  foreignKey: 'product_id',
  as: 'movements',
  onDelete: 'RESTRICT',
});

StockMovement.belongsTo(Product, {
  foreignKey: 'product_id',
  as: 'product',
});

export { Category, Product, StockMovement };
