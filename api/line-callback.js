export default async function handler(req, res) {
  const { code } = req.query;
  if (!code) return res.redirect('/?error=no_code');

  const protocol = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers.host;
  const redirectUri = ${protocol}://${host}/api/line-callback;

  try {
    const tokenRes = await fetch('https://line.me', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: redirectUri,
        client_id: '2012819476',
        client_secret: process.env.LINE_CHANNEL_SECRET || '0563800d023a1e172e9793d671280f26',
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) return res.redirect('/?error=token_failed');

    const profileRes = await fetch('https://line.me', {
      headers: { Authorization: Bearer ${tokenData.access_token} },
    });

    const profile = await profileRes.json();
    const params = new URLSearchParams({
      line_name: profile.displayName || '',
      line_pic: profile.pictureUrl || '',
    });

    return res.redirect(/?${params.toString()});
  } catch (err) {
    return res.redirect('/?error=server_error');
  }
}