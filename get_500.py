import urllib.request, urllib.error, re, json
url = 'http://127.0.0.1:8000/api/auth/login/'
data = json.dumps({'username': 'Raghu', 'password': 'Password123!'}).encode('utf-8')
req = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json'})
try:
    urllib.request.urlopen(req)
except urllib.error.HTTPError as e:
    body = e.read().decode('utf-8', errors='ignore')
    m = re.search(r'Exception Value:(.*?)</pre>', body, re.DOTALL)
    if m:
        print("EXCEPTION:", m.group(1).strip())
    else:
        title = re.search(r'<title>(.*?)</title>', body, re.IGNORECASE)
        print("Title:", title.group(1) if title else "No match")
