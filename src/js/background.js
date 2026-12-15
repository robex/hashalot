const isFirefox = typeof browser !== "undefined";

function detectType(str) {
    const patterns = {
        md5: /^[a-f0-9]{32}$/i,
        sha1: /^[a-f0-9]{40}$/i,
        sha256: /^[a-f0-9]{64}$/i,
        ipv4: /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/,
        ipv6: /^(([0-9a-f]{1,4}:){7}[0-9a-f]{1,4}|(::1)|(::))$/i,
        domain: /^(?!-)[a-z0-9-]{1,63}(?<!-)(\.[a-z]{2,})+$/i
    };

    if (patterns.md5.test(str)) return "md5";
    if (patterns.sha1.test(str)) return "sha1";
    if (patterns.sha256.test(str)) return "sha256";
    if (patterns.ipv4.test(str)) return "ipv4";
    if (patterns.ipv6.test(str)) return "ipv6";

    try {
        new URL(str);
        return "url";
    } catch (_) { }

    if (patterns.domain.test(str)) return "domain";

    return "unknown";
}

async function digestMessage(message) {
    const msgUint8 = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest("SHA-256", msgUint8);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");

    return hashHex;
}

const services = {
    virustotal: {
        title: "VirusTotal",
        getUrl: async function (term, type) {
            const base = "https://www.virustotal.com/gui";

            switch (type) {
                case "ipv4":
                case "ipv6":
                    return base + "/ip-address/" + term + "/detection";
                case "domain":
                    return base + "/domain/" + term + "/detection";
                case "url":
                    let digest = await digestMessage(term);
                    return base + "/url/" + digest + "/detection";
                default:
                    return base + "/file/" + term + "/detection";
            }
        }
    },
    ipinfo: {
        title: "IPinfo",
        getUrl: (term, type) =>
            "https://ipinfo.io/" + encodeURIComponent(term)
    },
    cyberchef: {
        title: "CyberChef",
        getUrl: (term, type) => {
            const bytes = new TextEncoder().encode(term);
            const binary = Array.from(bytes, b => String.fromCharCode(b)).join("");
            return "https://gchq.github.io/CyberChef/#input=" +
                encodeURIComponent(btoa(binary));
        }
    },
    abuseipdb: {
        title: "AbuseIPDB",
        getUrl: (term, type) =>
            "https://www.abuseipdb.com/check/" + term
    },
    otx: {
        title: "AlienVault OTX",
        getUrl: function (term, type) {
            const base = "https://otx.alienvault.com/indicator";

            switch (type) {
                case "ipv4":
                case "ipv6":
                    return base + "/ip/" + term;
                case "domain":
                    return base + "/domain/" + term;
                case "url":
                    return base + "/url/" + term;
                default:
                    return base + "/file/" + term;
            }
        }
    },
    joesandbox: {
        title: "JoeSandbox",
        getUrl: (term, type) =>
            "https://www.joesandbox.com/search?q=" +
            encodeURIComponent(term)
    },
    hybridanalysis: {
        title: "Hybrid Analysis",
        getUrl: (term, type) =>
            "https://www.hybrid-analysis.com/sample/" +
            encodeURIComponent(term)
    },
    anyrun: {
        title: "ANY.RUN",
        getUrl: (term, type) =>
            "https://app.any.run/submissions"
    }
};

chrome.runtime.onInstalled.addListener(() => {
    for (const key in services) {
        const baseConfig = {
            id: key,
            title: services[key].title,
            contexts: ["selection"]
        };

        if (isFirefox) {
            baseConfig.icons = {
                "16": "icons/" + key + ".png"
            };
        }

        chrome.contextMenus.create(baseConfig);
    }
});

// handle menu click
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
    if (!info.selectionText) return;


    const term = info.selectionText.trim();
    if (!term) return;

    let termType = detectType(term);

    const service = services[info.menuItemId];
    if (!service) return;

    chrome.tabs.create({
        url: await service.getUrl(term, termType)
    });

    if (isFirefox) {
        navigator.clipboard.writeText(term);
    }
});
