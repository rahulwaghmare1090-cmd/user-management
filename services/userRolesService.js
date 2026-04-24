const db = require("../config/db");
const getUserRoles = () => {
  var sql = "select * from roles";
  db.query(sql, (error, result) => {
    if (error) {
      return "some thing went wrong";
    }
    return result;
  });
};

module.exports = getUserRoles;
