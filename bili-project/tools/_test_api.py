import json
import urllib.request
import urllib.parse

BASE = 'http://127.0.0.1:3000'
results = []

def req(method, path, body=None, token=None):
    data = json.dumps(body).encode() if body is not None else None
    headers = {'Content-Type': 'application/json'}
    if token: headers['Authorization'] = 'Bearer ' + token
    r = urllib.request.Request(BASE + path, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(r, timeout=5) as resp:
            return resp.status, json.loads(resp.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode('utf-8'))

def check(name, method, path, body=None, token=None, expect=0):
    status, data = req(method, path, body, token)
    ok = data.get('code') == expect
    results.append({'name': name, 'status': status, 'code': data.get('code'), 'ok': ok,
                    'message': data.get('message'), 'sample': str(data.get('data'))[:160]})
    return data

check('健康检查', 'GET', '/api/health')
check('分类列表', 'GET', '/api/category/list')
v = check('视频列表', 'GET', '/api/video/list?page=1&size=8')
check('视频详情', 'GET', '/api/video/detail?id=1')
check('搜索', 'GET', '/api/video/search?kw=' + urllib.parse.quote('前端'))
check('评论列表', 'GET', '/api/comment/list?videoId=1')
check('未登录访问后台', 'GET', '/api/admin/stat/overview', expect=401)
cap = check('图形验证码', 'GET', '/api/captcha')
login = check('登录', 'POST', '/api/user/login', {'username': 'admin', 'password': 'admin123'})
token = login.get('data', {}).get('token') if login.get('data') else None
check('登录后个人信息', 'GET', '/api/user/profile', token=token)
check('仪表盘统计', 'GET', '/api/admin/stat/overview', token=token)
check('后台视频列表', 'GET', '/api/admin/video/list?page=1&size=8', token=token)
check('后台分区列表', 'GET', '/api/admin/category/list?page=1&size=8', token=token)
check('后台用户列表', 'GET', '/api/admin/user/list?page=1&size=8', token=token)
check('LLM推荐', 'POST', '/api/llm/recommend', {'keyword': '前端'})
add = check('新增分区', 'POST', '/api/admin/category/add', {'name': '测试分区', 'icon': 'star', 'sort': 99}, token=token)
if add.get('code') == 0 and add.get('data'):
    cid = add['data']['id']
    check('编辑分区', 'POST', '/api/admin/category/update', {'id': cid, 'name': '测试分区2', 'icon': 'star', 'sort': 98}, token=token)
    check('删除分区', 'POST', '/api/admin/category/delete', {'id': cid}, token=token)

with open(r'C:\Users\31423\WorkBuddy\2026-11-27-14-54-45\_test_api_result.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)
print('passed', sum(1 for r in results if r['ok']), '/', len(results))
