// Legacy playInfo relay: returns KuGou's public playInfo JSON for a hash.
module.exports = async (params) => {
  const hash = String(params.hash || '');
  if (!/^[0-9a-fA-F]{16,64}$/.test(hash)) {
    return { status: 400, body: { status: 0, error: 'invalid hash' } };
  }
  const headers = {
    'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    Referer: 'https://m.kugou.com/',
    Accept: 'application/json',
  };
  const urls = [
    `https://m.kugou.com/app/i/getSongInfo.php?cmd=playInfo&hash=${hash}`,
    `https://www.kugou.com/yy/index.php?r=play/getdata&hash=${hash}`,
  ];
  let last = null;
  for (const url of urls) {
    try {
      const response = await fetch(url, { headers });
      if (!response.ok) continue;
      const data = await response.json();
      const playUrl = (data && data.url) || (data && data.data && data.data.play_url) || '';
      if (playUrl) return { status: 200, body: { status: 1, url: playUrl } };
      last = data;
    } catch (e) { /* try next */ }
  }
  return { status: 502, body: { status: 0, error: '该歌曲为付费/VIP 或被酷狗风控拦截', upstream: last } };
};
