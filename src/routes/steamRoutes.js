const express = require('express');
const router = express.Router();
const steamController = require('../controllers/steamController');
const { requireAuth } = require('../middlewares/authMiddleware');

router.use(requireAuth);

router.get('/library', steamController.getLibrary);
router.get('/recent', steamController.getRecentGames);
router.get('/achievements/:appid', steamController.getAchievements);

module.exports = router;
