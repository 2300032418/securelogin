import urllib.request
import urllib.error
import json

url = 'http://127.0.0.1:8000/api/auth/login/'
data = json.dumps({'username': 'Raghu', 'password': 'Password123!'}).encode('utf-8')
req = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json'})

try:
    with urllib.request.urlopen(req) as res:
        print("Status:", res.status)
        print("Body:", res.read().decode('utf-8'))
        print("Cookies:", res.getheader('Set-Cookie'))
except urllib.error.HTTPError as e:
    print("HTTP Error:", e.code)
    print("Body:", e.read().decode('utf-8'))
except Exception as e:
    print("Error:", str(e))
