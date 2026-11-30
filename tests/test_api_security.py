"""Run after npm run build. Uses synthetic credentials and no personal data."""
import http.client
import os
from pathlib import Path
import secrets
import subprocess
import time

repo = Path(__file__).resolve().parents[1]
token = secrets.token_hex(32)
env = {**os.environ, 'NODE_ENV': 'production', 'ADMIN_API_TOKEN': token,
       'HOST': '127.0.0.1', 'ALLOWED_HOSTS': '127.0.0.1:3000', 'SQL_HOST': ''}
server = subprocess.Popen(['node', 'server-build/server.cjs'], cwd=repo, env=env,
                          stdout=subprocess.DEVNULL)
def request(path, headers=None, method='GET'):
    c = http.client.HTTPConnection('127.0.0.1', 3000, timeout=3)
    c.request(method, path, headers=headers or {})
    r = c.getresponse()
    status, body = r.status, r.read()
    c.close()
    return status, body
try:
    for attempt in range(50):
        try:
            assert request('/api/health')[0] == 200
            break
        except OSError:
            if server.poll() is not None:
                raise RuntimeError('server failed to start')
            time.sleep(.1)
    for route in ['/api/reports', '/api/REPORTS', '/api/bugs/export', '/api/singing-stats',
                  '/api/singing-stats/md', '/api/audit/status']:
        assert request(route)[0] == 401, route
        assert request(route, {'Authorization': 'Bearer invalid'})[0] == 401, route
    assert request('/api/reports/1', method='DELETE')[0] == 401
    assert request('/api/audit/solve', method='POST')[0] == 401
    assert request('/api/reports', {'Authorization': 'Bearer ' + token})[0] == 200
    assert request('/api/bugs/export', {'Authorization': 'Bearer ' + token})[0] == 200
    assert request('/api/health', {'Host': 'evil.example'})[0] == 403
    assert request('/api/health', {'Origin': 'https://evil.example'})[0] == 403
    for route in ['/data/reports.json', '/SINGING_STATS.md', '/server.cjs', '/server.ts']:
        assert request(route)[0] == 404, route
    assert not (repo/'dist/server.cjs').exists()
    assert not (repo/'dist/server.cjs.map').exists()
    print('PASS: anonymous access blocked, authorized access works, cross-site requests and private files blocked')
finally:
    server.terminate()
    server.wait()
