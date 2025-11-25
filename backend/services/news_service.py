import feedparser
import urllib.parse

class NewsService:
    def get_news(self, symbol: str):
        query = f"{symbol} stock news India"
        encoded_query = urllib.parse.quote_plus(query)
        rss_url = f"https://news.google.com/rss/search?q={encoded_query}&hl=en-IN&gl=IN&ceid=IN:en"
        
        feed = feedparser.parse(rss_url)
        
        
        articles = []
        for entry in feed.entries[:10]:  # Limit to 10 articles
            title = entry.get('title', 'No title')
            link = entry.get('link', '#')
            published = entry.get('published', 'Unknown date')
            
            # Try to get source from different possible locations
            source = "Google News"
            if hasattr(entry, 'source') and hasattr(entry.source, 'title'):
                source = entry.source.title
            elif 'source' in entry and 'title' in entry['source']:
                source = entry['source']['title']
            
            articles.append({
                "title": title,
                "link": link,
                "published": published,
                "source": source
            })
        
        return articles

news_service = NewsService()
