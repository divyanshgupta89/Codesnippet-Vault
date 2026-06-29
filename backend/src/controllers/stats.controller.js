const asyncHandler = require("../utils/asyncHandler");
const Snippet = require("../models/Snippet");

const getStats = asyncHandler(async (req, res) => {
  const user = req.user._id;
  const [total, publicCount, favoriteCount, pinnedCount, copiedAgg, byLanguage, byCategory] = await Promise.all([
    Snippet.countDocuments({ user }),
    Snippet.countDocuments({ user, isPublic: true }),
    Snippet.countDocuments({ user, isFavorite: true }),
    Snippet.countDocuments({ user, isPinned: true }),
    Snippet.aggregate([
      { $match: { user } },
      { $group: { _id: null, copies: { $sum: "$copyCount" } } },
    ]),
    Snippet.aggregate([
      { $match: { user } },
      { $group: { _id: "$language", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    Snippet.aggregate([
      { $match: { user } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
  ]);

  res.json({
    total,
    publicCount,
    favoriteCount,
    pinnedCount,
    totalCopies: copiedAgg[0]?.copies || 0,
    byLanguage,
    byCategory,
  });
});

module.exports = { getStats };
