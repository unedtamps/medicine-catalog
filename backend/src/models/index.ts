import sequelize from '../config/database';
import Obat from './Obat';
import RiwayatStok from './RiwayatStok';

Obat.hasMany(RiwayatStok, {
  foreignKey: 'obat_id',
  as: 'riwayat_stok',
  onDelete: 'CASCADE',
});

RiwayatStok.belongsTo(Obat, {
  foreignKey: 'obat_id',
  as: 'obat',
});

export { sequelize, Obat, RiwayatStok };
