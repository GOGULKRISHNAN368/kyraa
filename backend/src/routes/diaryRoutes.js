const express = require('express');
const multer = require('multer');
const controller = require('../controllers/diaryController');
const { requireAdmin } = require('../middleware/requireAdmin');

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 4 },
  fileFilter: (req, file, callback) => {
    if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) return callback(null, true);
    const error = new Error('Only JPG, PNG and WEBP images are allowed.'); error.statusCode = 415; return callback(error);
  }
});
const diaryUpload = upload.fields([1, 2, 3, 4].map((position) => ({ name: `slot${position}`, maxCount: 1 })));

router.get('/diaries', controller.getDiaryCollage);
router.get('/admin/diaries', requireAdmin, controller.listAdminDiaries);
router.post('/admin/diaries', requireAdmin, diaryUpload, controller.createDiary);
router.get('/admin/diaries/:id', requireAdmin, controller.getAdminDiary);
router.put('/admin/diaries/:id', requireAdmin, diaryUpload, controller.updateDiary);
router.patch('/admin/diaries/:id/status', requireAdmin, controller.setDiaryStatus);
router.delete('/admin/diaries/:id', requireAdmin, controller.deleteDiary);
module.exports = router;
