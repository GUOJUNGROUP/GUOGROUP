/**
 * Host-level canonical redirect for the www subdomain.
 *
 * The Worker is otherwise an assets-only site. `ASSETS.fetch` preserves the
 * static asset routing, custom 404 page, `_headers` and `_redirects` behavior.
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.protocol === 'http:' || url.hostname === 'www.mjbiolab.com') {
      url.protocol = 'https:';
      if (url.hostname === 'www.mjbiolab.com') {
        url.hostname = 'mjbiolab.com';
      }
      return Response.redirect(url.toString(), 301);
    }

    return env.ASSETS.fetch(request);
  },
};
