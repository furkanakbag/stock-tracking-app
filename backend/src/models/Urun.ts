import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface UrunAttributes {
  id: number;
  sku: string;
  ad: string;
  kategori_id: number;
  kritik_esik: number;
  aktif: boolean;
  created_at?: Date;
  updated_at?: Date;
}

type UrunCreationAttributes = Optional<UrunAttributes, 'id' | 'kritik_esik' | 'aktif'>;

export class Urun
  extends Model<UrunAttributes, UrunCreationAttributes>
  implements UrunAttributes
{
  declare id: number;
  declare sku: string;
  declare ad: string;
  declare kategori_id: number;
  declare kritik_esik: number;
  declare aktif: boolean;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
}

Urun.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    sku: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: { msg: 'SKU kodu boş olamaz.' },
      },
    },
    ad: {
      type: DataTypes.STRING(150),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Ürün adı boş olamaz.' },
      },
    },
    kategori_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 't_kategoriler',
        key: 'id',
      },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    },
    kritik_esik: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 5,
      validate: {
        min: { args: [0], msg: 'Kritik stok eşiği 0 veya daha büyük olmalıdır.' },
      },
    },
    aktif: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    sequelize,
    tableName: 't_urunler',
    underscored: true,
    timestamps: true,
  }
);