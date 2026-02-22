import urllib.request
import urllib.error
import json

url = 'http://127.0.0.1:8000/api/auth/login/'
data = json.dumps({'username': 'Raghu', 'password': 'wrongpassword'}).encode('utf-8')
req = urllib.request.Request(url, data=data, headers={
    'Content-Type': 'application/json',
    'Origin': 'http://localhost:5173',
    'Cookie': 'somecookie=somevalue',
    'Referer': 'http://localhost:5173/login'
})

try:
    with urllib.request.urlopen(req) as res:
        print("Status:", res.status)
        print("Body:", res.read().decode('utf-8'))
except urllib.error.HTTPError as e:
    print("HTTP Error:", e.code)
    try:
        print("Body:", e.read().decode('utf-8'))
    except:
        pass
except Exception as e:
    print("Error:", str(e))
