"""Stable, account-specific server unlock factor. Never a workspace decryption key."""
import secrets
from contextlib import closing
from .db import connect


def get_unlock_key(account_id: str, *, initialize: bool = False):
    # Single atomic insertion in SQLite autocommit mode; concurrent initialization
    # must return the same committed value and must never rotate an existing key.
    with closing(connect()) as db:
        if initialize:
            db.execute(
                'INSERT INTO workspace_unlock_keys(account_id, unlock_secret) '
                'VALUES (?, ?) ON CONFLICT(account_id) DO NOTHING',
                (account_id, secrets.token_bytes(32)),
            )
        row = db.execute(
            'SELECT unlock_secret, key_version FROM workspace_unlock_keys WHERE account_id=?',
            (account_id,),
        ).fetchone()
        return (bytes(row['unlock_secret']), row['key_version']) if row else None


def get_key_version(account_id: str):
    with closing(connect()) as db:
        row = db.execute(
            'SELECT key_version FROM workspace_unlock_keys WHERE account_id=?',
            (account_id,),
        ).fetchone()
        return row['key_version'] if row else None
