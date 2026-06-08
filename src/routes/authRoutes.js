const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.get('/steam', authController.steamLogin);
router.get('/steam/return', authController.steamLoginReturn);
router.get('/me', authController.getCurrentUser);
router.get('/logout', authController.logout);

module.exports = router;
