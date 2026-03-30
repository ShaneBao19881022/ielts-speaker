const crypto = require('crypto');

module.exports = async (req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { appId, appSecret } = req.query;

  if (!appId || !appSecret) {
    return res.status(400).json({ error: 'Missing appId or appSecret' });
  }

  try {
    // Get access token
    const tokenUrl = `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${appId}&secret=${appSecret}`;
    const tokenResponse = await fetch(tokenUrl);
    const tokenData = await tokenResponse.json();

    if (tokenData.errcode) {
      return res.status(400).json({ error: tokenData.errmsg });
    }

    const accessToken = tokenData.access_token;

    // Get JS-SDK ticket
    const ticketUrl = `https://api.weixin.qq.com/cgi-bin/get_jsapi_ticket?access_token=${accessToken}`;
    const ticketResponse = await fetch(ticketUrl);
    const ticketData = await ticketResponse.json();

    if (ticketData.errcode) {
      return res.status(400).json({ error: ticketData.errmsg });
    }

    const ticket = ticketData.ticket;

    // Generate signature
    const timestamp = Math.floor(Date.now() / 1000);
    const nonceStr = crypto.randomBytes(16).toString('hex');
    const url = req.query.url || 'https://example.com/';

    const signature = crypto.createHash('sha1')
      .update([
        `jsapi_ticket=${ticket}`,
        `timestamp=${timestamp}`,
        `noncestr=${nonceStr}`,
        `url=${url}`
      ].sort().join('&'))
      .digest('hex');

    res.json({
      appId: appId,
      timestamp: timestamp,
      nonceStr: nonceStr,
      signature: signature
    });

  } catch (error) {
    console.error('WeChat API error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
