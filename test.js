const { google } = require('googleapis');

async function runTest() {
  try {
    // Configure the authentication client
    const auth = new google.auth.GoogleAuth({
      keyFile: 'credentials.json', // The path to your key file
      scopes: 'https://www.googleapis.com/auth/spreadsheets',
    });

    const client = await auth.getClient();
    const sheets = google.sheets({ version: 'v4', auth: client });

    // --- IMPORTANT: PASTE YOUR SPREADSHEET ID HERE ---
    const spreadsheetId = '1QRtKALF2yzzh5yMU-ClStTLYX-GSVzuJjJJtJO-7Ed4';

    console.log('Connecting to Google Sheets...');

    // Read the first 5 rows from the sheet
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'A1:D5', // Read from cell A1 to D5
    });

    console.log('✅ Connection Successful! Here is the data:');
    console.log(response.data.values);

  } catch (error) {
    console.error('❌ Error connecting to Google Sheets:');
    console.error(error.message);
  }
}

runTest();