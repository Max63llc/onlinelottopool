const ADVERTISING_ENABLED = false;
const PRODUCTION_HOST = "www.onlinelottopool.com";
const ADSENSE_CLIENT = "ca-pub-6141688075549025";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/status") {
      return Response.json({
        status: "online",
        apiConfigured: Boolean(env.RAPIDAPI_KEY)
      });
    }

    const response = await env.ASSETS.fetch(request);

    if (
      !ADVERTISING_ENABLED ||
      url.hostname !== PRODUCTION_HOST ||
      request.method !== "GET" ||
      response.status !== 200 ||
      !response.headers.get("content-type")?.includes("text/html")
    ) {
      return response;
    }

    return new HTMLRewriter()
      .on("head", {
        element(element) {
          element.append(
            `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>`,
            { html: true }
          );
        }
      })
      .transform(response);
  }
};
