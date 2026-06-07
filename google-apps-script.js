// ============================================================
// Google Apps Script - Kaizen Kana Backend
// ============================================================
// SETUP INSTRUCTIONS:
// 1. Go to https://script.google.com and create a new project
// 2. Paste this entire code into Code.gs
// 3. Create a Google Sheet with 3 tabs (sheets):
//    - "Users"    (columns: email, name, passwordHash, createdAt, subscription, subStartDate)
//    - "Progress" (columns: email, mastery, records, cards, settings, updatedAt)
//    - "OTP"      (columns: email, code, expiresAt)
// 4. Copy the Sheet ID from the URL (the long string between /d/ and /edit)
// 5. Replace SHEET_ID below with your Sheet ID
// 6. Deploy: Deploy > New Deployment > Web App
//    - Execute as: Me
//    - Who has access: Anyone
// 7. Copy the deployment URL and paste it into your app.js (BACKEND_URL constant)
// ============================================================

const SHEET_ID = "18umdk-vf2DP-HLEnoq6jd99F6C1aaju_dCXrRGFs9f0";

function getSheet(name) {
  return SpreadsheetApp.openById(SHEET_ID).getSheetByName(name);
}

// ---- Helpers ----
function jsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function findUserRow(email) {
  const sheet = getSheet("Users");
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === email) return i + 1; // 1-indexed row
  }
  return null;
}

function findProgressRow(email) {
  const sheet = getSheet("Progress");
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === email) return i + 1;
  }
  return null;
}

function findOtpRow(email) {
  const sheet = getSheet("OTP");
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === email) return i + 1;
  }
  return null;
}

// ---- API Handler ----
function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    return doPostInternal(body);
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function doPostInternal(body) {
  try {
    const action = body.action;

    switch (action) {
      case "signup": return handleSignup(body);
      case "login": return handleLogin(body);
      case "sendOtp": return handleSendOtp(body);
      case "verifyOtp": return handleVerifyOtp(body);
      case "saveProgress": return handleSaveProgress(body);
      case "loadProgress": return handleLoadProgress(body);
      case "subscribe": return handleSubscribe(body);
      case "checkSubscription": return handleCheckSubscription(body);
      case "getDictionary": return handleGetDictionary(body);
      default: return jsonResponse({ ok: false, error: "Unknown action" });
    }
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function doGet(e) {
  // Handle API calls via GET (CORS fallback)
  if (e && e.parameter && e.parameter.payload) {
    try {
      const body = JSON.parse(e.parameter.payload);
      return doPostInternal(body);
    } catch (err) {
      return jsonResponse({ ok: false, error: err.message });
    }
  }
  return jsonResponse({ ok: true, message: "Kaizen Kana API is running" });
}

// ---- Get Dictionary ----
function handleGetDictionary(body) {
  const sheet = getSheet("Dictionary");
  if (!sheet) {
    return jsonResponse({ ok: false, error: "Dictionary sheet not found" });
  }
  
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) {
    return jsonResponse({ ok: true, dictionary: [] });
  }

  const dictionary = [];
  // Headers: Japanese, English, Category, Lesson, JLPT Level
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (row[0] && row[1]) { // Japanese and English are required
      dictionary.push({
        japanese: row[0],
        english: row[1],
        category: row[2] || "custom",
        lesson: row[3] || "",
        meaning: row[1], // default meaning to english since meaning column is gone
        jlptLevel: row[4] || "n5"
      });
    }
  }

  return jsonResponse({ ok: true, dictionary });
}

// ---- Signup ----
function handleSignup(body) {
  const { email, name, passwordHash } = body;
  if (!email || !name || !passwordHash) {
    return jsonResponse({ ok: false, error: "Missing fields" });
  }

  if (findUserRow(email)) {
    return jsonResponse({ ok: false, error: "Account already exists" });
  }

  const sheet = getSheet("Users");
  sheet.appendRow([email, name, passwordHash, new Date().toISOString(), "free", ""]);

  return jsonResponse({ ok: true, user: { email, name, subscription: "free" } });
}

// ---- Login with password ----
function handleLogin(body) {
  const { email, passwordHash } = body;
  if (!email || !passwordHash) {
    return jsonResponse({ ok: false, error: "Missing fields" });
  }

  const sheet = getSheet("Users");
  const row = findUserRow(email);
  if (!row) {
    return jsonResponse({ ok: false, error: "Account not found" });
  }

  const data = sheet.getRange(row, 1, 1, 6).getValues()[0];
  const storedHash = data[2];

  if (storedHash !== passwordHash) {
    return jsonResponse({ ok: false, error: "Incorrect password" });
  }

  return jsonResponse({
    ok: true,
    user: { email: data[0], name: data[1], subscription: data[4] || "free" }
  });
}

