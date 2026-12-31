import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import type { HareketTipi } from '../types';

export type { HareketTipi };

interface StokHareketiAttributes {
  id: number;
  urun_id: number;
  hareket_tipi: HareketTipi;
  miktar: number;
  aciklama: string | null;
  created_at?: Date;
}

type StokHareketiCreationAttributes = Optional<StokHareketiAttributes, 'id' | 'aciklama'>;

export class StokHareketi
  extends Model<StokHareketiAttributes, StokHareketiCreationAttributes>
  implements StokHareketiAttributes
{
  declare id: number;
  declare urun_id: number;
  declare hareket_tipi: HareketTipi;
  declare miktar: number;
  declare aciklama: string | null;
  declare readonly created_at: Date;
}
StokHareketi.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    urun_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 't_urunler',
        key: 'id',
      },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE',
    },
    hareket_tipi: {
      type: DataTypes.ENUM('GIRIS', 'CIKIS'),
      allowNull: false,
      validate: {
        isIn: {
          args: [['GIRIS', 'CIKIS']],
          msg: 'Hareket tipi GIRIS veya CIKIS olmalıdır.',
        },
      },
    },
    miktar: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: { args: [1], msg: 'Miktar pozitif bir tam sayı olmalıdır.' },
      },
    },
    aciklama: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 't_stok_hareketleri',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
  }
);