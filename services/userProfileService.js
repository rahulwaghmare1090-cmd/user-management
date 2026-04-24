const db = require("../config/db");

// const NodeCache = require("node-cache");
// const cache = new NodeCache({ stdTTL: 60 }); // cache for 60 seconds
const { getCache, setCache } = require("../utils/cacheHelper");

const getAllUserProfile = async () => {
  var sql = "select * from user_profiles";
  try {
    const cacheKey = "user_profiles";
    // 1. Check cache
    // const cachedData = cache.get(cacheKey);

    // 1. Check cache
    const cached = await getCache(cacheKey);
    if (cached) {
      // console.log("Cache HIT");
      return cached;
    }
    // if (cachedData) {
    //   console.log("Cache HIT");
    //   return cachedData;
    // }

    // 2. Fetch from DB
    var data = await new Promise((resolve, reject) => {
      db.query(sql, (error, result) => {
        if (error) {
          return reject(error);
        }
        resolve(result);
      });
    });
    // 3. Store in cache
    // cache.set(cacheKey, data);
    // ✅ 3. Store cache
    await setCache(cacheKey, data, 60);
    return data;
  } catch (error) {
    // console.log(error);
    throw new Error("Some thing went wrong");
  }
};

const updateUserProfile = async (userId, data) => {
  return new Promise((resolve, reject) => {
    const sql = `
      UPDATE user_profiles 
      SET first_name = ?, last_name = ?, phone = ?, city = ?, state = ?, country = ?
      WHERE user_id = ?
    `;

    const values = [
      data.first_name,
      data.last_name,
      data.phone,
      data.city,
      data.state,
      data.country,
      userId,
    ];

    db.query(sql, values, (error, result) => {
      if (error) {
        return reject(error);
      }

      resolve(result);
    });
  });
};

const deleteUserProfileById = async (userId) => {
  const sql = "delete from user_profiles where user_id=?";
  console.log(userId);
  return new Promise((resolve, reject) => {
    db.query(sql, [userId], (error, result) => {
      if (error) {
        return reject(error);
      }
      resolve(result);
    });
  });
};

module.exports = {
  getAllUserProfile,
  updateUserProfile,
  deleteUserProfileById,
};
