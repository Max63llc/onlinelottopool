// Advertising is staged in page-level loaders only. Do not enable until consent and licensing are verified.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Membership is not launched. Never fall through to static assets for these API paths.
    if (url.pathname === "/api/membership" || url.pathname.startsWith("/api/membership/")) {
      return Response.json({error: "Membership service unavailable"}, {status: 503, headers: {"Cache-Control": "no-store"}});
    }
    if (url.pathname === "/api/status") {
      return Response.json({status: "online", apiConfigured: Boolean(env.RAPIDAPI_KEY)});
    }
    return env.ASSETS.fetch(request);
  }
};
