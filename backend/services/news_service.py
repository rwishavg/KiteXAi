import feedparser
import urllib.parse
from datetime import datetime, timedelta
from dateutil import parser

class NewsService:
    def get_news(self, symbol: str):
        query = f"{symbol} stock news India"
        encoded_query = urllib.parse.quote_plus(query)
        rss_url = f"https://news.google.com/rss/search?q={encoded_query}&hl=en-IN&gl=IN&ceid=IN:en"
        
        feed = feedparser.parse(rss_url)
        
        articles = []
        seven_days_ago = datetime.now(datetime.timezone.utc) - timedelta(days=7)

        for entry in feed.entries:
            title = entry.get('title', 'No title')
            link = entry.get('link', '#')
            published_str = entry.get('published', '')
            
            # Parse date
            try:
                published_dt = parser.parse(published_str)
                # Ensure timezone awareness for comparison
                if published_dt.tzinfo is None:
                     published_dt = published_dt.replace(tzinfo=datetime.timezone.utc)
                
                if published_dt < seven_days_ago:
                    continue
            except Exception:
                # If date parsing fails, keep the article (or skip, but safer to keep recent-looking ones)
                pass

            # Try to get source from different possible locations
            source = "Google News"
            if hasattr(entry, 'source') and hasattr(entry.source, 'title'):
                source = entry.source.title
            elif 'source' in entry and 'title' in entry['source']:
                source = entry['source']['title']
            
            articles.append({
                "title": title,
                "link": link,
                "published": published_str,
                "source": source
            })
            
            if len(articles) >= 5: # Limit to 5 relevant articles per stock
                break
        
        return articles

news_service = NewsService()
