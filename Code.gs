/**
 * Expense Tracker Agent - Google Apps Script
 * Parses natural language expense input and stores in Google Sheet
 */

// Default categories structure
const DEFAULT_CATEGORIES = {
  'Food': ['Groceries', 'Restaurants', 'Delivery', 'Coffee'],
  'Transportation': ['Gas', 'Parking', 'Public Transit', 'Uber/Lyft', 'Maintenance'],
  'Entertainment': ['Movies', 'Games', 'Concerts', 'Sports'],
  'Utilities': ['Electricity', 'Water', 'Internet', 'Phone'],
  'Shopping': ['Clothing', 'Electronics', 'Home'],
  'Health': ['Medicine', 'Gym', 'Doctor'],
  'Other': []
};

/**
 * Create a custom menu in Google Sheets
 */
function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('💰 Expense Tracker')
    .addItem('📝 Add Expense', 'showAddExpenseDialog')
    .addItem('📊 View Summary', 'showSummaryDialog')
    .addItem('⚙️ Manage Categories', 'showCategoryDialog')
    .addSeparator()
    .addItem('❓ Help', 'showHelp')
    .addToUi();
}

/**
 * Show dialog to add expense via natural language
 */
function showAddExpenseDialog() {
  const html = HtmlService.createHtmlOutput(`
    <style>
      body { font-family: Arial, sans-serif; padding: 15px; }
      input, select { width: 100%; padding: 8px; margin: 8px 0; box-sizing: border-box; }
      button { width: 100%; padding: 10px; margin-top: 10px; cursor: pointer; background-color: #4CAF50; color: white; border: none; border-radius: 4px; }
      button:hover { background-color: #45a049; }
      .info { font-size: 12px; color: #666; margin-bottom: 10px; }
    </style>
    <h2>Add Expense</h2>
    <div class="info">Examples: "I spent $50 on groceries", "100 dollars for gas today", "spent 25 on coffee"</div>
    <textarea id="expenseText" placeholder="Describe your expense in natural language..." style="width: 100%; height: 80px; padding: 8px; margin: 8px 0; box-sizing: border-box;"></textarea>
    <button onclick="parseAndAdd()">💾 Add Expense</button>
    <button onclick="closeDialog()" style="background-color: #f44336;">Cancel</button>
    <div id="result" style="margin-top: 15px; padding: 10px; border-radius: 4px; display: none;"></div>
    <script>
      function parseAndAdd() {
        const text = document.getElementById('expenseText').value;
        if (!text.trim()) {
          alert('Please enter an expense description');
          return;
        }
        google.script.run.withSuccessHandler(function(result) {
          const resultDiv = document.getElementById('result');
          resultDiv.style.display = 'block';
          if (result.success) {
            resultDiv.style.backgroundColor = '#d4edda';
            resultDiv.innerHTML = '<b>✓ Success!</b><br>' + result.message;
            setTimeout(() => google.script.host.close(), 1500);
          } else {
            resultDiv.style.backgroundColor = '#f8d7da';
            resultDiv.innerHTML = '<b>⚠ Error:</b><br>' + result.message;
          }
        }).parseExpense(text);
      }
      function closeDialog() {
        google.script.host.close();
      }
    </script>
  `);
  SpreadsheetApp.getUi().showModalDialog(html, 'Add Expense');
}

/**
 * Parse natural language expense and add to sheet
 */
function parseExpense(expenseText) {
  try {
    const parsed = extractExpenseData(expenseText);
    
    if (!parsed.amount) {
      return { success: false, message: 'Could not find amount. Example: "spent $50 on groceries"' };
    }
    
    // Get or create sheets
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let expenseSheet = ss.getSheetByName('Expenses');
    if (!expenseSheet) {
      initializeSheet();
      expenseSheet = ss.getSheetByName('Expenses');
    }
    
    // Add expense to sheet
    const row = [
      new Date(),
      parsed.amount,
      parsed.category,
      parsed.subcategory,
      parsed.description
    ];
    
    expenseSheet.appendRow(row);
    
    return {
      success: true,
      message: `Added $${parsed.amount} for ${parsed.category}${parsed.subcategory ? ' > ' + parsed.subcategory : ''}: ${parsed.description}`
    };
  } catch (e) {
    return { success: false, message: 'Error: ' + e.toString() };
  }
}

