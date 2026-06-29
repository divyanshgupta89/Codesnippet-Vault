const express = require("express");
const protect = require("../middleware/auth.middleware");
const validateObjectId = require("../middleware/validateObjectId");
const {
  listSnippets,
  createSnippet,
  getSnippet,
  updateSnippet,
  deleteSnippet,
  toggleFavorite,
  togglePin,
  toggleShare,
  trackCopy,
  getVersions,
} = require("../controllers/snippet.controller");

const router = express.Router();

router.use(protect);

router.route("/").get(listSnippets).post(createSnippet);
router.route("/:id").get(validateObjectId(), getSnippet).put(validateObjectId(), updateSnippet).delete(validateObjectId(), deleteSnippet);
router.patch("/:id/favorite", validateObjectId(), toggleFavorite);
router.patch("/:id/pin", validateObjectId(), togglePin);
router.patch("/:id/share", validateObjectId(), toggleShare);
router.post("/:id/copy", validateObjectId(), trackCopy);
router.get("/:id/versions", validateObjectId(), getVersions);

module.exports = router;
