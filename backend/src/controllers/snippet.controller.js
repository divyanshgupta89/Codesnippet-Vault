const asyncHandler = require("../utils/asyncHandler");
const Snippet = require("../models/Snippet");
const createShareId = require("../utils/shareId");

const allowedSorts = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  updated: { updatedAt: -1 },
  title: { title: 1 },
  copied: { copyCount: -1 },
};

function normalizeTags(tags) {
  if (Array.isArray(tags)) return tags;
  if (typeof tags === "string") return tags.split(",");
  return [];
}

function buildQuery(req) {
  const { search, category, language, tag, favorite, pinned } = req.query;
  const query = { user: req.user._id };

  if (search) {
    const text = String(search).trim();
    if (text) {
      query.$or = [
        { title: { $regex: text, $options: "i" } },
        { description: { $regex: text, $options: "i" } },
        { code: { $regex: text, $options: "i" } },
        { tags: { $regex: text.toLowerCase(), $options: "i" } },
      ];
    }
  }

  if (category) query.category = String(category).trim().toLowerCase();
  if (language) query.language = String(language).trim().toLowerCase();
  if (tag) query.tags = String(tag).trim().toLowerCase();
  if (favorite === "true") query.isFavorite = true;
  if (pinned === "true") query.isPinned = true;

  return query;
}

const listSnippets = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 8, 1), 24);
  const skip = (page - 1) * limit;
  const query = buildQuery(req);
  const sort = allowedSorts[req.query.sort] || { isPinned: -1, updatedAt: -1 };

  const [items, total] = await Promise.all([
    Snippet.find(query).sort(sort).skip(skip).limit(limit),
    Snippet.countDocuments(query),
  ]);

  res.json({
    items,
    page,
    limit,
    total,
    pages: Math.ceil(total / limit) || 1,
  });
});

const createSnippet = asyncHandler(async (req, res) => {
  const { title, description, code, language, category, sourceUrl, isPublic } = req.body;

  if (!title || !code || !language) {
    res.status(400);
    throw new Error("Title, code and language are required");
  }

  const snippet = await Snippet.create({
    user: req.user._id,
    title,
    description,
    code,
    language,
    category: category || "general",
    tags: normalizeTags(req.body.tags),
    sourceUrl,
    isPublic: Boolean(isPublic),
    shareId: isPublic ? createShareId() : undefined,
  });

  res.status(201).json(snippet);
});

const getSnippet = asyncHandler(async (req, res) => {
  const snippet = await Snippet.findOne({ _id: req.params.id, user: req.user._id });
  if (!snippet) {
    res.status(404);
    throw new Error("Snippet not found");
  }
  res.json(snippet);
});

const updateSnippet = asyncHandler(async (req, res) => {
  const snippet = await Snippet.findOne({ _id: req.params.id, user: req.user._id });
  if (!snippet) {
    res.status(404);
    throw new Error("Snippet not found");
  }

  const shouldVersion = ["title", "code", "language", "category"].some(
    (key) => req.body[key] !== undefined && String(req.body[key]) !== String(snippet[key] || "")
  );

  if (shouldVersion) {
    snippet.versions.unshift({
      title: snippet.title,
      code: snippet.code,
      language: snippet.language,
      category: snippet.category,
      note: req.body.versionNote || "Auto-saved before update",
    });
    snippet.versions = snippet.versions.slice(0, 10);
  }

  const editable = ["title", "description", "code", "language", "category", "sourceUrl", "isPublic"];
  editable.forEach((field) => {
    if (req.body[field] !== undefined) snippet[field] = req.body[field];
  });

  if (req.body.tags !== undefined) snippet.tags = normalizeTags(req.body.tags);

  if (snippet.isPublic && !snippet.shareId) snippet.shareId = createShareId();
  if (!snippet.isPublic) snippet.shareId = undefined;

  await snippet.save();
  res.json(snippet);
});

const deleteSnippet = asyncHandler(async (req, res) => {
  const snippet = await Snippet.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!snippet) {
    res.status(404);
    throw new Error("Snippet not found");
  }
  res.json({ message: "Snippet deleted" });
});

const toggleFavorite = asyncHandler(async (req, res) => {
  const snippet = await Snippet.findOne({ _id: req.params.id, user: req.user._id });
  if (!snippet) {
    res.status(404);
    throw new Error("Snippet not found");
  }
  snippet.isFavorite = !snippet.isFavorite;
  await snippet.save();
  res.json(snippet);
});

const togglePin = asyncHandler(async (req, res) => {
  const snippet = await Snippet.findOne({ _id: req.params.id, user: req.user._id });
  if (!snippet) {
    res.status(404);
    throw new Error("Snippet not found");
  }
  snippet.isPinned = !snippet.isPinned;
  await snippet.save();
  res.json(snippet);
});

const toggleShare = asyncHandler(async (req, res) => {
  const snippet = await Snippet.findOne({ _id: req.params.id, user: req.user._id });
  if (!snippet) {
    res.status(404);
    throw new Error("Snippet not found");
  }
  snippet.isPublic = !snippet.isPublic;
  snippet.shareId = snippet.isPublic ? snippet.shareId || createShareId() : undefined;
  await snippet.save();
  res.json(snippet);
});

const trackCopy = asyncHandler(async (req, res) => {
  const snippet = await Snippet.findOne({ _id: req.params.id, user: req.user._id });
  if (!snippet) {
    res.status(404);
    throw new Error("Snippet not found");
  }
  snippet.copyCount += 1;
  snippet.lastCopiedAt = new Date();
  await snippet.save();
  res.json({ copyCount: snippet.copyCount, lastCopiedAt: snippet.lastCopiedAt });
});

const getVersions = asyncHandler(async (req, res) => {
  const snippet = await Snippet.findOne({ _id: req.params.id, user: req.user._id }).select("versions title");
  if (!snippet) {
    res.status(404);
    throw new Error("Snippet not found");
  }
  res.json({ title: snippet.title, versions: snippet.versions });
});

const getPublicSnippet = asyncHandler(async (req, res) => {
  const snippet = await Snippet.findOne({ shareId: req.params.shareId, isPublic: true })
    .select("title description code language category tags sourceUrl copyCount createdAt updatedAt")
    .populate("user", "name");

  if (!snippet) {
    res.status(404);
    throw new Error("Public snippet not found or sharing is disabled");
  }

  res.json(snippet);
});

module.exports = {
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
  getPublicSnippet,
};
