"""Petit serveur IMAP chiffré, local et fictif, pour tests/boite.php. python3 faux-imap.py PORT cert.pem messages.json (relu à chaque connexion)."""
import json, re, socketserver, ssl, sys, email
from datetime import datetime, timezone
PORT, CERT, FILE = int(sys.argv[1]), sys.argv[2], sys.argv[3]
class H(socketserver.StreamRequestHandler):
    def out(self, s): self.wfile.write(s if isinstance(s, bytes) else s.encode())
    def handle(self):
        box = json.load(open(FILE)); cur = []; self.out("* OK pret\r\n")
        for raw in self.rfile:
            t, _, c = raw.decode().rstrip("\r\n").partition(" "); u = c.upper()
            if u.startswith("LOGIN"):
                if '"secret-fictif"' not in c: self.out(f"{t} NO refus\r\n"); continue
            elif u.startswith("CAPABILITY"): self.out("* CAPABILITY IMAP4rev1\r\n")
            elif u.startswith("LIST"):
                for f, a in (("INBOX", ""), ("Sent", "\\Sent"), ("Spam", "\\Junk")): self.out(f'* LIST ({a}) "/" "{f}"\r\n')
            elif u.startswith("EXAMINE"): cur = box.get(c.split('"')[1], []); self.out(f"* OK [UIDVALIDITY 7] ok\r\n* OK [UIDNEXT {len(cur) + 1}] ok\r\n")
            elif u.startswith("UID SEARCH"):
                m = re.search(r"UID (\d+):\*", c); a = int(m[1]) if m else 1; self.out("* SEARCH " + " ".join(str(i) for i in range(1, len(cur) + 1) if i >= a) + "\r\n")
            elif u.startswith("UID FETCH"):
                for i in map(int, c.split()[2].split(",")):
                    m = cur[i - 1]; b = m["raw"].encode(); d = datetime.fromtimestamp(m["at"], timezone.utc).strftime("%d-%b-%Y %H:%M:%S +0000")
                    if "HEADER.FIELDS" in u: b = b.split(b"\r\n\r\n")[0] + b"\r\n\r\n"
                    self.out(f'* {i} FETCH (UID {i} INTERNALDATE "{d}" BODY[X] {{{len(b)}}}\r\n'); self.out(b + b")\r\n")
            elif not u.startswith("LOGOUT"): sys.stderr.write("COMMANDE NON PREVUE " + c + "\n"); self.out(f"{t} BAD\r\n"); continue
            self.out(f"{t} OK fait\r\n")
class S(socketserver.ThreadingTCPServer):
    allow_reuse_address = daemon_threads = True
    def get_request(self):
        s, a = super().get_request(); x = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); x.load_cert_chain(CERT); return x.wrap_socket(s, server_side=True), a
S(("127.0.0.1", PORT), H).serve_forever()
