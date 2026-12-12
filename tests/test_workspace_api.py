"""Offline integration tests using real Gnosis registration and session auth."""
import base64
import os
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
from pathlib import Path
from unittest.mock import patch
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from cryptography.hazmat.primitives import serialization
from fastapi import FastAPI
from fastapi.testclient import TestClient
from gnosis_platform.auth_api import router as auth_router, COOKIE
from gnosis_platform.db import connect, migrate
from gnosis_platform.identity import b64e, register, challenge, verify, revoke
from gnosis_platform.workspace_api import router
from gnosis_platform.workspace_keys import get_unlock_key

PREFIX = '/api/v1/accounts/workspace'
ORIGIN = 'https://gnosis.bot'

class WorkspaceTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.db_path = Path(temp.name) / 'test.db'
        env = patch.dict(os.environ, {'GNOSIS_DB_PATH': str(self.db_path),
                                     'GNOSIS_WEB_ORIGIN': ORIGIN})
        env.start(); self.addCleanup(env.stop)
        with closing(connect()) as db:
            migrate(db)
        app = FastAPI()
        app.include_router(auth_router)
        app.include_router(router)
        self.client = TestClient(app, base_url=ORIGIN)
        self.addCleanup(self.client.close)
        self.a, self.token_a = self.create_account()
        self.b, self.token_b = self.create_account()

    def create_account(self):
        private = Ed25519PrivateKey.generate()
        public = b64e(private.public_key().public_bytes(serialization.Encoding.Raw,
                                                       serialization.PublicFormat.Raw))
        with closing(connect()) as db:
            account = register(db, public)['account_id']
            issued = challenge(db, account)
            verified = verify(db, account, issued['challenge_id'], issued['message'],
                              b64e(private.sign(issued['message'].encode())))
        return account, verified['session_token']

    def as_user(self, token):
        self.client.cookies.clear()
        if token:
            self.client.cookies.set(COOKIE, token)

    def post(self, action, **kwargs):
        kwargs.setdefault('headers', {'Origin': ORIGIN})
        return self.client.post(PREFIX + '/' + action, **kwargs)

    def test_auth_required_and_origin_guard(self):
        self.as_user(None)
        for action in ('initialize', 'unlock'):
            r = self.post(action)
            self.assertEqual(r.status_code, 401)
            self.assertIn('no-store', r.headers['cache-control'])
        self.assertEqual(self.client.get(PREFIX + '/status').status_code, 401)
        self.as_user(self.token_a)
        for headers in ({}, {'Origin': 'https://example.org'}):
            self.assertEqual(self.post('initialize', headers=headers).status_code, 403)
        self.assertFalse(self.client.get(PREFIX + '/status').json()['initialized'])

    def test_initialize_idempotent_and_status_secret_free(self):
        self.as_user(self.token_a)
        self.assertEqual(self.post('unlock').status_code, 409)
        r = self.post('initialize')
        self.assertEqual(r.status_code, 200)
        self.assertIn('no-store', r.headers['cache-control'])
        data = r.json()
        self.assertEqual(data['account_id'], self.a)
        self.assertEqual(data['key_version'], 1)
        self.assertEqual(len(base64.urlsafe_b64decode(data['unlock_secret'] + '=')), 32)
        self.assertEqual(self.post('initialize').json(), data)
        self.assertEqual(self.post('unlock').json(), data)
        status = self.client.get(PREFIX + '/status')
        self.assertEqual(status.json(), {'account_id': self.a, 'initialized': True, 'key_version': 1})
        self.assertIn('no-store', status.headers['cache-control'])

    def test_account_isolation_and_no_payload(self):
        self.as_user(self.token_a)
        a = self.post('initialize').json()
        self.as_user(self.token_b)
        self.assertEqual(self.post('unlock').status_code, 409)
        self.assertEqual(self.post('initialize', json={'account_id': self.a}).status_code, 400)
        self.assertEqual(self.post('initialize?account_id=' + self.a).status_code, 400)
        b = self.post('initialize').json()
        self.assertEqual(b['account_id'], self.b)
        self.assertNotEqual(a['unlock_secret'], b['unlock_secret'])
        self.as_user(self.token_a)
        self.assertEqual(self.post('unlock').json(), a)

    def test_revoked_session_cannot_unlock(self):
        self.as_user(self.token_a)
        self.assertEqual(self.post('initialize').status_code, 200)
        with closing(connect()) as db:
            revoke(db, self.token_a)
        self.assertEqual(self.post('unlock').status_code, 401)

    def test_concurrent_initialization(self):
        with ThreadPoolExecutor(max_workers=4) as pool:
            values = list(pool.map(lambda _: get_unlock_key(self.a, initialize=True), range(12)))
        self.assertTrue(all(v == values[0] for v in values))
        with closing(connect()) as db:
            self.assertEqual(db.execute('SELECT count(*) FROM workspace_unlock_keys').fetchone()[0], 1)

    def test_migration_is_additive(self):
        with closing(connect()) as db:
            self.assertEqual(migrate(db), [])
            self.assertEqual(db.execute('SELECT count(*) FROM accounts').fetchone()[0], 2)
            self.assertEqual(db.execute('SELECT sum(available) FROM credit_accounts').fetchone()[0], 0)

if __name__ == '__main__':
    unittest.main()