/**
 * Extract expense data from natural language
 */
function extractExpenseData(text) {
  const lowerText = text.toLowerCase();
  
  // Extract amount (handles $100, 100 dollars, 100, etc.)
  const amountMatch = text.match(/\$?\s*(\d+(?:\.\d{2})?)\s*(?:dollars?|bucks?)?/i);
  const amount = amountMatch ? parseFloat(amountMatch[1]) : null;
  
  // Extract category and subcategory
  const { category, subcategory } = matchCategory(text);
  
  // Extract description (remove amount and category keywords)
  let description = text
    .replace(/\$?\s*\d+(?:\.\d{2})?\s*(?:dollars?|bucks?)?/i, '')
    .replace(/spent?|on|for|at|to|buy|purchase/i, '')
    .trim();
  
  if (!description) {
    description = `${category}${subcategory ? ' - ' + subcategory : ''}`;
  }
  
  return {
    amount,
    category: category || 'Other',
    subcategory: subcategory || '',
    description: description.substring(0, 100)
  };
}

/**
 * Match text to category and subcategory
 */
function matchCategory(text) {
  const categories = getCategoryStructure();
  const lowerText = text.toLowerCase();
  
  // Check main categories
  for (const [mainCat, subCats] of Object.entries(categories)) {
    if (lowerText.includes(mainCat.toLowerCase())) {
      // Check subcategories
      for (const subCat of subCats) {
        if (lowerText.includes(subCat.toLowerCase())) {
          return { category: mainCat, subcategory: subCat };
        }
      }
      return { category: mainCat, subcategory: '' };
    }
  }
  
  // Keywords-based matching
  const keywords = {
    'Food': ['food', 'eat', 'lunch', 'dinner', 'breakfast', 'pizza', 'burger', 'cake', 'grocery', 'restaurant', 'coffee', 'tea', 'delivery'],
    'Transportation': ['car', 'gas', 'parking', 'uber', 'lyft', 'taxi', 'transit', 'train', 'bus', 'bike', 'fuel', 'maintenance'],
    'Entertainment': ['movie', 'game', 'concert', 'show', 'music', 'play', 'sports'],
    'Utilities': ['electric', 'water', 'internet', 'phone', 'bill', 'wifi'],
    'Shopping': ['clothes', 'shirt', 'pants', 'shoes', 'electronic', 'phone', 'laptop', 'shop'],
    'Health': ['medicine', 'doctor', 'gym', 'health', 'fitness', 'hospital']
  };
  
  for (const [cat, words] of Object.entries(keywords)) {
    if (words.some(word => lowerText.includes(word))) {
      return { category: cat, subcategory: '' };
    }
  }
  
  return { category: 'Other', subcategory: '' };
}

/**
 * Initialize expense tracking sheet
 */
function initializeSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // Create Expenses sheet
  const expenseSheet = ss.insertSheet('Expenses', 0);
  expenseSheet.appendRow(['Date', 'Amount', 'Category', 'Subcategory', 'Description']);
  expenseSheet.getRange(1, 1, 1, 5).setFontWeight('bold').setBackground('#4CAF50').setFontColor('white');
  expenseSheet.setColumnWidths([150, 80, 100, 100, 200]);
  
  // Create Categories sheet
  const catSheet = ss.insertSheet('Categories', 1);
  catSheet.appendRow(['Main Category', 'Subcategory']);
  catSheet.getRange(1, 1, 1, 2).setFontWeight('bold').setBackground('#2196F3').setFontColor('white');
  
  // Populate default categories
  const categories = getCategoryStructure();
  let row = 2;
  for (const [mainCat, subCats] of Object.entries(categories)) {
    if (subCats.length === 0) {
      catSheet.getRange(row, 1).setValue(mainCat);
      row++;
    } else {
      for (const subCat of subCats) {
        catSheet.getRange(row, 1).setValue(mainCat);
        catSheet.getRange(row, 2).setValue(subCat);
        row++;
      }
    }
  }
  catSheet.setColumnWidths([150, 150]);
}

/**
 * Get category structure from sheet or defaults
 */
