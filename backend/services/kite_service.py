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

kite_service = KiteService()
