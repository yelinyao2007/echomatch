import os
import json
import random
from datetime import datetime
from flask import Flask, jsonify, send_from_directory, request
from flask_cors import CORS

app = Flask(__name__, static_folder='dist', static_url_path='')
CORS(app)

CACHE_TTL = 60 * 60 * 1000
cache = {}

FRONTEND_DIR = os.path.join(os.path.dirname(__file__), 'dist')
BUILD_DIR = os.path.join(os.path.dirname(__file__), 'dist')

def get_cached(key, bypass=False):
    if bypass:
        return None
    cached = cache.get(key)
    if cached and datetime.now().timestamp() - cached['timestamp'] < CACHE_TTL / 1000:
        return cached['data']
    return None

def set_cache(key, data):
    cache[key] = {'data': data, 'timestamp': datetime.now().timestamp()}

def normalize_item(item, platform):
    return {
        'id': item.get('id') or str(random.random())[2:9],
        'title': item.get('title', ''),
        'heat': item.get('heat') or item.get('hotValue') or 0,
        'url': item.get('url') or item.get('link') or '',
        'excerpt': item.get('excerpt') or item.get('desc') or '',
        'platform': platform,
        'updatedAt': datetime.now().isoformat(),
    }

def fetch_with_cache(key, fetcher, bypass=False):
    if bypass:
        cache.pop(key, None)
    cached = get_cached(key, bypass)
    if cached:
        return cached
    try:
        data = fetcher()
        if data and len(data) > 0:
            set_cache(key, data)
        return data
    except Exception as e:
        old = cache.get(key)
        if old:
            return old['data']
        raise e

mock_topics = [
    {'id': '1', 'title': '有哪些性价比高的智能家居产品推荐？', 'heat': 9852, 'excerpt': '分享你用过的智能家居产品，打造科技感十足的家...'},
    {'id': '2', 'title': '2024 年新能源汽车销量分析及趋势预测', 'heat': 8741, 'excerpt': '新能源市场持续火热，各品牌销量表现亮眼...'},
    {'id': '3', 'title': '职场新人如何快速提升核心竞争力', 'heat': 7623, 'excerpt': '从学生到职场人转变，需要哪些关键能力...'},
    {'id': '4', 'title': 'AI 对教育行业的影响与机遇', 'heat': 6891, 'excerpt': '人工智能如何改变传统教育模式...'},
    {'id': '5', 'title': '如何培养孩子的财商思维', 'heat': 5642, 'excerpt': '金钱观培养要从小抓起...'},
    {'id': '6', 'title': '旅行中遇到的那些有意思的人和事', 'heat': 4521, 'excerpt': '在路上的故事总是让人难忘...'},
    {'id': '7', 'title': '编程入门学习的最佳路径是什么', 'heat': 4236, 'excerpt': '零基础学编程该如何开始...'},
    {'id': '8', 'title': '健康饮食的科学搭配方法', 'heat': 3892, 'excerpt': '吃得健康才是真正的养生...'},
    {'id': '9', 'title': '读书真的能改变一个人吗', 'heat': 3421, 'excerpt': '阅读的力量超乎你的想象...'},
    {'id': '10', 'title': '如何面对生活中的不确定性', 'heat': 2987, 'excerpt': '在焦虑的时代如何保持内心平静...'},
]

def fetch_bilibili():
    import requests
    res = requests.get('https://api.bilibili.com/x/web-interface/ranking/v2?rid=0&type=all')
    json_data = res.json()
    return [normalize_item({
        'id': str(item['aid']),
        'title': item['title'],
        'heat': item['stat']['view'],
        'url': f'https://www.bilibili.com/av{item["aid"]}',
        'excerpt': item['desc'],
    }, 'bilibili') for item in json_data['data']['list']]

def fetch_weibo():
    import requests
    headers = {'Cookie': 'SUB=_2Ak_MjO4b8eMd8FNR3gE5l4X5bC5lQ8fEkG-ln7HiAhXgUM_eiE!yd==; wm=0'}
    res = requests.get('https://weibo.com/ajax/statuses/hot', headers=headers)
    json_data = res.json()
    data = json_data.get('data', {}).get('reco') or json_data.get('data', {}).get('data') or []
    return [normalize_item({
        'id': str(i + 1),
        'title': item.get('word') or item.get('raw_hot') or item.get('note', ''),
        'heat': item.get('num') or item.get('raw_hot') or 0,
        'url': f"https://s.weibo.com{item['scheme']}" if item.get('scheme') else f"https://s.weibo.com/search/?q={item.get('word', '')}",
        'excerpt': '',
    }, 'weibo') for i, item in enumerate(data[:20])]

def fetch_baidu():
    import requests
    res = requests.get('https://top.baidu.com/api?bx=1&pn=0')
    json_data = res.json()
    return [normalize_item({
        'id': str(i + 1),
        'title': item['word'],
        'heat': item['rawHot'],
        'url': f"https://www.baidu.com/s?wd={item['word']}",
        'excerpt': item.get('desc', ''),
    }, 'baidu') for i, item in enumerate(json_data['result']['cards'][0]['data'])]

