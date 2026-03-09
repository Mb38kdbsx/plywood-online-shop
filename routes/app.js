const express = require("express");
const dotenv = require("dotenv");
const walletRoutes = require("./routes/wallet");

dotenv.config();

app.use(express.json());

app.use("/api", walletRoutes);
const express = require("express");
const app = express();
const path = require("path");

app.use(express.json());
app.use(express.static("public"));
module.exports = app;