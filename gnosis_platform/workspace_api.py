"""Private Workspace control plane. No content or recovery-key upload endpoints."""
import base64
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import JSONResponse
from .auth_api import authenticated, guard_origin
from .workspace_keys import get_key_version, get_unlock_key

router = APIRouter(prefix='/api/v1/accounts/workspace', tags=['gnosis-workspace'])
PRIVATE_HEADERS = {'Cache-Control': 'no-store, private', 'Pragma': 'no-cache',
                   'Vary': 'Cookie, Origin', 'X-Content-Type-Options': 'nosniff'}


def private_response(payload):
    return JSONResponse(payload, headers=PRIVATE_HEADERS)


def fail(status, message):
    raise HTTPException(status, message, headers=PRIVATE_HEADERS)


def owner(request: Request):
    # Reuse existing authentication; add no-store even to its error responses.
    try:
        return authenticated(request)
    except HTTPException as exc:
        raise HTTPException(exc.status_code, exc.detail,
                            headers={**(exc.headers or {}), **PRIVATE_HEADERS}) from None


def same_origin(request: Request):
    try:
        guard_origin(request)
    except HTTPException as exc:
        raise HTTPException(exc.status_code, exc.detail,
                            headers={**(exc.headers or {}), **PRIVATE_HEADERS}) from None


async def empty_request(request: Request):
    # The control plane accepts no content or target account identifiers. Do not
    # aggregate a request body in memory. The first nonempty chunk is rejected.
    if request.url.query:
        fail(400, 'Workspace endpoints do not accept query parameters')
    async for chunk in request.stream():
        if chunk:
            fail(400, 'Workspace endpoints do not accept request bodies')


def key_response(account_id, result):
    if result is None:
        fail(409, 'Workspace unlock material not initialized')
    secret, version = result
    return private_response({
        'account_id': account_id,
        'key_version': version,
        'unlock_secret': base64.urlsafe_b64encode(secret).decode('ascii').rstrip('='),
    })


@router.get('/status', dependencies=[Depends(empty_request)])
def status(user: dict = Depends(owner)):
    version = get_key_version(user['account_id'])
    return private_response({'account_id': user['account_id'],
                             'initialized': version is not None,
                             'key_version': version})


@router.post('/initialize', dependencies=[Depends(same_origin), Depends(empty_request)])
def initialize(user: dict = Depends(owner)):
    account_id = user['account_id']
    return key_response(account_id, get_unlock_key(account_id, initialize=True))


@router.post('/unlock', dependencies=[Depends(same_origin), Depends(empty_request)])
def unlock(user: dict = Depends(owner)):
    account_id = user['account_id']
    return key_response(account_id, get_unlock_key(account_id))
