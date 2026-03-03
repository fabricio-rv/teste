export async function clientIP(): Promise<{ ip: string; browser: string }> {
  try {
    const response = await fetch("https://api.ipify.org?format=json");
    const data = await response.json();

    const userAgent = navigator.userAgent;
    let browser = "Unknown";

    if (userAgent.includes("Chrome") && !userAgent.includes("Edg")) {
      browser = "Google Chrome";
    } else if (userAgent.includes("Firefox")) {
      browser = "Mozilla Firefox";
    } else if (userAgent.includes("Safari") && !userAgent.includes("Chrome")) {
      browser = "Safari";
    } else if (userAgent.includes("Edg")) {
      browser = "Microsoft Edge";
    } else if (userAgent.includes("Opera") || userAgent.includes("OPR/")) {
      browser = "Opera";
    } else if (userAgent.includes("Trident") || userAgent.includes("MSIE")) {
      browser = "Internet Explorer";
    }

    return {
      ip: data.ip,
      browser: browser,
    };
  } catch (error) {
    console.warn("Não foi possível obter o IP do cliente:", error);
    return {
      ip: "unknown",
      browser: "unknown",
    };
  }
}
