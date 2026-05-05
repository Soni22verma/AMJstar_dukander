import { Router } from 'express';
import { upload } from '../../utils/cloudinary';
import { requireAuth } from '../../middlewares/auth.middleware';

const router = Router();

// Single image upload
router.post('/image', requireAuth, upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    // multer-storage-cloudinary adds 'path' (the URL) to the file object
    console.log('✅ Image uploaded successfully:', (req.file as any).path);
    res.json({ success: true, url: (req.file as any).path });
  } catch (error: any) {
    console.error('❌ Upload Error:', error);
    res.status(500).json({ success: false, message: error.message || 'Image upload failed' });
  }
});

// Multiple image upload
router.post('/images', requireAuth, upload.array('images', 5), (req, res) => {
  try {
    const files = (req as any).files;
    if (!files || files.length === 0) {
      return res.status(400).json({ success: false, message: 'No files uploaded' });
    }
    const urls = files.map((file: any) => file.path);
    res.json({ success: true, urls });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
