const {
  getAllUserProfile,
  updateUserProfile,
  deleteUserProfileById,
} = require("../services/userProfileService");

const getUserProfile = async (req, res) => {
  try {
    var data = await getAllUserProfile();
    console.log(data);
    res.json({
      success: true,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
const updateUsersProfile = async (req, res) => {
  const id = req.params.id;
  const body = req.body;
  try {
    const result = await updateUserProfile(id, body);
    res.status(200).json({
      message: "Profile updated successfully",
      result,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};
const deleteUserById = async (req, res) => {
  const id = req.params.id;
  const result = await deleteUserProfileById(id);
  try {
    res.status(200).json({
      message: "Record Deleted Successfully",
      result,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: error.message,
    });
  }
};
module.exports = { getUserProfile, updateUsersProfile, deleteUserById };
