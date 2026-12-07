const User = require('../models/userModel');

const generateUniqueReferralCode = async () => {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let isUnique = false;
  let referralCode = '';

  while (!isUnique) {
    referralCode = '';
    for (let i = 0; i < 8; i++) {
      referralCode += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    const existing = await User.findOne({ referralCode }).lean();
    if (!existing) {
      isUnique = true;
    }
  }
  return referralCode;
};

module.exports = {
  generateUniqueReferralCode,
};
