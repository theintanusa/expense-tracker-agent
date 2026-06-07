# 📋 Detailed Setup Guide

## Option 1: Quick Google Sheets Setup (Recommended for Beginners)

If you just want to use the tool in Google Sheets without GitHub:

### Step 1: Create a Google Sheet
```
1. Open https://sheets.google.com
2. Click "+ New" → "Blank spreadsheet"
3. Name it "Expense Tracker"
```

### Step 2: Add the Apps Script
```
1. In your Google Sheet, go to Tools → Script Editor
2. Delete any default code
3. Copy ALL the code from Code.gs (from this repository)
4. Paste it into the Script Editor
5. Click the Save button (Ctrl+S or Cmd+S)
```

### Step 3: Authorize the Script
```
1. You'll see a popup asking to authorize
2. Click "Review Permissions"
3. Select your Google Account
4. Click "Advanced" → "Go to [Your Project] (unsafe)"
5. Click "Allow"
```

### Step 4: Refresh and Start Using
```
1. Go back to your Google Sheet
2. Refresh the page (F5 or Cmd+R)
3. You should now see "💰 Expense Tracker" menu at the top
4. Click it to access the features!
```

---

## Option 2: GitHub Backup Setup (For Power Users)

If you want to keep a backup on GitHub and track changes:

### Step 1: You've Already Created the Repository! ✅
Great! You have the repository set up.

### Step 2: Create Your Google Sheet
Follow the Google Sheets setup steps from Option 1 above

### Step 3: Keep Your GitHub Repository Updated
```bash
# When you make changes to the script:
git add Code.gs
git commit -m "Update: Added new category X"
git push origin main
```

---

## Troubleshooting

### Problem: "Apps Script Editor" option doesn't appear
**Solution**: 
- Make sure you're using Google Chrome
- Try a different browser if issue persists
- Clear browser cache

### Problem: Authorization fails
**Solution**:
- Sign out of all Google accounts
- Sign back in with the correct account
- Try again

### Problem: Script works but menu doesn't appear
**Solution**:
1. Go back to Script Editor
2. Click Run → Run function → `onOpen`
3. Authorize if prompted
4. Go back to Sheet and refresh
5. The menu should now appear

### Problem: "Could not find amount" error
**Solution**:
- Always include a dollar amount
- Bad: "spent on groceries" ✗
- Good: "spent $50 on groceries" ✓

---

## Configuration

### Adding Custom Categories

**Easy Way** (No coding required):
1. Click **💰 Expense Tracker** → **⚙️ Manage Categories**
2. Add category and subcategory
3. Click **+ Add**

**Hard Way** (Editing the code):
1. Go to Script Editor
2. Find `DEFAULT_CATEGORIES` at the top
3. Add your categories:
```javascript
const DEFAULT_CATEGORIES = {
  'Food': ['Groceries', 'Restaurants', 'Coffee'],
  'Transportation': ['Gas', 'Parking'],
  'YourNewCategory': ['Subcategory1', 'Subcategory2'],
};
```
4. Save and refresh

### Adding Keywords for Better Categorization

Edit the `matchCategory()` function:
```javascript
const keywords = {
  'Food': ['food', 'eat', 'pizza', 'burger', 'cake', 'coffee'],
  'YourCategory': ['keyword1', 'keyword2'],
};
```

---

## First Time Use Checklist

- [ ] Google Sheet created
- [ ] Code.gs copied to Script Editor
- [ ] Script saved and authorized
- [ ] "💰 Expense Tracker" menu appears
- [ ] Test: Add an expense (e.g., "spent $50 on groceries")
- [ ] Check Expenses sheet for the new entry
- [ ] View Summary to see the categorized expense
- [ ] Customize categories if needed

---

## Tips for Success

✅ **Do's**:
- Be specific with descriptions
- Include category keywords
- Use standard currency format
- Test with simple examples first
- Share your GitHub repo with friends

❌ **Don'ts**:
- Don't forget the amount
- Don't use complex language
- Don't delete the "Expenses" or "Categories" sheets
- Don't mix multiple transactions in one entry

---

## Next Steps

1. **Use it daily**: Add expenses as they happen
2. **Review monthly**: Check spending summaries
3. **Customize**: Add categories that match your lifestyle
4. **Share**: Invite friends to collaborate
5. **Improve**: Suggest features or report bugs on GitHub

---

## Need Help?

1. Check the **❓ Help** menu in the Expense Tracker
2. Review README.md in this repository
3. Check GitHub Issues for solutions
4. Ask friends who use it

**Happy tracking! 💰**
