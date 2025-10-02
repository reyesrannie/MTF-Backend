require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");
const connectDB = require("./config/db");

const app = express();
const PORT = process.env.PORT || 3000;

connectDB();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use("/ModuleImage", express.static("ModuleImage"));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const routing = require("./routes/routing");

app.use("/api", routing);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
