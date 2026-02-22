import urllib.request
import urllib.error

url = 'http://127.0.0.1:8000/api/auth/login/'
req = urllib.request.Request(url, method='OPTIONS')
req.add_header('Origin', 'http://localhost:5173')
req.add_header('Access-Control-Request-Method', 'POST')

try:
    with urllib.request.urlopen(req) as res:
        print("Status:", res.status)
        print("Headers:", res.headers)
except urllib.error.HTTPError as e:
    print("HTTP Error:", e.code)
    print("Headers:", e.headers)
except Exception as e:
    print("Error:", str(e))
