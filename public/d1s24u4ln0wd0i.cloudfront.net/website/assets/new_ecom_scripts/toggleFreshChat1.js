const freshChatVisiblePages = [
    "/",
    "/order-medicine",
    "/store-locator",
    "/know-generic-medicine",
    "/download-app",
    "/about-us",
];

const toggleFreshChat = (operation = "REMOVE") => {
    try {
        if (operation === "REMOVE") {
            window.fcWidget ? .hide();
            window.fcWidget.on("widget:closed", function() {
                onRouteChange();
            });
        } else if (operation === "ADD") {
            window.fcWidget ? .show();
        }
    } catch (err) {}
};

function onRouteChange() {

}

if (typeof window !== "undefined") {
    window.addEventListener("routeChanged", (event) => {
        const {
            pathname
        } = event ? .detail;
        if (freshChatVisiblePages.includes(pathname)) {
            toggleFreshChat("ADD");
        } else if (!freshChatVisiblePages.includes(pathname)) {
            toggleFreshChat("REMOVE");
        }
    });
}

function waitForFcWidget(callback) {
    if (window.fcWidget) {
        callback();
    } else {
        setTimeout(() => waitForFcWidget(callback), 500);
    }
}

waitForFcWidget(() => {
    window.fcWidget.on("widget:loaded", function() {
        if (freshChatVisiblePages.includes(window.location.pathname)) {
            toggleFreshChat("ADD");
        } else if (!freshChatVisiblePages.includes(window.location.pathname)) {
            toggleFreshChat("REMOVE");
        }
    });
});