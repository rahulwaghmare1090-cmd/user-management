require("dotenv").config();

const express = require("express");
const bodyParser = require("body-parser");
const passport = require("passport");

const authRoutes = require("./routes/auth");
const userProfile = require("./routes/userprofile");
const app = express();
const cors = require("cors");

app.use(cors());
app.use(express.json());

app.use(bodyParser.json());
// Passport config
require("./config/passport")(passport);
app.use(passport.initialize());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/", userProfile);
userProfile;
/// PROTECTED ROUTE
app.get(
  "/api/profile",
  passport.authenticate("jwt", { session: false }),
  (req, res) => {
    res.json({
      message: "Protected data",
      user: req.user,
    });
  },
);

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
