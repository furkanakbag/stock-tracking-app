import { Kategori } from './Kategori';
import { Urun } from './Urun';
import { StokHareketi } from './StokHareketi';

Kategori.hasMany(Urun, {
  foreignKey: 'kategori_id',
  as: 'urunler',
  onDelete: 'RESTRICT',
});

Urun.belongsTo(Kategori, {
  foreignKey: 'kategori_id',
  as: 'kategori',
});

Urun.hasMany(StokHareketi, {
  foreignKey: 'urun_id',
  as: 'hareketler',
  onDelete: 'RESTRICT',
});

StokHareketi.belongsTo(Urun, {
  foreignKey: 'urun_id',
  as: 'urun',
});

export { Kategori, Urun, StokHareketi };