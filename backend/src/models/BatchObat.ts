import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface BatchObatAttributes {
  id: number;
  obat_id: number;
  no_batch: string;
  tanggal_kedaluwarsa: string | null;
  stok: number;
  created_at?: Date;
  updated_at?: Date;
}

export type BatchObatCreationAttributes = Optional<
  BatchObatAttributes,
  'id' | 'tanggal_kedaluwarsa' | 'created_at' | 'updated_at'
>;

class BatchObat
  extends Model<BatchObatAttributes, BatchObatCreationAttributes>
  implements BatchObatAttributes
{
  declare id: number;
  declare obat_id: number;
  declare no_batch: string;
  declare tanggal_kedaluwarsa: string | null;
  declare stok: number;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
}

BatchObat.init(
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
    no_batch: {
      type: DataTypes.STRING(60),
      allowNull: false,
    },
    tanggal_kedaluwarsa: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    stok: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
  },
  {
    sequelize,
    tableName: 'batch_obat',
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      { fields: ['obat_id'] },
      { fields: ['tanggal_kedaluwarsa'] },
      { fields: ['stok'] },
    ],
  }
);

export default BatchObat;
