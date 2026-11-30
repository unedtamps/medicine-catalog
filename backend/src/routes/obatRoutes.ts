import { Router } from 'express';
import {
  listObat,
  getObatSummary,
  getFilterOptions,
  getObatById,
  createObat,
  updateObat,
  deleteObat,
  adjustObatStok,
  updateObatBatch,
  listRiwayatStok,
} from '../controllers/obatController';

const router = Router();

router.get('/summary', getObatSummary);
router.get('/options', getFilterOptions);
router.get('/riwayat', listRiwayatStok);
router.get('/', listObat);
router.get('/:id', getObatById);
router.post('/', createObat);
router.put('/:id', updateObat);
router.delete('/:id', deleteObat);
router.post('/:id/stok', adjustObatStok);
router.put('/:id/batches/:batchId', updateObatBatch);

export default router;
