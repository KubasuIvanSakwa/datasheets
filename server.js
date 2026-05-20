const express = require("express");
const { google } = require("googleapis");
const cors = require("cors"); // Import the cors middleware
require("dotenv").config(); // Load .env variables at the top

const app = express();

// Use cors middleware to allow requests from your React app
app.use(cors());

// --- Load Credentials from .env ---
// Make sure your .env file has these variables
const GOOGLE_PROJECT_ID = process.env.GOOGLE_PROJECT_ID;
const GOOGLE_CLIENT_EMAIL = process.env.GOOGLE_CLIENT_EMAIL;
const GOOGLE_SPREEDSHEETID = process.env.GOOGLE_SPREEDSHEETID
// Replace escaped newlines (\\n) with actual newlines (\n)
const GOOGLE_PRIVATE_KEY = process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n");

// This is the API endpoint your React app will call
app.get("/api/data", async (req, res) => {
  try {
    const auth = new google.auth.GoogleAuth({
      credentials: {
        project_id: GOOGLE_PROJECT_ID,
        client_email: GOOGLE_CLIENT_EMAIL,
        private_key: GOOGLE_PRIVATE_KEY,
      },
      scopes: "https://www.googleapis.com/auth/spreadsheets",
    });

    const client = await auth.getClient();
    const sheets = google.sheets({ version: "v4", auth: client });
    const spreadsheetId = "1_H4irnLbD3Sieu1AwEmDZmRwxVyqo4YkUX_pJO-uEGk";
    https://docs.google.com/spreadsheets/d/1zVfTihEGmt_z4InWHKT6ZAMQogBl8as0/edit?gid=789417361#gid=789417361

    console.log("Fetching data from Google Sheets..."); 
    
    // 1. Change the range to start at Row 3 (A3)
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: "A3:D4321", 
    });

    const allRows = response.data.values;
    
    if (!allRows || allRows.length === 0) {
      return res.json({});
    }

    // 2. The first row in our new range is the header row
    const headers = allRows[0]; // ["Assumption", "BEST CASE", "BASE CASE", "WORST CASE"]
    const dataRows = allRows.slice(1);

    // 3. Set up an object to hold our grouped data
    const groupedData = {};
    let currentCategory = "UNCATEGORIZED"; // Default fallback

    // 4. Loop through the rows and sort them
    dataRows.forEach((row) => {
      // Skip completely empty rows
      if (!row || row.length === 0) return;

      const assumptionCell = row[0] ? row[0].trim() : "";

      // Check if this row is a category divider (e.g., "--- MEMBERSHIP ---")
      if (assumptionCell.startsWith("---") && assumptionCell.endsWith("---")) {
        
        // Clean up the string to just get the word (e.g., "MEMBERSHIP")
        currentCategory = assumptionCell.replace(/-/g, "").trim();
        
        // Initialize an empty array for this new category in our final object
        groupedData[currentCategory] = [];
        
      } else if (assumptionCell !== "") {
        // It's a normal data row, so map the values to the headers
        let rowObject = {};
        
        headers.forEach((header, index) => {
          // Use row[index] or an empty string if the cell is blank
          rowObject[header] = row[index] || ""; 
        });

        // Failsafe: if data appears before the first category divider
        if (!groupedData[currentCategory]) {
          groupedData[currentCategory] = [];
        }
        
        // Push the object into the active category's array
        groupedData[currentCategory].push(rowObject);
      }
    });

    console.log("✅ Data grouped successfully! Sending to client.");
    res.json(groupedData);

  } catch (error) {
    console.error("❌ Error fetching from Google Sheets:", error.message);
    res.status(500).send("Server Error");
  }
});

const PORT = 3001;
app.listen(PORT, () =>
  console.log(`🚀 Server is live at http://localhost:${PORT}`)
);
