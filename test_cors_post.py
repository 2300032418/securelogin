import urllib.request
import urllib.error
import json

url = 'http://127.0.0.1:8000/api/auth/login/'
data = json.dumps({'username': 'Raghu', 'password': 'wrongpassword'}).encode('utf-8')
req = urllib.request.Request(url, data=data, headers={
    'Content-Type': 'application/json',
    'Origin': 'http://localhost:5173'
})

try:
    with urllib.request.urlopen(req) as res:
        print("Status:", res.status)
        print("ACAO:", res.headers.get('Access-Control-Allow-Origin'))
        print("ACAC:", res.headers.get('Access-Control-Allow-Credentials'))
except urllib.error.HTTPError as e:
    print("HTTP Error:", e.code)
    print("ACAO:", e.headers.get('Access-Control-Allow-Origin'))
    print("ACAC:", e.headers.get('Access-Control-Allow-Credentials'))
except Exception as e:
    print("Error:", str(e))
