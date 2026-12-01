import getpass
import secrets

import bcrypt

username = input("Admin username [admin]: ").strip() or "admin"

while True:
    password = getpass.getpass("Admin password (at least 8 characters): ")
    if len(password) < 8:
        print("Too short, try again.")
        continue
    if password != getpass.getpass("Repeat the password: "):
        print("The passwords do not match, try again.")
        continue
    break

hashed = bcrypt.hashpw(password.encode("utf-8")[:72], bcrypt.gensalt()).decode("ascii")

print("\nPaste these lines into backend/.env (replace any old ones):\n")
print(f"ADMIN_USERNAME={username}")
print(f"ADMIN_PASSWORD_HASH='{hashed}'")
print(f"SECRET_KEY={secrets.token_urlsafe(48)}")
print("TOKEN_EXPIRE_MINUTES=60")