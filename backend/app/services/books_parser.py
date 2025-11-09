"""
Books of Accounts Parser
Parse Excel/CSV files for sales, purchases, expenses and calculate P&L
"""
import pandas as pd
from typing import Dict, Any, Optional
from io import BytesIO

class BooksParser:
    """Parse books of accounts from Excel/CSV files"""
    
    def parse_sales(self, file) -> Dict[str, Any]:
        """
        Parse sales register
        
        Expected columns: Date, Invoice No, Customer Name, Amount
        
        Returns:
        {
            "total_sales": int,
            "details": [{"date": str, "invoice": str, "customer": str, "amount": int}]
        }
        """
        try:
            df = pd.read_excel(file) if file.filename.endswith('.xlsx') else pd.read_csv(file)
            
            # Standardize column names
            df.columns = df.columns.str.lower().str.strip()
            
            # Extract total sales
            if 'amount' in df.columns:
                total_sales = df['amount'].sum()
            else:
                raise ValueError("'amount' column not found in sales register")
            
            # Convert to list of dicts
            details = df.to_dict('records')
            
            return {
                "total_sales": int(total_sales),
                "details": details,
                "row_count": len(df)
            }
        except Exception as e:
            raise ValueError(f"Failed to parse sales register: {str(e)}")
    
    def parse_purchases(self, file) -> Dict[str, Any]:
        """
        Parse purchase register
        
        Expected columns: Date, Invoice No, Vendor Name, Amount
        
        Returns:
        {
            "total_purchases": int,
            "details": [...]
        }
        """
        try:
            df = pd.read_excel(file) if file.filename.endswith('.xlsx') else pd.read_csv(file)
            df.columns = df.columns.str.lower().str.strip()
            
            if 'amount' in df.columns:
                total_purchases = df['amount'].sum()
            else:
                raise ValueError("'amount' column not found in purchase register")
            
            details = df.to_dict('records')
            
            return {
                "total_purchases": int(total_purchases),
                "details": details,
                "row_count": len(df)
            }
        except Exception as e:
            raise ValueError(f"Failed to parse purchase register: {str(e)}")
    
    def parse_expenses(self, file) -> Dict[str, Any]:
        """
        Parse expense ledger
        
        Expected columns: Date, Category, Description, Amount
        
        Returns:
        {
            "total_expenses": int,
            "details": [...],
            "by_category": {"rent": int, "salary": int, ...}
        }
        """
        try:
            df = pd.read_excel(file) if file.filename.endswith('.xlsx') else pd.read_csv(file)
            df.columns = df.columns.str.lower().str.strip()
            
            if 'amount' not in df.columns:
                raise ValueError("'amount' column not found in expense ledger")
            
            total_expenses = df['amount'].sum()
            
            # Group by category if available
            by_category = {}
            if 'category' in df.columns:
                by_category = df.groupby('category')['amount'].sum().to_dict()
            
            details = df.to_dict('records')
            
            return {
                "total_expenses": int(total_expenses),
                "details": details,
                "by_category": by_category,
                "row_count": len(df)
            }
        except Exception as e:
            raise ValueError(f"Failed to parse expense ledger: {str(e)}")
    
    def calculate_pl(
        self,
        sales_data: Optional[Dict] = None,
        purchase_data: Optional[Dict] = None,
        expense_data: Optional[Dict] = None
    ) -> Dict[str, Any]:
        """
        Calculate Profit & Loss statement
        
        Returns:
        {
            "total_sales": int,
            "total_purchases": int,
            "gross_profit": int,
            "total_expenses": int,
            "net_profit": int
        }
        """
        total_sales = sales_data.get('total_sales', 0) if sales_data else 0
        total_purchases = purchase_data.get('total_purchases', 0) if purchase_data else 0
        total_expenses = expense_data.get('total_expenses', 0) if expense_data else 0
        
        gross_profit = total_sales - total_purchases
        net_profit = gross_profit - total_expenses
        
        return {
            "total_sales": total_sales,
            "total_purchases": total_purchases,
            "gross_profit": gross_profit,
            "total_expenses": total_expenses,
            "net_profit": net_profit,
            "profit_margin": round((net_profit / total_sales * 100), 2) if total_sales > 0 else 0
        }
    
    def parse_all(
        self,
        sales_file=None,
        purchase_file=None,
        expense_file=None
    ) -> Dict[str, Any]:
        """Parse all books and return combined P&L"""
        sales_data = self.parse_sales(sales_file) if sales_file else None
        purchase_data = self.parse_purchases(purchase_file) if purchase_file else None
        expense_data = self.parse_expenses(expense_file) if expense_file else None
        
        pl = self.calculate_pl(sales_data, purchase_data, expense_data)
        
        return {
            "sales": sales_data,
            "purchases": purchase_data,
            "expenses": expense_data,
            "profit_loss": pl
        }

