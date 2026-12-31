const searchOrderMedicineInit = () => {
    const navbarSearch = document.getElementById("web_navbar_search");

    navbarSearch ? .classList.add("d-block");
    navbarSearch ? .classList.remove("d-none");
};

const searchInit = () => {
    const navbarItems = document.getElementById("web_navbar_items");
    const secondayNavbar = document.getElementById("web_seconday_navbar");

    navbarItems ? .classList.add("d-block");
    navbarItems ? .classList.remove("d-none");
    secondayNavbar ? .classList.add("secondary-navbar-init");
    secondayNavbar ? .classList.add("d-hidden");
    secondayNavbar ? .classList.remove("navbar-transition");
    secondayNavbar ? .classList.remove("d-block");
};

const constants = {
    locales: ["en", "hi", "gu"],
    deviceTypes: ["mobile", "web"],
    renderingTypes: ["isr", "csr"],
};

const removeFromPath = (path) => {
    let matchedLocale = null;
    path = path.split("?")[0];
    const query = path.split("?")[1];
    const localeRegex = new RegExp(`^/?(${constants.locales.join("|")})\\b`, "i");
    const localeMatch = path.match(localeRegex);

    if (localeMatch) {
        matchedLocale = localeMatch[1];
    }

    const regex = new RegExp(
        `\\b(${[
      ...constants.locales,
      ...constants.deviceTypes,
      ...constants.renderingTypes,
    ].join("|")})\\b`,
        "gi"
    );
    let cleanedUrl = path
        .replace(regex, "")
        .replace(/\/+/g, "/")
        .replace(/\/$/, "");
    cleanedUrl = cleanedUrl.startsWith("/") ? cleanedUrl : "/" + cleanedUrl;

    return {
        cleanedUrl,
        locale: matchedLocale,
        query
    };
};

let originalPathname = removeFromPath(window.location.pathname) ? .cleanedUrl;

const executeWebScript = () => {
    const scrollHandler = () => {
        const targetElement = document.getElementById("web_primary_search");
        const navbarSearch = document.getElementById("web_navbar_search");
        const navbarItems = document.getElementById("web_navbar_items");
        const secondayNavbar = document.getElementById("web_seconday_navbar");
        if (!targetElement) return;
        const box = targetElement.getBoundingClientRect();
        const {
            bottom
        } = box;

        const addClass = bottom <= 68;

        navbarSearch ? .classList.toggle("d-block", addClass);
        navbarSearch ? .classList.toggle("d-none", !addClass);
        if (originalPathname === "/" || originalPathname === "/home") {
            navbarItems ? .classList.toggle("d-block", !addClass);
            navbarItems ? .classList.toggle("d-none", addClass);
            secondayNavbar ? .classList.toggle("d-block", addClass);
            secondayNavbar ? .classList.toggle("navbar-transition", addClass);
            secondayNavbar ? .classList.toggle("d-hidden", !addClass);
        }
    };

    window.addEventListener("remove", scrollHandler);
    window.addEventListener("scroll", scrollHandler);
};

if (typeof window !== "undefined") {
    window.addEventListener("routeChanged", (event) => {
        const {
            pathname
        } = event ? .detail;
        originalPathname = pathname;
        if (pathname === "/" || pathname === "/home") {
            setTimeout(() => {
                searchInit();
            }, 200);
        } else if (!["/order-medicine", "/store-locator", "/compare-medicines"].includes(
                pathname
            )) {
            setTimeout(() => {
                searchOrderMedicineInit();
            }, 200);
        }
    });
}

executeWebScript();
if (originalPathname === "/" || originalPathname === "/home") {
    searchInit();
} else if (!["/order-medicine", "/store-locator", "/compare-medicines"].includes(
        originalPathname
    )) {
    searchOrderMedicineInit();
}