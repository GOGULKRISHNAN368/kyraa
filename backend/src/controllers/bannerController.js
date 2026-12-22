const path = require('path');
const fs = require('fs');
const Banner = require('../models/Banner');
const { uploadToCloudinary, deleteFromCloudinary } = require('../services/cloudinaryService');
const { storeLocalImage, removeLocalImage } = require('../services/localImageStorage');

const uploadBannerImage = (file) => process.env.USE_CLOUDINARY_UPLOADS === 'true'
  ? uploadToCloudinary(file.path, 'kyraastyle/banners')
  : storeLocalImage(file, 'banners');

// @desc    Get all active banners for public storefront (sorted by displayOrder)
// @route   GET /api/banners
exports.getBanners = async (req, res, next) => {
  try {
    const now = new Date();
    // Find active banners that are either within date range or have no date restrictions
    const filter = {
      isActive: true,
      $and: [
        { $or: [{ startDate: null }, { startDate: { $lte: now } }] },
        { $or: [{ endDate: null }, { endDate: { $gte: now } }] }
      ]
    };

    const banners = await Banner.find(filter)
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean({ virtuals: true });

    // Map to customer frontend banner structure
    const data = banners.map((b) => ({
      _id: b._id,
      id: b._id,
      name: b.name,
      title: b.title || b.name,
      subtitle: b.subtitle || '',
      buttonText: b.buttonText || 'SHOP NOW >',
      link: b.link || '/collection/women/lehengas',
      designersList: b.designersList || '',
      image: b.desktopImage?.url || '',
      mobileImage: b.mobileImage?.url || b.desktopImage?.url || '',
      desktopImage: b.desktopImage,
      displayOrder: b.displayOrder || 0,
      isActive: b.isActive
    }));

    res.status(200).json({
      success: true,
      count: data.length,
      data
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all banners for admin (including inactive, scheduled)
// @route   GET /api/banners/admin
exports.getAdminBanners = async (req, res, next) => {
  try {
    const banners = await Banner.find()
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean({ virtuals: true });

    const data = banners.map((b) => ({
      ...b,
      image: b.desktopImage?.url || '',
      mobileImg: b.mobileImage?.url || b.desktopImage?.url || ''
    }));

    res.status(200).json({
      success: true,
      count: data.length,
      data
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single banner by ID
// @route   GET /api/banners/:id
exports.getBannerById = async (req, res, next) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({
        success: false,
        error: `Banner not found with ID '${req.params.id}'`
      });
    }

    res.status(200).json({
      success: true,
      data: banner
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new banner with Cloudinary desktop & mobile image uploads
// @route   POST /api/banners
exports.createBanner = async (req, res, next) => {
  const uploadedAssets = []; // For rollback in case of error
  const uploadedLocalUrls = [];
  const tempFiles = [];

  try {
    const {
      name,
      title,
      subtitle,
      buttonText,
      link,
      designersList,
      displayOrder,
      isActive,
      startDate,
      endDate
    } = req.body;

    const bannerName = (name || title || '').trim();
    if (!bannerName) {
      // Clean up uploaded files if present
      if (req.files) {
        Object.values(req.files).flat().forEach((f) => {
          if (fs.existsSync(f.path)) fs.unlinkSync(f.path);
        });
      }
      return res.status(400).json({
        success: false,
        error: 'Banner Name is required'
      });
    }

    const desktopFile = req.files?.desktopImage?.[0];
    const mobileFile = req.files?.mobileImage?.[0];

    if (!desktopFile) {
      if (req.files) {
        Object.values(req.files).flat().forEach((f) => {
          if (fs.existsSync(f.path)) fs.unlinkSync(f.path);
        });
      }
      return res.status(400).json({
        success: false,
        error: 'Desktop Banner Image is required (recommended: 1920x650 px, aspect 2.95:1)'
      });
    }

    tempFiles.push(desktopFile.path);
    if (mobileFile) tempFiles.push(mobileFile.path);

    // 1. Upload Desktop Image
    const desktopUpload = await uploadBannerImage(desktopFile);
    if (desktopUpload.publicId) uploadedAssets.push(desktopUpload.publicId);
    else uploadedLocalUrls.push(desktopUpload.url);

    // 2. Upload Mobile Image (or reuse desktop if not provided)
    let mobileUpload = desktopUpload;
    if (mobileFile) {
      mobileUpload = await uploadBannerImage(mobileFile);
      if (mobileUpload.publicId) uploadedAssets.push(mobileUpload.publicId);
      else uploadedLocalUrls.push(mobileUpload.url);
    }

    // Clean up temp disk files
    tempFiles.forEach((p) => {
      if (fs.existsSync(p)) fs.unlinkSync(p);
    });

    // 3. Create Banner Document
    const newBanner = new Banner({
      name: bannerName,
      title: (title || bannerName).trim(),
      subtitle: (subtitle || '').trim(),
      buttonText: (buttonText || 'SHOP NOW >').trim(),
      link: (link || '/collection/women/lehengas').trim(),
      designersList: (designersList || '').trim(),
      desktopImage: {
        url: desktopUpload.url,
        publicId: desktopUpload.publicId,
        alt: `${bannerName} Desktop Banner`
      },
      mobileImage: {
        url: mobileUpload.url,
        publicId: mobileUpload.publicId,
        alt: `${bannerName} Mobile Banner`
      },
      displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0,
      isActive: isActive === 'true' || isActive === true || isActive === undefined,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null
    });

    const savedBanner = await newBanner.save();

    res.status(201).json({
      success: true,
      message: 'Banner created successfully',
      data: savedBanner
    });
  } catch (error) {
    // Rollback uploaded Cloudinary assets if MongoDB save failed
    for (const pid of uploadedAssets) {
      try {
        await deleteFromCloudinary(pid);
      } catch (cleanErr) {
        console.warn('Failed cleaning up orphaned banner asset:', cleanErr.message);
      }
    }
    for (const url of uploadedLocalUrls) await removeLocalImage(url).catch(() => {});
    // Clean up local temp files
    tempFiles.forEach((p) => {
      if (fs.existsSync(p)) {
        try {
          fs.unlinkSync(p);
        } catch (e) {}
      }
    });
    next(error);
  }
};

// @desc    Update banner (fields and optional new desktop/mobile images)
// @route   PUT /api/banners/:id
exports.updateBanner = async (req, res, next) => {
  const newUploadedPids = [];
  const newLocalUrls = [];
  const oldLocalUrls = [];
  const tempFiles = [];

  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      if (req.files) {
        Object.values(req.files).flat().forEach((f) => {
          if (fs.existsSync(f.path)) fs.unlinkSync(f.path);
        });
      }
      return res.status(404).json({
        success: false,
        error: `Banner not found with ID '${req.params.id}'`
      });
    }

    const {
      name,
      title,
      subtitle,
      buttonText,
      link,
      designersList,
      displayOrder,
      isActive,
      startDate,
      endDate
    } = req.body;

    if (name) banner.name = name.trim();
    if (title !== undefined) banner.title = title.trim();
    if (subtitle !== undefined) banner.subtitle = subtitle.trim();
    if (buttonText !== undefined) banner.buttonText = buttonText.trim();
    if (link !== undefined) banner.link = link.trim();
    if (designersList !== undefined) banner.designersList = designersList.trim();
    if (displayOrder !== undefined) banner.displayOrder = Number(displayOrder);
    if (isActive !== undefined) banner.isActive = isActive === 'true' || isActive === true;
    if (startDate !== undefined) banner.startDate = startDate ? new Date(startDate) : null;
    if (endDate !== undefined) banner.endDate = endDate ? new Date(endDate) : null;

    // Check if new desktop image uploaded
    const desktopFile = req.files?.desktopImage?.[0];
    if (desktopFile) {
      tempFiles.push(desktopFile.path);
      const desktopUpload = await uploadBannerImage(desktopFile);
      if (desktopUpload.publicId) newUploadedPids.push(desktopUpload.publicId);
      else newLocalUrls.push(desktopUpload.url);

      // Delete old desktop image from Cloudinary
      const oldPid = banner.desktopImage?.publicId;
      if (process.env.USE_CLOUDINARY_UPLOADS === 'true' && oldPid && oldPid !== desktopUpload.publicId) {
        try {
          await deleteFromCloudinary(oldPid);
        } catch (delErr) {
          console.warn('Could not delete old desktop banner:', delErr.message);
        }
      }
      if (banner.desktopImage?.url?.startsWith('/uploads/')) oldLocalUrls.push(banner.desktopImage.url);

      banner.desktopImage = {
        url: desktopUpload.url,
        publicId: desktopUpload.publicId,
        alt: `${banner.name} Desktop Banner`
      };
    }

    // Check if new mobile image uploaded
    const mobileFile = req.files?.mobileImage?.[0];
    if (mobileFile) {
      tempFiles.push(mobileFile.path);
      const mobileUpload = await uploadBannerImage(mobileFile);
      if (mobileUpload.publicId) newUploadedPids.push(mobileUpload.publicId);
      else newLocalUrls.push(mobileUpload.url);

      // Delete old mobile image from Cloudinary
      const oldPid = banner.mobileImage?.publicId;
      if (process.env.USE_CLOUDINARY_UPLOADS === 'true' && oldPid && oldPid !== mobileUpload.publicId && oldPid !== banner.desktopImage?.publicId) {
        try {
          await deleteFromCloudinary(oldPid);
        } catch (delErr) {
          console.warn('Could not delete old mobile banner:', delErr.message);
        }
      }
      if (banner.mobileImage?.url?.startsWith('/uploads/')) oldLocalUrls.push(banner.mobileImage.url);

      banner.mobileImage = {
        url: mobileUpload.url,
        publicId: mobileUpload.publicId,
        alt: `${banner.name} Mobile Banner`
      };
    }

    // Clean up temp files
    tempFiles.forEach((p) => {
      if (fs.existsSync(p)) fs.unlinkSync(p);
    });

    const updatedBanner = await banner.save();
    for (const url of oldLocalUrls) await removeLocalImage(url).catch(() => {});

    res.status(200).json({
      success: true,
      message: 'Banner updated successfully',
      data: updatedBanner
    });
  } catch (error) {
    for (const pid of newUploadedPids) {
      try {
        await deleteFromCloudinary(pid);
      } catch (e) {}
    }
    for (const url of newLocalUrls) await removeLocalImage(url).catch(() => {});
    tempFiles.forEach((p) => {
      if (fs.existsSync(p)) {
        try {
          fs.unlinkSync(p);
        } catch (e) {}
      }
    });
    next(error);
  }
};

// @desc    Toggle banner active/inactive status
// @route   PATCH /api/banners/:id/status
exports.patchBannerStatus = async (req, res, next) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({
        success: false,
        error: `Banner not found with ID '${req.params.id}'`
      });
    }

    let nextStatus;
    if (req.body.isActive !== undefined) {
      nextStatus = req.body.isActive === 'true' || req.body.isActive === true;
    } else {
      nextStatus = !banner.isActive;
    }

    banner.isActive = nextStatus;
    await banner.save();

    res.status(200).json({
      success: true,
      message: `Banner is now ${nextStatus ? 'Active' : 'Inactive'}`,
      data: banner
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete banner (cleans up Cloudinary assets)
// @route   DELETE /api/banners/:id
exports.deleteBanner = async (req, res, next) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({
        success: false,
        error: `Banner not found with ID '${req.params.id}'`
      });
    }

    // Delete Cloudinary assets
    if (banner.desktopImage?.publicId) {
      try {
        await deleteFromCloudinary(banner.desktopImage.publicId);
      } catch (cErr) {
        console.warn('Could not delete desktop Cloudinary banner image:', cErr.message);
      }
    }

    if (banner.mobileImage?.publicId && banner.mobileImage.publicId !== banner.desktopImage?.publicId) {
      try {
        await deleteFromCloudinary(banner.mobileImage.publicId);
      } catch (cErr) {
        console.warn('Could not delete mobile Cloudinary banner image:', cErr.message);
      }
    }

    await removeLocalImage(banner.desktopImage?.url).catch(() => {});
    if (banner.mobileImage?.url !== banner.desktopImage?.url) await removeLocalImage(banner.mobileImage?.url).catch(() => {});

    await Banner.deleteOne({ _id: banner._id });

    res.status(200).json({
      success: true,
      message: `Banner '${banner.name}' deleted successfully.`
    });
  } catch (error) {
    next(error);
  }
};