// ---- Send OTP ----
function handleSendOtp(body) {
  const { email } = body;
  if (!email) {
    return jsonResponse({ ok: false, error: "Email required" });
  }

  // Check if user exists
  if (!findUserRow(email)) {
    return jsonResponse({ ok: false, error: "Account not found" });
  }

  // Generate 6-digit OTP
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 min

  // Store OTP
  const otpSheet = getSheet("OTP");
  const existingRow = findOtpRow(email);
  if (existingRow) {
    otpSheet.getRange(existingRow, 1, 1, 3).setValues([[email, code, expiresAt]]);
  } else {
    otpSheet.appendRow([email, code, expiresAt]);
  }

  // Send email
  try {
    MailApp.sendEmail({
      to: email,
      subject: "Kaizen Kana - Your Login Code",
      htmlBody: `
        <div style="font-family:sans-serif;max-width:400px;margin:0 auto;padding:20px;">
          <h2 style="color:#6c63ff;">Kaizen Kana</h2>
          <p>Your one-time login code is:</p>
          <div style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#6c63ff;padding:16px;background:#f5f5ff;border-radius:8px;text-align:center;">
            ${code}
          </div>
          <p style="color:#888;font-size:12px;margin-top:16px;">This code expires in 10 minutes.</p>
        </div>
      `
    });
  } catch (mailErr) {
    // If email sending fails, still return the OTP for demo purposes
    return jsonResponse({ ok: true, message: "OTP generated (email send failed)", demo_code: code });
  }

  return jsonResponse({ ok: true, message: "OTP sent to " + email, demo_code: code });
}

// ---- Verify OTP ----
function handleVerifyOtp(body) {
  const { email, code } = body;
  if (!email || !code) {
    return jsonResponse({ ok: false, error: "Email and code required" });
  }

  const otpSheet = getSheet("OTP");
  const row = findOtpRow(email);
  if (!row) {
    return jsonResponse({ ok: false, error: "No OTP found. Request a new one." });
  }

  const data = otpSheet.getRange(row, 1, 1, 3).getValues()[0];
  const storedCode = String(data[1]);
  const expiresAt = new Date(data[2]);

  if (new Date() > expiresAt) {
    otpSheet.deleteRow(row);
    return jsonResponse({ ok: false, error: "OTP expired. Request a new one." });
  }

  if (storedCode !== String(code)) {
    return jsonResponse({ ok: false, error: "Invalid OTP" });
  }

  // OTP valid - delete it and return user info
  otpSheet.deleteRow(row);

  const userSheet = getSheet("Users");
  const userRow = findUserRow(email);
  const userData = userSheet.getRange(userRow, 1, 1, 6).getValues()[0];

  return jsonResponse({
    ok: true,
    user: { email: userData[0], name: userData[1], subscription: userData[4] || "free" }
  });
}

// ---- Save Progress ----
function handleSaveProgress(body) {
  const { email, mastery, records, cards, settings } = body;
  if (!email) {
    return jsonResponse({ ok: false, error: "Email required" });
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const sheet = getSheet("Progress");
    const row = findProgressRow(email);
    const rowData = [
      email,
      JSON.stringify(mastery || {}),
      JSON.stringify(records || []),
      JSON.stringify(cards || []),
      JSON.stringify(settings || {}),
      new Date().toISOString()
    ];

    if (row) {
      sheet.getRange(row, 1, 1, 6).setValues([rowData]);
    } else {
      sheet.appendRow(rowData);
    }
  } finally {
    lock.releaseLock();
  }

  return jsonResponse({ ok: true });
}

// ---- Load Progress ----
function handleLoadProgress(body) {
  const { email } = body;
  if (!email) {
    return jsonResponse({ ok: false, error: "Email required" });
  }

  const sheet = getSheet("Progress");
  const row = findProgressRow(email);
  if (!row) {
    return jsonResponse({ ok: true, data: { mastery: {}, records: [], cards: [], settings: {} } });
  }

  const data = sheet.getRange(row, 1, 1, 6).getValues()[0];
  return jsonResponse({
    ok: true,
    data: {
      mastery: JSON.parse(data[1] || "{}"),
      records: JSON.parse(data[2] || "[]"),
      cards: JSON.parse(data[3] || "[]"),
      settings: JSON.parse(data[4] || "{}")
    }
  });
}

// ---- Subscribe (with optional Razorpay payment ID) ----
function handleSubscribe(body) {
  const { email, plan, paymentId } = body;
  if (!email) {
    return jsonResponse({ ok: false, error: "Email required" });
  }

  const sheet = getSheet("Users");
  const row = findUserRow(email);
  if (!row) {
    return jsonResponse({ ok: false, error: "User not found" });
  }

  sheet.getRange(row, 5).setValue(plan || "pro");
  sheet.getRange(row, 6).setValue(new Date().toISOString());

  // Log payment ID for records (add column G if you want)
  if (paymentId) {
    try { sheet.getRange(row, 7).setValue(paymentId); } catch(e) {}
  }

  return jsonResponse({ ok: true, subscription: plan || "pro" });
}

// ---- Check Subscription ----
function handleCheckSubscription(body) {
  const { email } = body;
  if (!email) {
    return jsonResponse({ ok: false, error: "Email required" });
  }

  const sheet = getSheet("Users");
  const row = findUserRow(email);
  if (!row) {
    return jsonResponse({ ok: false, error: "User not found" });
  }

  const data = sheet.getRange(row, 1, 1, 6).getValues()[0];
  return jsonResponse({ ok: true, subscription: data[4] || "free" });
}
