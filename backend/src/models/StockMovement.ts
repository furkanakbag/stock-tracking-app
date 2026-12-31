import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import type { MovementType } from '../types';

export type { MovementType };

interface StockMovementAttributes {
  id: number;
  product_id: number;
  movement_type: MovementType;
  quantity: number;
  description: string | null;
  created_at?: Date;
}

type StockMovementCreationAttributes = Optional<StockMovementAttributes, 'id' | 'description'>;

export class StockMovement
  extends Model<StockMovementAttributes, StockMovementCreationAttributes>
  implements StockMovementAttributes
{
  declare id: number;
  declare product_id: number;
  declare movement_type: MovementType;
  declare quantity: number;
  declare description: string | null;
  declare readonly created_at: Date;
}
StockMovement.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 't_products',
        key: 'id',
      },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    },
    movement_type: {
      type: DataTypes.ENUM('IN', 'OUT'),
      allowNull: false,
      validate: {
        isIn: {
          args: [['IN', 'OUT']],
          msg: 'Hareket tipi Giriş veya Çıkış olmalıdır.',
        },
      },
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: { args: [1], msg: 'Miktar pozitif bir tam sayı olmalıdır.' },
      },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 't_stock_movements',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
  }
);
