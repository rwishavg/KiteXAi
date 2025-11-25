import os
import kiteconnect
from dotenv import load_dotenv

load_dotenv()

class KiteService:
    def __init__(self):
        self.api_key = os.getenv("KITE_API_KEY")
        self.api_secret = os.getenv("KITE_API_SECRET")
        self.access_token = os.getenv("KITE_ACCESS_TOKEN")
        self.kite = None
        
        if self.api_key:
            self.kite = kiteconnect.KiteConnect(api_key=self.api_key)
            if self.access_token:
                self.kite.set_access_token(self.access_token)

    def get_login_url(self):
        if not self.kite:
            return None
        return self.kite.login_url()

    def generate_session(self, request_token):
        if not self.kite:
            raise Exception("Kite Connect not initialized (Missing API Key)")
        
        data = self.kite.generate_session(request_token, api_secret=self.api_secret)
        self.access_token = data["access_token"]
        self.kite.set_access_token(self.access_token)
        return data

    def get_holdings(self):
        if not self.kite or not self.access_token:
            # Return mock data if no credentials
            return [
                {"tradingsymbol": "HDFCBANK", "quantity": 50, "average_price": 1500.0, "last_price": 1550.0, "pnl": 2500.0, "day_change": 25.0, "day_change_percentage": 1.64},
                {"tradingsymbol": "INFY", "quantity": 20, "average_price": 1400.0, "last_price": 1380.0, "pnl": -400.0, "day_change": -15.0, "day_change_percentage": -1.08},
                {"tradingsymbol": "RELIANCE", "quantity": 10, "average_price": 2400.0, "last_price": 2450.0, "pnl": 500.0, "day_change": 12.0, "day_change_percentage": 0.49},
                {"tradingsymbol": "TATASTEEL", "quantity": 100, "average_price": 120.0, "last_price": 125.0, "pnl": 500.0, "day_change": 2.5, "day_change_percentage": 2.04}
            ]
        try:
            return self.kite.holdings()
        except Exception as e:
            print(f"Error fetching holdings: {e}")
            # Fallback to mock data for demo purposes if API fails
            return [
                {"tradingsymbol": "HDFCBANK", "quantity": 50, "average_price": 1500.0, "last_price": 1550.0, "pnl": 2500.0, "day_change": 25.0, "day_change_percentage": 1.64},
                {"tradingsymbol": "INFY", "quantity": 20, "average_price": 1400.0, "last_price": 1380.0, "pnl": -400.0, "day_change": -15.0, "day_change_percentage": -1.08},
                {"tradingsymbol": "RELIANCE", "quantity": 10, "average_price": 2400.0, "last_price": 2450.0, "pnl": 500.0, "day_change": 12.0, "day_change_percentage": 0.49},
                {"tradingsymbol": "TATASTEEL", "quantity": 100, "average_price": 120.0, "last_price": 125.0, "pnl": 500.0, "day_change": 2.5, "day_change_percentage": 2.04}
            ]
    def get_mutual_funds(self):
        if not self.kite or not self.access_token:
            # Return mock Mutual Fund data
            return [
                {"tradingsymbol": "AXISBLUECHIP", "fund_name": "Axis Bluechip Fund Direct Growth", "quantity": 150.5, "average_price": 45.2, "last_price": 52.8, "pnl": 1143.8, "day_change": 0.5, "day_change_percentage": 0.95},
                {"tradingsymbol": "MIRAEASSET", "fund_name": "Mirae Asset Large Cap Fund", "quantity": 200.0, "average_price": 78.5, "last_price": 85.2, "pnl": 1340.0, "day_change": -0.2, "day_change_percentage": -0.23},
                {"tradingsymbol": "PARAGPARIKH", "fund_name": "Parag Parikh Flexi Cap Fund", "quantity": 100.0, "average_price": 55.0, "last_price": 68.5, "pnl": 1350.0, "day_change": 1.2, "day_change_percentage": 1.78}
            ]
        try:
            # Fetch real Mutual Fund holdings using the dedicated API endpoint
            return self.kite.mf_holdings()
        except Exception as e:
            print(f"Error fetching MF holdings: {e}")
            # Fallback to mock data if API fails (e.g., no access token or network error)
            return [
                {"tradingsymbol": "AXISBLUECHIP", "fund_name": "Axis Bluechip Fund Direct Growth", "quantity": 150.5, "average_price": 45.2, "last_price": 52.8, "pnl": 1143.8, "day_change": 0.5, "day_change_percentage": 0.95},
                {"tradingsymbol": "MIRAEASSET", "fund_name": "Mirae Asset Large Cap Fund", "quantity": 200.0, "average_price": 78.5, "last_price": 85.2, "pnl": 1340.0, "day_change": -0.2, "day_change_percentage": -0.23},
                {"tradingsymbol": "PARAGPARIKH", "fund_name": "Parag Parikh Flexi Cap Fund", "quantity": 100.0, "average_price": 55.0, "last_price": 68.5, "pnl": 1350.0, "day_change": 1.2, "day_change_percentage": 1.78}
            ]
kite_service = KiteService()
