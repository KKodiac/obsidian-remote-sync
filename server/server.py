import os
from cheroot import wsgi
from wsgidav.wsgidav_app import WsgiDAVApp

username = os.environ.get('WEBDAV_USERNAME', '')
password = os.environ.get('WEBDAV_PASSWORD', '')
if not username or not password or ':' in username:
    raise SystemExit('Set WEBDAV_USERNAME (without colon) and WEBDAV_PASSWORD')
config = {
    'provider_mapping': {'/': os.environ.get('WEBDAV_DATA_DIR', '/data')},
    'http_authenticator': {'domain_controller': None, 'accept_basic': True, 'accept_digest': False, 'default_to_digest': False},
    'simple_dc': {'user_mapping': {'*': {username: {'password': password, 'roles': ['admin']}}}},
    'verbose': 1,
    'dir_browser': {'enable': False},
}
wsgi.Server((os.environ.get('WEBDAV_BIND', '127.0.0.1'), 8080), WsgiDAVApp(config)).start()
