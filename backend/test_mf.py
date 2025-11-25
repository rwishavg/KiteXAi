import os
import kiteconnect
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

api_key = os.getenv("KITE_API_KEY")
access_token = os.getenv("KITE_ACCESS_TOKEN")

if not api_key or not access_token:
    print("Error: KITE_API_KEY or KITE_ACCESS_TOKEN not found in .env")
    print("Please ensure you have logged in via the app or manually set these variables.")
    exit(1)

try:
    kite = kiteconnect.KiteConnect(api_key=api_key)
    kite.set_access_token(access_token)

    print("Fetching Mutual Fund holdings...")
    holdings = kite.mf_holdings()
    
    if not holdings:
        print("No Mutual Fund holdings found.")
    else:
        print(f"Found {len(holdings)} holdings:")
        for h in holdings:
            print(h)

except Exception as e:
    print(f"Error fetching holdings: {e}")
