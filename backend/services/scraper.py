import requests
from bs4 import BeautifulSoup

def scrape_api_docs(url: str) -> str:
    response = requests.get(url)
    soup = BeautifulSoup(response.content, 'html.parser')
    
    # Remove unwanted elements
    for element in soup(['script', 'style', 'nav', 'footer']):
        element.decompose()
    
    # Extract text while preserving structure
    text_parts = []
    
    for element in soup.find_all():
        if element.name in ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']:
            text_parts.append(f"\n{element.get_text().strip()}\n")
        elif element.name == 'pre' or element.name == 'code':
            text_parts.append(f"\n```\n{element.get_text().strip()}\n```\n")
        elif element.name == 'p':
            text_parts.append(f"{element.get_text().strip()}\n")
    
    return ''.join(text_parts).strip()

def scrape_url(url: str) -> str:
    res = requests.get(url)
    soup = BeautifulSoup(res.text, "html.parser")
    return soup.get_text()
