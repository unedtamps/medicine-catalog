import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export type TipeMutasi = 'MASUK' | 'KELUAR';

export interface RiwayatStokAttributes {
  id: number;
  obat_id: number;
  tipe: TipeMutasi;
  jumlah: number;
  stok_sebelum: number;
  stok_sesudah: number;
  no_batch: string | null;
  tanggal_kedaluwarsa: string | null;
  catatan: string | null;
  petugas: string;
  created_at?: Date;
}

export type RiwayatStokCreationAttributes = Optional<
  RiwayatStokAttributes,
  'id' | 'no_batch' | 'tanggal_kedaluwarsa' | 'catatan' | 'petugas' | 'created_at'
>;

class RiwayatStok
  extends Model<RiwayatStokAttributes, RiwayatStokCreationAttributes>
  implements RiwayatStokAttributes
{
  declare id: number;
  declare obat_id: number;
  declare tipe: TipeMutasi;
  declare jumlah: number;
  declare stok_sebelum: number;
  declare stok_sesudah: number;
  declare no_batch: string | null;
  declare tanggal_kedaluwarsa: string | null;
  declare catatan: string | null;
  declare petugas: string;
  declare readonly created_at: Date;
}

RiwayatStok.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    obat_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    tipe: {
      type: DataTypes.ENUM('MASUK', 'KELUAR'),
      allowNull: false,
    },
    jumlah: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1 },
    },
    stok_sebelum: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    stok_sesudah: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    no_batch: {
      type: DataTypes.STRING(120),
      allowNull: true,
    },
    tanggal_kedaluwarsa: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    catatan: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    petugas: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: 'Petugas Farmasi',
    },
  },
  {
    sequelize,
    tableName: 'riwayat_stok',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
    indexes: [
      { fields: ['obat_id'] },
      { fields: ['tipe'] },
      { fields: ['created_at'] },
    ],
  }
);

export default RiwayatStok;