function getCategoryStructure() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const catSheet = ss.getSheetByName('Categories');
  
  if (!catSheet) {
    return DEFAULT_CATEGORIES;
  }
  
  const data = catSheet.getRange(2, 1, catSheet.getLastRow() - 1, 2).getValues();
  const categories = {};
  
  data.forEach(row => {
    const main = row[0];
    const sub = row[1];
    if (main) {
      if (!categories[main]) {
        categories[main] = [];
      }
      if (sub) {
        categories[main].push(sub);
      }
    }
  });
  
  return categories;
}

/**
 * Show category management dialog
 */
function showCategoryDialog() {
  const html = HtmlService.createHtmlOutput(`
    <style>
      body { font-family: Arial, sans-serif; padding: 15px; font-size: 12px; }
      input { width: 100%; padding: 8px; margin: 8px 0; box-sizing: border-box; }
      button { padding: 8px 15px; margin: 5px 5px 5px 0; cursor: pointer; }
      .btn-add { background-color: #4CAF50; color: white; border: none; border-radius: 4px; }
      .btn-add:hover { background-color: #45a049; }
      .btn-del { background-color: #f44336; color: white; border: none; border-radius: 4px; }
      table { width: 100%; border-collapse: collapse; margin-top: 10px; }
      th, td { padding: 8px; text-align: left; border-bottom: 1px solid #ddd; }
      th { background-color: #f2f2f2; }
    </style>
    <h3>Manage Categories</h3>
    <div>
      <label>Main Category:</label>
      <input type="text" id="mainCat" placeholder="e.g., Food, Transportation">
      <label>Subcategory (optional):</label>
      <input type="text" id="subCat" placeholder="e.g., Groceries, Gas">
      <button class="btn-add" onclick="addCategory()">+ Add</button>
    </div>
    <div id="catList"></div>
    <script>
      function loadCategories() {
        google.script.run.withSuccessHandler(function(categories) {
          let html = '<table><tr><th>Main Category</th><th>Subcategory</th><th>Action</th></tr>';
          for (const [main, subs] of Object.entries(categories)) {
            if (subs.length === 0) {
              html += '<tr><td>' + main + '</td><td>-</td><td><button class="btn-del" onclick="deleteCategory(\'' + main + '\', \'\'\">Delete</button></td></tr>';
            } else {
              subs.forEach(sub => {
                html += '<tr><td>' + main + '</td><td>' + sub + '</td><td><button class="btn-del" onclick="deleteCategory(\'' + main + '\', \'' + sub + '\'\">Delete</button></td></tr>';
              });
            }
          }
          html += '</table>';
          document.getElementById('catList').innerHTML = html;
        }).getCategoryStructure();
      }
      function addCategory() {
        const main = document.getElementById('mainCat').value;
        const sub = document.getElementById('subCat').value;
        if (!main) { alert('Please enter a main category'); return; }
        google.script.run.withSuccessHandler(function() {
          loadCategories();
          document.getElementById('mainCat').value = '';
          document.getElementById('subCat').value = '';
        }).addCategoryToSheet(main, sub);
      }
      function deleteCategory(main, sub) {
        if (confirm('Delete this category?')) {
          google.script.run.withSuccessHandler(loadCategories).deleteCategoryFromSheet(main, sub);
        }
      }
      loadCategories();
    </script>
  `);
  SpreadsheetApp.getUi().showModalDialog(html, 'Manage Categories');
}

/**
 * Add category to Categories sheet
 */
function addCategoryToSheet(mainCategory, subCategory) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let catSheet = ss.getSheetByName('Categories');
  if (!catSheet) {
    initializeSheet();
    catSheet = ss.getSheetByName('Categories');
  }
  
  const newRow = [mainCategory, subCategory || ''];
  catSheet.appendRow(newRow);
}

/**
 * Delete category from Categories sheet
 */
function deleteCategoryFromSheet(mainCategory, subCategory) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const catSheet = ss.getSheetByName('Categories');
  if (!catSheet) return;
  
  const data = catSheet.getRange(2, 1, catSheet.getLastRow() - 1, 2).getValues();
  for (let i = data.length - 1; i >= 0; i--) {
    if (data[i][0] === mainCategory && data[i][1] === (subCategory || '')) {
      catSheet.deleteRow(i + 2);
      break;
    }
  }
}

/**
 * Show spending summary
 */
