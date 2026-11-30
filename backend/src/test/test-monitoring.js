import { checkEndpoint } from "../services/monitoring.service.js";       // Temporary to test the monitoring urls

const result = await checkEndpoint({
  url: "https://this-domain-does-not-exist.invalid",
  timeout: 10000
});

console.log(result);

