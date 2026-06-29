const express = require("express");
const { getPublicSnippet } = require("../controllers/snippet.controller");

const router = express.Router();

router.get("/snippets/:shareId", getPublicSnippet);

module.exports = router;
