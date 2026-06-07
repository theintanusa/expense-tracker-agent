# 💰 Expense Tracker Agent

A natural language expense tracking tool powered by Google Sheets and Apps Script. Seamlessly add your daily expenses by speaking naturally, and get instant spending summaries by category.

## ✨ Features

- **Natural Language Input**: "I spent $100 on groceries" → Automatically categorized and stored
- **Smart Categorization**: Pre-configured categories with customizable subcategories
- **Spending Summaries**: View expenses by category for this month, week, or all time
- **Category Management**: Add, remove, or customize categories for your needs
- **Multi-User Support**: Share with friends who can add their own expenses
- **Google Sheets Integration**: All data stored in your Google Sheet

## 📋 Default Categories

- 🍔 **Food**: Groceries, Restaurants, Delivery, Coffee
- 🚗 **Transportation**: Gas, Parking, Public Transit, Uber/Lyft, Maintenance
- 🎬 **Entertainment**: Movies, Games, Concerts, Sports
- 💡 **Utilities**: Electricity, Water, Internet, Phone
- 🛍️ **Shopping**: Clothing, Electronics, Home
- 🏥 **Health**: Medicine, Gym, Doctor
- 📌 **Other**: Catch-all category

## 🚀 Quick Start

### Step 1: Create a Google Sheet
1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new blank spreadsheet
3. Name it "Expense Tracker"

### Step 2: Add the Script
1. Click **Tools** → **Script Editor**
2. Copy the entire contents of `Code.gs` from this repository
3. Paste into the Apps Script editor
4. Click **Save**
5. Refresh your Google Sheet

### Step 3: Start Tracking!
1. You'll see a **💰 Expense Tracker** menu at the top
2. Click **📝 Add Expense**
3. Type naturally: *"I spent $50 on groceries"*
4. Click **💾 Add Expense**

## 💡 Usage Examples

### Adding Expenses
```
"I spent $100 on a party cake"
→ Category: Food | Amount: $100 | Description: party cake

"25 dollars for coffee"
→ Category: Food | Subcategory: Coffee | Amount: $25

"100 bucks gas"
→ Category: Transportation | Subcategory: Gas | Amount: $100

"spent $75 on uber"
→ Category: Transportation | Subcategory: Uber/Lyft | Amount: $75
```

### Viewing Summary
1. Click **💰 Expense Tracker** → **📊 View Summary**
2. Select time period: This Month, This Week, or All Time
3. See breakdown by category with totals

### Customizing Categories
1. Click **💰 Expense Tracker** → **⚙️ Manage Categories**
2. Add new categories (e.g., "Pets", "Travel")
3. Add subcategories as needed
4. Delete categories you don't use

## 📊 How It Works

### Natural Language Processing
The script uses keyword matching to automatically:
- **Extract amount**: Recognizes $, dollars, bucks
- **Detect category**: Matches against category names and keywords
- **Identify subcategory**: Looks for specific subcategory keywords
- **Generate description**: Cleans up the natural language input

### Data Storage
- **Expenses Sheet**: Stores all transactions with Date, Amount, Category, Subcategory, Description
- **Categories Sheet**: Manages your custom category structure

## 🔄 Sharing with Friends

1. Share your Google Sheet normally
2. Friends can add their own expenses
3. Each person's expenses are categorized automatically
4. View combined spending summaries

**Note**: Consider creating separate sheets for each person if you want individual tracking.

## ⚙️ Advanced Features

### Customization
Edit `DEFAULT_CATEGORIES` in `Code.gs` to change default categories:
```javascript
const DEFAULT_CATEGORIES = {
  'YourCategory': ['Subcategory1', 'Subcategory2'],
  // ...
};
```

### Keywords
The script includes keyword matching for better categorization. Add more keywords in the `matchCategory()` function:
```javascript
const keywords = {
  'Food': ['food', 'eat', 'pizza', 'burger', ...],
  // ...
};
```

## 🐛 Troubleshooting

### "Could not find amount"
- Make sure to include a dollar amount in your expense description
- Example: "spent **$50** on groceries" ✅

### Category not recognized
- Check the Categories sheet for available categories
- Add new categories using **Manage Categories**
- Add keywords to the script for better matching

### Script not appearing
- Refresh the Google Sheet (F5 or Cmd+R)
- Check that the script was saved properly
- Make sure you're using Google Chrome or similar browser

## 📝 File Structure

```
expense-tracker-agent/
├── Code.gs           # Main Apps Script (copy to Google Sheet)
├── README.md         # This file
└── SETUP.md          # Detailed setup instructions
```

## 🛠️ Technical Stack

- **Google Sheets**: Data storage
- **Google Apps Script**: Natural language processing and automation
- **HTML/CSS/JavaScript**: User interfaces

## 📄 License

MIT License - Feel free to use, modify, and share!

## 🤝 Contributing

Found a bug or have a feature idea? Feel free to open an issue or pull request!

## 💬 Support

For questions or issues:
1. Check the **❓ Help** menu in the tool
2. Review **Troubleshooting** section above
3. Check existing issues in this repository
4. Ask friends who use it

---

**Happy tracking! 💸**
