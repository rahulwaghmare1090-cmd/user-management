const getUserRoles = require("../services/userRolesService");
const getUserRoll = (req, res) => {
  var userRole = getUserRoles();
  res.json({
    success: true,
    data: userRole,
  });
};
module.exports = getUserRoll;
