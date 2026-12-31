import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface KategoriAttributes {
  id: number;
  ad: string;
  aciklama: string | null;
  created_at?: Date;
  updated_at?: Date;
}

type KategoriCreationAttributes = Optional<KategoriAttributes, 'id' | 'aciklama'>;

export class Kategori
  extends Model<KategoriAttributes, KategoriCreationAttributes>
  implements KategoriAttributes
{
  declare id: number;
  declare ad: string;
  declare aciklama: string | null;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
}

Kategori.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    ad: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: { msg: 'Kategori adı boş olamaz.' },
      },
    },
    aciklama: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 't_kategoriler',
    underscored: true,
    timestamps: true,
  }
);