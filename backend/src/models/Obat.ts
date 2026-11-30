import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface ObatAttributes {
  id: number;
  nama_obat: string;
  nama_generik: string;
  bentuk_sediaan: string;
  rute: string;
  kekuatan: string;
  kemasan: string;
  stok: number;
  stok_minimum: number;
  kategori_terapi: string;
  harga: number;
  supplier: string | null;
  no_batch: string | null;
  tanggal_kedaluwarsa: string | null;
  lokasi_rak: string | null;
  keterangan: string | null;
  created_at?: Date;
  updated_at?: Date;
}

export type ObatCreationAttributes = Optional<
  ObatAttributes,
  | 'id'
  | 'stok_minimum'
  | 'kategori_terapi'
  | 'harga'
  | 'supplier'
  | 'no_batch'
  | 'tanggal_kedaluwarsa'
  | 'lokasi_rak'
  | 'keterangan'
  | 'created_at'
  | 'updated_at'
>;

class Obat
  extends Model<ObatAttributes, ObatCreationAttributes>
  implements ObatAttributes
{
  declare id: number;
  declare nama_obat: string;
  declare nama_generik: string;
  declare bentuk_sediaan: string;
  declare rute: string;
  declare kekuatan: string;
  declare kemasan: string;
  declare stok: number;
  declare stok_minimum: number;
  declare kategori_terapi: string;
  declare harga: number;
  declare supplier: string | null;
  declare no_batch: string | null;
  declare tanggal_kedaluwarsa: string | null;
  declare lokasi_rak: string | null;
  declare keterangan: string | null;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
}

Obat.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nama_obat: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    nama_generik: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    bentuk_sediaan: {
      type: DataTypes.STRING(80),
      allowNull: false,
    },
    rute: {
      type: DataTypes.STRING(80),
      allowNull: false,
    },
    kekuatan: {
      type: DataTypes.STRING(80),
      allowNull: false,
    },
    kemasan: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    stok: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
    stok_minimum: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 15,
      validate: { min: 0 },
    },
    kategori_terapi: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: 'Umum',
    },
    harga: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
    supplier: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    no_batch: {
      type: DataTypes.STRING(60),
      allowNull: true,
    },
    tanggal_kedaluwarsa: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    lokasi_rak: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    keterangan: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'obat',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      { fields: ['nama_obat'] },
      { fields: ['nama_generik'] },
      { fields: ['bentuk_sediaan'] },
      { fields: ['rute'] },
      { fields: ['kategori_terapi'] },
      { fields: ['stok'] },
      { fields: ['tanggal_kedaluwarsa'] },
    ],
  }
);

export default Obat;
