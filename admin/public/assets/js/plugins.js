// Conditional library loading with correct paths
(function () {
    if (document.querySelectorAll("[toast-list]").length > 0 ||
        document.querySelectorAll("[data-choices]").length > 0 ||
        document.querySelectorAll("[data-provider]").length > 0) {

        // Load toastify from CDN
        var toastScript = document.createElement('script');
        toastScript.src = 'https://cdn.jsdelivr.net/npm/toastify-js';
        document.head.appendChild(toastScript);

        // Load choices.js with correct path
        var choicesScript = document.createElement('script');
        choicesScript.src = '/public/assets/libs/choices.js/public/assets/scripts/choices.min.js';
        document.head.appendChild(choicesScript);

        // Load flatpickr with correct path
        var flatpickrScript = document.createElement('script');
        flatpickrScript.src = '/public/assets/libs/flatpickr/flatpickr.min.js';
        document.head.appendChild(flatpickrScript);
    }
})();