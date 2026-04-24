const express = require("express");
const router = express.Router();
const db = require("../config/db");
const {
  getUserProfile,
  updateUsersProfile,
  deleteUserById,
} = require("../controller/userprofileController");

router.get("/userprofile", (req, res) => {
  var sql = "select * from user_profiles";
  db.query(sql, (err, result) => {
    if (err) {
      return "something wentworng";
    }
    return res.json(result);
  });
});

router.get("/userProfile", getUserProfile);
router.put("/userProfile/:id", updateUsersProfile);
router.delete("/userProfile/:id", deleteUserById);

module.exports = router;
