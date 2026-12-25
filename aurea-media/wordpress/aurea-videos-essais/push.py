import sys,json,base64,os
from cryptography.hazmat.primitives.asymmetric import ec,utils
from cryptography.hazmat.primitives import serialization as s,hashes
import http_ece
u=lambda b:base64.urlsafe_b64encode(b).decode().rstrip('='); d=lambda t:base64.urlsafe_b64decode(t+'='*(-len(t)%4))
f=sys.argv[2]
if sys.argv[1]=='cles':
    k=ec.generate_private_key(ec.SECP256R1()); a=os.urandom(16)
    json.dump({'pem':k.private_bytes(s.Encoding.PEM,s.PrivateFormat.PKCS8,s.NoEncryption()).decode(),'auth':u(a),'p256dh':u(k.public_key().public_bytes(s.Encoding.X962,s.PublicFormat.UncompressedPoint))},open(f,'w'))
else:
    k=json.load(open(f)); pk=s.load_pem_private_key(k['pem'].encode(),None)
    for l in open(sys.argv[3]):
        m=json.loads(l); print('MSG',http_ece.decrypt(base64.b64decode(m['b']),private_key=pk,auth_secret=d(k['auth']),version='aes128gcm').decode())
        t,pub=m['h']['Authorization'][8:].split(', k='); h,c,g=t.split('.'); g=d(g)
        ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(),d(pub)).verify(utils.encode_dss_signature(int.from_bytes(g[:32],'big'),int.from_bytes(g[32:],'big')),(h+'.'+c).encode(),ec.ECDSA(hashes.SHA256()))
    print('VAPID ok',d(c).decode(),{x:m['h'][x] for x in('TTL','Urgency','Content-Encoding')})
