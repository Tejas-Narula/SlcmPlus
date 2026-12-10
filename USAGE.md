# SLCMPlus Usage Guide

A complete guide to all features and settings in **SLCMPlus**.

---

## 1. Popup Settings

Click the **SLCMPlus** icon in Chrome's toolbar to open the settings popup. All settings are saved automatically via `chrome.storage.sync`.

### Graduating Year & Current Semester
- Select your **Graduating Year** from the dropdown.
- SLCMPlus automatically calculates your **Current Semester** based on the current month:
  - **September – December** → Odd semester of that academic year
  - **January – August** → Even semester of that academic year
- Only your graduating year is stored, so the semester updates automatically each term without needing to change anything.

---

## 2. Header Quick-Access Pins

Under **Pins** in the popup, check any pages you want pinned to the top navigation bar (`#kt_header`) across the entire SLCM portal:

- **Attendance Summary**
- **Internal Marks**
- **Grades**
- **CGPA & Credits**
- **Timetable**

Pins appear to the left of the notification bell in a compact, centered two-row layout and update live as soon as you toggle them.

---

## 3. Auto Select Semester

Under **Other Settings**, toggle **Auto Select Sem** (enabled by default):

- Automatically selects your calculated current semester and clicks **Find** whenever you open **Internal Marks** or **Grades**.
- Only triggers when the dropdown is still on `Select Semester`, so switching to older semesters manually still works normally.

---

## 4. Attendance Summary

On the **Attendance Summary** page:

- Automatically calculates for each subject:
  - **Classes needed** to reach 75% attendance (if below 75%)
  - **Bunks left** while staying at or above 75% (if at or above 75%)

---

## 5. Internal Marks

On the **Internal Marks** page:

- **Total Column**: Sums your marks horizontally and rounds up to the next whole integer. If the portal already provides an official total (not blank or `-`), SLCMPlus preserves it.
- **Automatic Marks Backup & Restore**:
  - Whenever marks are visible on SLCM, SLCMPlus backs them up to both `chrome.storage.local` and `window.localStorage` (and updates the backup if SLCM updates your marks later).
  - If the portal later hides or replaces old marks (such as ETE marks after grades are published) with `-` or a blank cell, SLCMPlus automatically restores your saved marks in subtle grey italics and includes them in the total.

### Manually Adding Previous Semester ETE Marks (Console)
If you want to backfill ETE marks from an older semester that were already removed before you installed SLCMPlus:

1. Open **Internal Marks**, select the semester, and click **Find**.
2. Open Chrome DevTools (`F12` → **Console**).
3. List the subjects and their row numbers:
   ```js
   window.postMessage({ slcmplus: 'list' }, '*')
   ```
4. Save ETE marks by row number:
   ```js
   window.postMessage({ slcmplus: 'setETE', marks: { 1: 35, 2: 40, 3: 28 } }, '*')
   ```

---

## 6. Grades

On the **Grades** page:

- Automatically calculates your **Calculated Semester GPA** and **Total Credits** from the displayed grades table and appends a summary row at the bottom.

---

## 7. Keep Session Alive

Under **Other Settings**, toggle **Keep Session Alive** (off by default):

- While you are logged in and have an SLCM tab open, sends a lightweight background request every **5 minutes** to prevent idle session timeouts.
- Works silently without reloading the page and continues working when you switch tabs (note: pauses if your PC goes to sleep or if Chrome's Memory Saver discards the tab).
