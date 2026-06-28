const fs = require("fs");
const path = require("path");

const builtServer = path.join(__dirname, "dist", "server.cjs");

if (fs.existsSync(builtServer)) {
  require(builtServer);
} else {
  console.log("Driving Sound MVP now uses the Vite/React demo server.");
  console.log("Run `npm install` once, then `npm run dev` for local development.");
  process.exit(0);
}
