"""
SOC 2 Compliant Data Encryption for PII
Encrypts sensitive data at rest (PAN, Aadhaar, Bank Details)
"""
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2
from cryptography.hazmat.backends import default_backend
import base64
import os
from typing import Optional
import re


class PIIEncryption:
    """
    Field-level encryption for Personally Identifiable Information (PII)
    Uses Fernet (AES-128-CBC with HMAC-SHA256) for authenticated encryption
    """
    
    def __init__(self, encryption_key: Optional[str] = None):
        """
        Initialize encryption with a key
        
        Args:
            encryption_key: Base64-encoded 32-byte key (or None to generate)
        """
        if encryption_key:
            self.encryption_key = encryption_key.encode() if isinstance(encryption_key, str) else encryption_key
        else:
            # Generate a new key (should be stored securely in production)
            self.encryption_key = Fernet.generate_key()
        
        self.fernet = Fernet(self.encryption_key)
    
    @staticmethod
    def generate_key() -> str:
        """Generate a new encryption key"""
        return Fernet.generate_key().decode()
    
    @staticmethod
    def derive_key_from_password(password: str, salt: bytes = None) -> bytes:
        """
        Derive encryption key from password using PBKDF2
        Use this if you want to derive the key from a master password
        """
        if salt is None:
            salt = os.urandom(16)
        
        kdf = PBKDF2(
            algorithm=hashes.SHA256(),
            length=32,
            salt=salt,
            iterations=100000,
            backend=default_backend()
        )
        
        key = base64.urlsafe_b64encode(kdf.derive(password.encode()))
        return key
    
    def encrypt(self, plaintext: str) -> str:
        """
        Encrypt plaintext data
        
        Args:
            plaintext: Data to encrypt
            
        Returns:
            Base64-encoded encrypted data
        """
        if not plaintext:
            return plaintext
        
        encrypted = self.fernet.encrypt(plaintext.encode())
        return encrypted.decode()
    
    def decrypt(self, ciphertext: str) -> str:
        """
        Decrypt encrypted data
        
        Args:
            ciphertext: Base64-encoded encrypted data
            
        Returns:
            Decrypted plaintext
        """
        if not ciphertext:
            return ciphertext
        
        try:
            decrypted = self.fernet.decrypt(ciphertext.encode())
            return decrypted.decode()
        except Exception as e:
            raise ValueError(f"Decryption failed: {str(e)}")
    
    def encrypt_pan(self, pan: str) -> str:
        """
        Encrypt PAN number
        
        Args:
            pan: PAN number (e.g., ABCDE1234F)
            
        Returns:
            Encrypted PAN
        """
        # Validate PAN format before encryption
        if not re.match(r'^[A-Z]{5}[0-9]{4}[A-Z]{1}$', pan):
            raise ValueError("Invalid PAN format")
        
        return self.encrypt(pan)
    
    def decrypt_pan(self, encrypted_pan: str) -> str:
        """Decrypt PAN number"""
        return self.decrypt(encrypted_pan)
    
    def encrypt_aadhaar(self, aadhaar: str) -> str:
        """
        Encrypt Aadhaar number
        
        Args:
            aadhaar: Aadhaar number (12 digits)
            
        Returns:
            Encrypted Aadhaar
        """
        # Remove any formatting (hyphens, spaces)
        clean_aadhaar = re.sub(r'[\s-]', '', aadhaar)
        
        # Validate Aadhaar format
        if not re.match(r'^\d{12}$', clean_aadhaar):
            raise ValueError("Invalid Aadhaar format")
        
        return self.encrypt(clean_aadhaar)
    
    def decrypt_aadhaar(self, encrypted_aadhaar: str) -> str:
        """Decrypt Aadhaar number"""
        return self.decrypt(encrypted_aadhaar)
    
    def encrypt_bank_account(self, account_number: str) -> str:
        """
        Encrypt bank account number
        
        Args:
            account_number: Bank account number
            
        Returns:
            Encrypted account number
        """
        # Validate account number (9-18 digits)
        if not re.match(r'^\d{9,18}$', account_number):
            raise ValueError("Invalid bank account number format")
        
        return self.encrypt(account_number)
    
    def decrypt_bank_account(self, encrypted_account: str) -> str:
        """Decrypt bank account number"""
        return self.decrypt(encrypted_account)
    
    def encrypt_ifsc(self, ifsc: str) -> str:
        """
        Encrypt IFSC code
        
        Args:
            ifsc: IFSC code (11 characters)
            
        Returns:
            Encrypted IFSC
        """
        # Validate IFSC format
        if not re.match(r'^[A-Z]{4}0[A-Z0-9]{6}$', ifsc.upper()):
            raise ValueError("Invalid IFSC format")
        
        return self.encrypt(ifsc.upper())
    
    def decrypt_ifsc(self, encrypted_ifsc: str) -> str:
        """Decrypt IFSC code"""
        return self.decrypt(encrypted_ifsc)


