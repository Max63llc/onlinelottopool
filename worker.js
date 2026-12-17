// Advertising is staged in page-level loaders only. Do not enable until consent and licensing are verified.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/status") {
      return Response.json({status: "online", apiConfigured: Boolean(env.RAPIDAPI_KEY)});
    }
    return env.ASSETS.fetch(request);
  }
};
