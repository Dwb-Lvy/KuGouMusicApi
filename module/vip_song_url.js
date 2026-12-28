// VIP song URL relay: song/url/new first, then song/url, forwarding the caller's cookie (token/userid/dfid/vip_token) unchanged.
const songUrlNew = require('./song_url_new');
const songUrl = require('./song_url');

const pickUrl = (body) => {
  if (!body || typeof body !== 'object') return '';
  const candidates = [body.url, body.backup_url, body.data && body.data.url, body.data && body.data.backup_url];
  for (const c of candidates) {
    if (typeof c === 'string' && c.startsWith('http')) return c;
    if (Array.isArray(c) && typeof c[0] === 'string' && c[0].startsWith('http')) return c[0];
  }
  return '';
};

module.exports = async (params, useAxios) => {
  const attempts = [];
  for (const [name, fn] of [['song_url_new', songUrlNew], ['song_url', songUrl]]) {
    try {
      const answer = await fn(params, useAxios);
      const body = answer && answer.body ? answer.body : answer;
      const url = pickUrl(body);
      if (url) return { status: 200, body: { status: 1, url, via: name }, cookie: answer && answer.cookie };
      attempts.push({ via: name, errcode: body && (body.errcode || body.error_code), error: body && (body.error || body.error_msg) });
    } catch (e) {
      attempts.push({ via: name, error: String(e && e.message || e) });
    }
  }
  return { status: 502, body: { status: 0, error: '该歌曲为付费/VIP 或被酷狗风控拦截', attempts } };
};
