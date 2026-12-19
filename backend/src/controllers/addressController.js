const Address = require('../models/Address');

const addressFields = [
  'fullName',
  'mobile',
  'pincode',
  'addressLine1',
  'addressLine2',
  'landmark',
  'city',
  'state',
  'type'
];

const validateAddress = (input) => {
  const address = {};
  for (const field of addressFields) {
    address[field] = String(input[field] || '').trim();
  }
  address.type = address.type || 'Home';

  if (address.fullName.length < 2 || address.fullName.length > 120) return 'Enter the recipient name.';
  if (!/^\+?[0-9 ()-]{8,18}$/.test(address.mobile)) return 'Enter a valid mobile number.';
  if (!/^\d{6}$/.test(address.pincode)) return 'Enter a valid 6-digit pincode.';
  if (!address.addressLine1 || address.addressLine1.length > 200) return 'Enter address line 1.';
  if (address.addressLine2.length > 200 || address.landmark.length > 120) return 'Address details are too long.';
  if (!address.city || address.city.length > 100) return 'Enter a valid city.';
  if (!address.state || address.state.length > 100) return 'Enter a valid state.';
  if (!['Home', 'Work'].includes(address.type)) return 'Choose Home or Work as the address type.';
  return address;
};

exports.listAddresses = async (req, res, next) => {
  try {
    const addresses = await Address.find({ user: req.user._id }).sort({ isDefault: -1, createdAt: -1 });
    res.status(200).json({ success: true, data: addresses });
  } catch (error) {
    next(error);
  }
};

exports.createAddress = async (req, res, next) => {
  try {
    const validated = validateAddress(req.body);
    if (typeof validated === 'string') return res.status(400).json({ success: false, error: validated });

    const hasAddresses = await Address.exists({ user: req.user._id });
    const isDefault = req.body.isDefault === true || !hasAddresses;
    if (isDefault) await Address.updateMany({ user: req.user._id }, { $set: { isDefault: false } });
    const address = await Address.create({ ...validated, user: req.user._id, isDefault });
    res.status(201).json({ success: true, data: address });
  } catch (error) {
    next(error);
  }
};

exports.updateAddress = async (req, res, next) => {
  try {
    const validated = validateAddress(req.body);
    if (typeof validated === 'string') return res.status(400).json({ success: false, error: validated });

    const address = await Address.findOne({ _id: req.params.id, user: req.user._id });
    if (!address) return res.status(404).json({ success: false, error: 'Address not found.' });

    const isDefault = req.body.isDefault === true || address.isDefault;
    if (isDefault) await Address.updateMany({ user: req.user._id }, { $set: { isDefault: false } });
    Object.assign(address, validated, { isDefault });
    await address.save();
    res.status(200).json({ success: true, data: address });
  } catch (error) {
    next(error);
  }
};

exports.deleteAddress = async (req, res, next) => {
  try {
    const address = await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!address) return res.status(404).json({ success: false, error: 'Address not found.' });
    if (address.isDefault) {
      await Address.findOneAndUpdate(
        { user: req.user._id },
        { $set: { isDefault: true } },
        { sort: { createdAt: -1 } }
      );
    }
    res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
};
