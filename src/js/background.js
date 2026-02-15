const isFirefox = typeof browser !== "undefined";

const services = {
    virustotal: {
        title: "VirusTotal",
        getUrl: (term) =>
            "https://www.virustotal.com/gui/file/" +
            encodeURIComponent(term) +
            "/detection"
    },
    ipinfo: {
        title: "IPinfo",
        getUrl: (term) =>
            "https://ipinfo.io/" + encodeURIComponent(term)
    },
    otx: {
        title: "AlienVault OTX",
        getUrl: (term) =>
            "https://otx.alienvault.com/indicator/file/" +
            encodeURIComponent(term)
    },
    joesandbox: {
        title: "JoeSandbox",
        getUrl: (term) =>
            "https://www.joesandbox.com/search?q=" +
            encodeURIComponent(term)
    },
    hybridanalysis: {
        title: "Hybrid Analysis",
        getUrl: (term) =>
            "https://www.hybrid-analysis.com/sample/" +
            encodeURIComponent(term)
    },
    anyrun: {
        title: "ANY.RUN",
        getUrl: (term) =>
            "https://app.any.run/submissions"
    }
};

// Create context menus when extension installs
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

// Handle menu click
chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (!info.selectionText) return;

    const term = info.selectionText.trim();
    if (!term) return;

    const service = services[info.menuItemId];
    if (!service) return;

    chrome.tabs.create({
        url: service.getUrl(term)
    });

    if (isFirefox) {
        navigator.clipboard.writeText(term);
    }
});
