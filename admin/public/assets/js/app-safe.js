// Safe version of app.js with null checks
(function () {
    'use strict';

    // Function to safely query elements
    function safeQuery(selector) {
        try {
            return document.querySelector(selector);
        } catch (e) {
            console.warn('Failed to query selector:', selector, e);
            return null;
        }
    }

    function safeQueryAll(selector) {
        try {
            return document.querySelectorAll(selector);
        } catch (e) {
            console.warn('Failed to query all selector:', selector, e);
            return [];
        }
    }

    // Safe element access with null checks
    function safeElementAccess() {
        // Only execute if elements exist
        const navbarMenu = safeQuery('.navbar-menu');
        if (!navbarMenu) return;

        // Check for required elements before accessing
        const elements = {
            headerLangImg: safeQuery('#header-lang-img'),
            searchOptions: safeQuery('#search-options'),
            searchDropdown: safeQuery('#search-dropdown'),
            searchCloseOptions: safeQuery('#search-close-options'),
            topnavHamburger: safeQuery('#topnav-hamburger-icon'),
            pageTopbar: safeQuery('#page-topbar'),
            backToTop: safeQuery('#back-to-top')
        };

        // Initialize components safely
        initializeComponents(elements);
    }

    function initializeComponents(elements) {
        // Initialize Feather icons if available
        if (typeof feather !== 'undefined') {
            feather.replace();
        }

        // Initialize Waves if available
        if (typeof Waves !== 'undefined') {
            Waves.init();
        }

        // Safe scroll event listener
        if (elements.pageTopbar) {
            document.addEventListener('scroll', function () {
                try {
                    const scrollTop = document.body.scrollTop || document.documentElement.scrollTop;
                    if (scrollTop >= 50) {
                        elements.pageTopbar.classList.add('topbar-shadow');
                    } else {
                        elements.pageTopbar.classList.remove('topbar-shadow');
                    }
                } catch (e) {
                    console.warn('Scroll event error:', e);
                }
            });
        }

        // Safe back to top functionality
        if (elements.backToTop) {
            function scrollFunction() {
                try {
                    const scrollTop = document.body.scrollTop || document.documentElement.scrollTop;
                    elements.backToTop.style.display = scrollTop > 100 ? 'block' : 'none';
                } catch (e) {
                    console.warn('Back to top scroll error:', e);
                }
            }

            window.addEventListener('scroll', scrollFunction);

            elements.backToTop.addEventListener('click', function () {
                try {
                    document.body.scrollTop = 0;
                    document.documentElement.scrollTop = 0;
                } catch (e) {
                    console.warn('Back to top click error:', e);
                }
            });
        }

        // Safe hamburger menu
        if (elements.topnavHamburger) {
            elements.topnavHamburger.addEventListener('click', function () {
                try {
                    // Toggle menu functionality here
                    console.log('Hamburger menu clicked');
                } catch (e) {
                    console.warn('Hamburger menu error:', e);
                }
            });
        }

        // Safe search functionality
        if (elements.searchOptions && elements.searchDropdown && elements.searchCloseOptions) {
            elements.searchOptions.addEventListener('focus', function () {
                try {
                    if (this.value.length > 0) {
                        elements.searchDropdown.classList.add('show');
                        elements.searchCloseOptions.classList.remove('d-none');
                    } else {
                        elements.searchDropdown.classList.remove('show');
                        elements.searchCloseOptions.classList.add('d-none');
                    }
                } catch (e) {
                    console.warn('Search focus error:', e);
                }
            });

            elements.searchCloseOptions.addEventListener('click', function () {
                try {
                    elements.searchOptions.value = '';
                    elements.searchDropdown.classList.remove('show');
                    elements.searchCloseOptions.classList.add('d-none');
                } catch (e) {
                    console.warn('Search close error:', e);
                }
            });
        }
    }

    // Safe initialization
    function init() {
        try {
            safeElementAccess();
        } catch (e) {
            console.warn('App initialization error:', e);
        }
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Safe window resize handler
    window.addEventListener('resize', function () {
        try {
            // Resize handling logic
            console.log('Window resized');
        } catch (e) {
            console.warn('Resize error:', e);
        }
    });

})();