function showSummaryDialog() {
  const html = HtmlService.createHtmlOutput(`
    <style>
      body { font-family: Arial, sans-serif; padding: 15px; font-size: 12px; }
      input { padding: 8px; margin: 8px 0; }
      button { padding: 8px 15px; background-color: #2196F3; color: white; border: none; border-radius: 4px; cursor: pointer; }
      button:hover { background-color: #0b7dda; }
      table { width: 100%; border-collapse: collapse; margin-top: 15px; }
      th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
      th { background-color: #f2f2f2; font-weight: bold; }
      .total { font-weight: bold; background-color: #fff9c4; }
    </style>
    <h3>Spending Summary</h3>
    <div>
      <label>Time Period:</label>
      <select id="period" style="padding: 8px; margin: 8px 0;">
        <option value="month">This Month</option>
        <option value="week">This Week</option>
        <option value="all">All Time</option>
      </select>
      <button onclick="loadSummary()">📊 Generate Summary</button>
    </div>
    <div id="summary"></div>
    <script>
      function loadSummary() {
        const period = document.getElementById('period').value;
        google.script.run.withSuccessHandler(function(summary) {
          let html = '<table><tr><th>Category</th><th>Amount</th><th>Transactions</th></tr>';
          let total = 0;
          for (const [cat, amount] of Object.entries(summary.byCategory)) {
            html += '<tr><td>' + cat + '</td><td>$' + amount.toFixed(2) + '</td><td>' + summary.byCount[cat] + '</td></tr>';
            total += amount;
          }
          html += '<tr class="total"><td>TOTAL</td><td>$' + total.toFixed(2) + '</td><td>' + summary.totalCount + '</td></tr>';
          html += '</table>';
          document.getElementById('summary').innerHTML = html;
        }).getSummary(period);
      }
      loadSummary();
    </script>
  `);
  SpreadsheetApp.getUi().showModalDialog(html, 'Spending Summary');
}

/**
 * Get spending summary by category
 */
function getSummary(period) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const expenseSheet = ss.getSheetByName('Expenses');
  
  if (!expenseSheet) {
    return { byCategory: {}, byCount: {}, totalCount: 0 };
  }
  
  const data = expenseSheet.getRange(2, 1, expenseSheet.getLastRow() - 1, 5).getValues();
  const summary = { byCategory: {}, byCount: {}, totalCount: 0 };
  
  const now = new Date();
  let startDate = new Date();
  
  if (period === 'week') {
    startDate.setDate(now.getDate() - 7);
  } else if (period === 'month') {
    startDate.setMonth(now.getMonth());
    startDate.setDate(1);
  }
  
  data.forEach(row => {
    const date = new Date(row[0]);
    if (date >= startDate) {
      const category = row[2];
      const amount = row[1];
      
      summary.byCategory[category] = (summary.byCategory[category] || 0) + amount;
      summary.byCount[category] = (summary.byCount[category] || 0) + 1;
      summary.totalCount++;
    }
  });
  
  return summary;
}

/**
 * Show help
 */
function showHelp() {
  const html = HtmlService.createHtmlOutput(`
    <style>
      body { font-family: Arial, sans-serif; padding: 15px; line-height: 1.6; }
      h3 { color: #2196F3; }
      code { background-color: #f4f4f4; padding: 2px 6px; border-radius: 3px; }
      ul { margin: 10px 0; }
    </style>
    <h2>💰 Expense Tracker Help</h2>
    <h3>📝 How to Add Expenses</h3>
    <p>Use natural language to describe your spending:</p>
    <ul>
      <li><code>I spent $50 on groceries</code></li>
      <li><code>100 dollars for gas</code></li>
      <li><code>spent 25 on coffee today</code></li>
      <li><code>bought a party cake for 75 bucks</code></li>
    </ul>
    <h3>📊 View Summary</h3>
    <p>See spending by category for this month, week, or all time.</p>
    <h3>⚙️ Manage Categories</h3>
    <p>Add or remove categories and subcategories that fit your spending.</p>
    <h3>💡 Tips</h3>
    <ul>
      <li>Be specific: "spent 20 on groceries" is better than "spent 20"</li>
      <li>Include category keywords for better categorization</li>
      <li>You can share this sheet with friends and they can add their own expenses</li>
    </ul>
  `);
  SpreadsheetApp.getUi().showModalDialog(html, 'Help');
}