class PIIMasking:
    """
    Data masking for displaying sensitive information
    Used in logs, UI, and non-sensitive contexts
    """
    
    @staticmethod
    def mask_pan(pan: str) -> str:
        """
        Mask PAN number (show only first 2 and last character)
        
        Example: ABCDE1234F -> AB******F
        """
        if not pan or len(pan) < 10:
            return "**********"
        
        return f"{pan[:2]}{'*' * 6}{pan[-1]}"
    
    @staticmethod
    def mask_aadhaar(aadhaar: str) -> str:
        """
        Mask Aadhaar number (show only last 4 digits)
        
        Example: 123456789012 -> XXXX-XXXX-9012
        """
        # Remove any formatting
        clean = re.sub(r'[\s-]', '', aadhaar)
        
        if not clean or len(clean) < 12:
            return "XXXX-XXXX-XXXX"
        
        return f"XXXX-XXXX-{clean[-4:]}"
    
    @staticmethod
    def mask_bank_account(account_number: str) -> str:
        """
        Mask bank account number (show only last 4 digits)
        
        Example: 1234567890123 -> *********3123
        """
        if not account_number or len(account_number) < 4:
            return "****"
        
        return '*' * (len(account_number) - 4) + account_number[-4:]
    
    @staticmethod
    def mask_email(email: str) -> str:
        """
        Mask email address
        
        Example: john.doe@example.com -> j***@example.com
        """
        if not email or '@' not in email:
            return "***@***.***"
        
        local, domain = email.split('@')
        
        if len(local) <= 1:
            return f"{local}@{domain}"
        
        return f"{local[0]}{'*' * (len(local) - 1)}@{domain}"
    
    @staticmethod
    def mask_phone(phone: str) -> str:
        """
        Mask phone number (show only last 4 digits)
        
        Example: 9876543210 -> ******3210
        """
        if not phone or len(phone) < 4:
            return "****"
        
        return '*' * (len(phone) - 4) + phone[-4:]
    
    @staticmethod
    def mask_ifsc(ifsc: str) -> str:
        """
        Mask IFSC code (show only first 4 characters - bank code)
        
        Example: SBIN0001234 -> SBIN*******
        """
        if not ifsc or len(ifsc) < 11:
            return "****0******"
        
        return f"{ifsc[:4]}{'*' * 7}"


class SecureDataHandler:
    """
    Combined handler for encryption and masking
    Use this in API responses and logging
    """
    
    def __init__(self, encryption_key: str):
        self.encryption = PIIEncryption(encryption_key)
        self.masking = PIIMasking()
    
    def prepare_for_storage(self, data: dict) -> dict:
        """
        Encrypt sensitive fields before database storage
        
        Args:
            data: Dictionary with PII fields
            
        Returns:
            Dictionary with encrypted PII fields
        """
        encrypted_data = data.copy()
        
        # Encrypt PAN if present
        if 'pan' in encrypted_data and encrypted_data['pan']:
            encrypted_data['pan'] = self.encryption.encrypt_pan(encrypted_data['pan'])
        
        # Encrypt Aadhaar if present
        if 'aadhaar' in encrypted_data and encrypted_data['aadhaar']:
            encrypted_data['aadhaar'] = self.encryption.encrypt_aadhaar(encrypted_data['aadhaar'])
        
        # Encrypt bank account if present
        if 'account_number' in encrypted_data and encrypted_data['account_number']:
            encrypted_data['account_number'] = self.encryption.encrypt_bank_account(encrypted_data['account_number'])
        
        # Encrypt IFSC if present
        if 'ifsc_code' in encrypted_data and encrypted_data['ifsc_code']:
            encrypted_data['ifsc_code'] = self.encryption.encrypt_ifsc(encrypted_data['ifsc_code'])
        
        return encrypted_data
    
    def prepare_for_display(self, data: dict, decrypt: bool = False, mask: bool = True) -> dict:
        """
        Prepare data for display (decrypt and optionally mask)
        
        Args:
            data: Dictionary with encrypted PII fields
            decrypt: Whether to decrypt the data
            mask: Whether to mask sensitive data
            
        Returns:
            Dictionary with decrypted/masked PII fields
        """
        display_data = data.copy()
        
        if decrypt:
            # Decrypt PAN
            if 'pan' in display_data and display_data['pan']:
                try:
                    decrypted_pan = self.encryption.decrypt_pan(display_data['pan'])
                    display_data['pan'] = self.masking.mask_pan(decrypted_pan) if mask else decrypted_pan
                except:
                    display_data['pan'] = "**********"
            
            # Decrypt Aadhaar
            if 'aadhaar' in display_data and display_data['aadhaar']:
                try:
                    decrypted_aadhaar = self.encryption.decrypt_aadhaar(display_data['aadhaar'])
                    display_data['aadhaar'] = self.masking.mask_aadhaar(decrypted_aadhaar) if mask else decrypted_aadhaar
                except:
                    display_data['aadhaar'] = "XXXX-XXXX-XXXX"
            
            # Decrypt bank account
            if 'account_number' in display_data and display_data['account_number']:
                try:
                    decrypted_account = self.encryption.decrypt_bank_account(display_data['account_number'])
                    display_data['account_number'] = self.masking.mask_bank_account(decrypted_account) if mask else decrypted_account
                except:
                    display_data['account_number'] = "****"
            
            # Decrypt IFSC
            if 'ifsc_code' in display_data and display_data['ifsc_code']:
                try:
                    decrypted_ifsc = self.encryption.decrypt_ifsc(display_data['ifsc_code'])
                    display_data['ifsc_code'] = self.masking.mask_ifsc(decrypted_ifsc) if mask else decrypted_ifsc
                except:
                    display_data['ifsc_code'] = "****0******"
        
        return display_data


# Utility functions

def generate_encryption_key() -> str:
    """Generate a new encryption key for production use"""
    return PIIEncryption.generate_key()


def encrypt_pii_fields(data: dict, encryption_key: str) -> dict:
    """Quick helper to encrypt PII fields"""
    handler = SecureDataHandler(encryption_key)
    return handler.prepare_for_storage(data)


def decrypt_pii_fields(data: dict, encryption_key: str, mask: bool = True) -> dict:
    """Quick helper to decrypt and optionally mask PII fields"""
    handler = SecureDataHandler(encryption_key)
    return handler.prepare_for_display(data, decrypt=True, mask=mask)