def fetch_douyin():
    import requests
    res = requests.get('https://www.douyin.com/aweme/v1/web/hot/search/list/')
    json_data = res.json()
    return [normalize_item({
        'id': str(item['word_id']),
        'title': item['word'],
        'heat': item['hot_value'],
        'url': f"https://www.douyin.com/search/{item['word']}",
        'excerpt': '',
    }, 'douyin') for item in json_data['data']['word_list']]

@app.route('/api/health')
def health():
    return jsonify({'status': 'ok'})

@app.route('/api/hotlist')
def hotlist():
    return jsonify({'topics': mock_topics, 'lastUpdated': datetime.now().isoformat()})

@app.route('/api/circles')
def circles():
    circle_topics = [{**t, 'id': f"circle-{t['id']}"} for t in mock_topics[:5]]
    return jsonify({'topics': circle_topics, 'lastUpdated': datetime.now().isoformat()})

@app.route('/api/bilibili')
def bilibili():
    try:
        data = fetch_with_cache('bilibili', fetch_bilibili)
        return jsonify({'topics': data, 'lastUpdated': datetime.now().isoformat()})
    except Exception as e:
        return jsonify({'topics': mock_topics, 'lastUpdated': datetime.now().isoformat(), 'error': str(e)})

@app.route('/api/weibo')
def weibo():
    try:
        data = fetch_with_cache('weibo', fetch_weibo)
        return jsonify({'topics': data, 'lastUpdated': datetime.now().isoformat()})
    except Exception as e:
        return jsonify({'topics': mock_topics, 'lastUpdated': datetime.now().isoformat(), 'error': str(e)})

@app.route('/api/baidu')
def baidu():
    try:
        data = fetch_with_cache('baidu', fetch_baidu)
        return jsonify({'topics': data, 'lastUpdated': datetime.now().isoformat()})
    except Exception as e:
        return jsonify({'topics': mock_topics, 'lastUpdated': datetime.now().isoformat(), 'error': str(e)})

@app.route('/api/douyin')
def douyin():
    try:
        data = fetch_with_cache('douyin', fetch_douyin)
        return jsonify({'topics': data, 'lastUpdated': datetime.now().isoformat()})
    except Exception as e:
        return jsonify({'topics': mock_topics, 'lastUpdated': datetime.now().isoformat(), 'error': str(e)})

@app.route('/api/analyze', methods=['POST'])
def analyze():
    return jsonify({'tags': ['AI', '智能家居', '编程', '机器学习'], 'summary': '分析完成'})

@app.route('/api/matches', methods=['POST'])
def matches():
    users = [
        {'id': '1', 'name': '科技达人', 'avatar': 'https://api.dicebear.com/7.x/avataaars/svg?seed=tech1', 'interests': ['AI', '智能家居', '编程'], 'matchScore': 92, 'iceBreakerTopics': ['你用过哪些智能家居产品？', '如何入门AI编程？']},
        {'id': '2', 'name': '职场小白', 'avatar': 'https://api.dicebear.com/7.x/avataaars/svg?seed=work1', 'interests': ['职场成长', '求职', '技能提升'], 'matchScore': 85, 'iceBreakerTopics': ['职场新人如何快速成长？', '有没有推荐的求职渠道？']},
        {'id': '3', 'name': '宝爸辣妈', 'avatar': 'https://api.dicebear.com/7.x/avataaars/svg?seed=parent1', 'interests': ['育儿', '财商教育', '家庭教育'], 'matchScore': 78, 'iceBreakerTopics': ['孩子几岁开始学财商？', '如何培养孩子阅读习惯？']},
    ]
    return jsonify(users)

@app.route('/api/roundtables')
def roundtables():
    return jsonify([{
        'id': '1',
        'topic': 'AI 对教育行业的影响',
        'users': [{'id': 'ai-host', 'name': 'AI 主持人', 'avatar': 'https://api.dicebear.com/7.x/bottts/svg?seed=ai-host', 'isAI': True}],
        'messages': [],
        'status': 'active',
        'createdAt': datetime.now().isoformat()
    }])

@app.route('/api/roundtables', methods=['POST'])
def create_roundtable():
    data = request.json or {}
    return jsonify({
        'id': str(random.randint(100000, 999999)),
        'topic': data.get('topic', ''),
        'users': data.get('users', []),
        'messages': [],
        'status': 'active',
        'createdAt': datetime.now().isoformat()
    })

@app.route('/')
def index():
    return send_from_directory(BUILD_DIR, 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    if os.path.exists(os.path.join(BUILD_DIR, path)):
        return send_from_directory(BUILD_DIR, path)
    return send_from_directory(BUILD_DIR, 'index.html')

if __name__ == '__main__':
    import requests
    PORT = int(os.environ.get('PORT', 3001))
    print(f"Server running on http://localhost:{PORT}")
    print(f"Serving frontend from: {BUILD_DIR}")
    app.run(host='0.0.0.0', port=PORT, debug=True)