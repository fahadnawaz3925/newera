with open('/home/ubuntu/youtube-streamer/server.js', 'r', encoding='utf-8') as f:
    c = f.read()

target = "app.use('/sapar', express.static('/home/ubuntu/SAPAR BRANDS VEDIOS'));"
replacement = """app.use('/sapar', express.static('/home/ubuntu/SAPAR BRANDS VEDIOS'));
app.use('/thegruns', express.static('/home/ubuntu/thegruns.co'));
app.use('/thegruns.co', express.static('/home/ubuntu/thegruns.co'));"""

if "app.use('/thegruns'," not in c:
    c = c.replace(target, replacement)
    with open('/home/ubuntu/youtube-streamer/server.js', 'w', encoding='utf-8') as f:
        f.write(c)
    print('Updated server.js with thegruns routes')
else:
    print('thegruns routes already present')
