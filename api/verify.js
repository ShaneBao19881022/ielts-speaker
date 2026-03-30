const crypto = require('crypto');

module.exports = async (req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { signature, timestamp, nonce, echostr } = req.query;

  // 微信公众号验证配置
  const TOKEN = process.env.WECHAT_TOKEN || 'your_token_here';

  // 验证请求来源
  if (signature && timestamp && nonce) {
    const arr = [TOKEN, timestamp, nonce].sort();
    const str = arr.join('');
    const sha1 = crypto.createHash('sha1').update(str).digest('hex');

    if (sha1 === signature) {
      // 验证成功，返回 echostr
      return res.status(200).send(echostr);
    } else {
      // 验证失败
      return res.status(403).send('Verification failed');
    }
  }

  // 处理POST请求（微信服务器推送的消息）
  if (req.method === 'POST') {
    const { ToUserName, FromUserName, CreateTime, MsgType, Content, MsgId } = req.body;

    // 自动回复
    const reply = `<xml>
      <ToUserName><![CDATA[${FromUserName}]]></ToUserName>
      <FromUserName><![CDATA[${ToUserName}]]></FromUserName>
      <CreateTime>${CreateTime}</CreateTime>
      <MsgType><![CDATA[text]]></MsgType>
      <Content><![CDATA[欢迎使用IELTS Speaker！请访问网页版使用完整功能。]]></Content>
    </xml>`;

    return res.status(200).send(reply);
  }

  res.status(200).send('IELTS Speaker API');
};
