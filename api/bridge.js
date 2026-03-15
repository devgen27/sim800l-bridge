// ============================================================
// Firebase HTTP Bridge — Vercel Serverless Function
// ============================================================
// FREE forever, no credit card, deploys in 2 minutes
//
// SETUP:
//  1. Go to https://vercel.com → sign up with GitHub (free)
//  2. Create a new GitHub repo called "sim800l-bridge"
//  3. Upload this file into a folder called "api" → api/bridge.js
//  4. Upload vercel.json to the ROOT of the repo
//  5. Go to Vercel → New Project → import your GitHub repo
//  6. Click Deploy — you get URL: https://yourproject.vercel.app
//  7. Test in browser:
//     https://yourproject.vercel.app/api/bridge?name=Genesis&path=/data/name
//     Should return: OK:Genesis
//
// Arduino sends HTTP to port 80:
//   BRIDGE_HOST = "yourproject.vercel.app"
//   BRIDGE_PATH = "/api/bridge"
// ============================================================

const https = require("https");

const FIREBASE_HOST = "sim800l-33e47-default-rtdb.asia-southeast1.firebasedatabase.app";
const FIREBASE_AUTH = "F63xMTIFl5NQXrEg2YNgs5Z9lXTXXWoo5faCF0ls";

module.exports = (req, res) => {
  const name = (req.query.name || "unknown").replace(/[^a-zA-Z0-9_ \-]/g, "");
  const path = (req.query.path || "/data/name").replace(/[^a-zA-Z0-9_\/\-]/g, "");

  const body   = JSON.stringify(name);
  const fbPath = `${path}.json?auth=${FIREBASE_AUTH}`;

  const options = {
    hostname: FIREBASE_HOST,
    path:     fbPath,
    method:   "PUT",
    headers:  {
      "Content-Type":   "application/json",
      "Content-Length": Buffer.byteLength(body)
    }
  };

  const fbReq = https.request(options, (fbRes) => {
    let data = "";
    fbRes.on("data", chunk => data += chunk);
    fbRes.on("end", () => {
      res.setHeader("Content-Type", "text/plain");
      res.status(200).send(fbRes.statusCode === 200 ? `OK:${name}` : `ERR:${fbRes.statusCode}`);
    });
  });

  fbReq.on("error", (e) => res.status(200).send(`ERR:${e.message}`));
  fbReq.write(body);
  fbReq.end();
};
