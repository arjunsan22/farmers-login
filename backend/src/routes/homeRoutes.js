const express = require('express');
const homeController = require('../controllers/homeController');
const { optionalUser } = require('../middlewares/auth');

const router = express.Router();

router.get('/home', optionalUser, homeController.getHomeData);
router.get('/blogs', homeController.getBlogs);
router.get('/blogs/:id', homeController.getBlogById);

module.exports = router;
