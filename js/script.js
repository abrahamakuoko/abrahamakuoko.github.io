/* ===================================================== */
/* ABRAHAM AKUOKO — PERSONAL ACADEMIC WEBSITE            */
/* SHARED JAVASCRIPT FUNCTIONALITY                       */
/* ===================================================== */


/* ===================================================== */
/* 1. LIGHT AND DARK MODE                                */
/* ===================================================== */


// Identify the root HTML element

const root = document.documentElement;


// Identify the visitor's preferred system theme

const systemTheme = window.matchMedia(
    "(prefers-color-scheme: dark)"
);


// Retrieve previously saved theme preference

let choice = null;


try {

    choice = localStorage.getItem("akuoko-theme");

} catch {}


// Apply the appropriate theme

function applyTheme() {

    root.dataset.theme =
        choice || (systemTheme.matches ? "dark" : "light");

}


// Initialize the theme

applyTheme();


// Identify the theme toggle button

const toggle = document.querySelector("#theme");


// Update theme and accessibility information

function refreshTheme() {

    applyTheme();

    if (!toggle) return;

    const next =
        root.dataset.theme === "dark"
            ? "light"
            : "dark";

    toggle.title = "Switch to " + next + " mode";

    toggle.setAttribute(
        "aria-label",
        toggle.title
    );

}


// Activate the theme toggle if it exists

if (toggle) {

    toggle.addEventListener("click", () => {

        choice =
            root.dataset.theme === "dark"
                ? "light"
                : "dark";


        // Save the visitor's theme preference

        try {

            localStorage.setItem(
                "akuoko-theme",
                choice
            );

        } catch {}


        refreshTheme();

    });


    // Display the toggle button

    toggle.hidden = false;

}


// Respond to changes in the device theme

systemTheme.addEventListener("change", refreshTheme);


// Apply the current theme

refreshTheme();



/* ===================================================== */
/* 2. INTERACTIVE PUBLICATION FILTERING                  */
/* ===================================================== */


// Identify publication page elements

const filters = document.querySelector("#filters");

const works = document.querySelector("#works");

const count = document.querySelector("#count");


// Execute filtering only when these elements exist

if (filters && works && count) {


    // Select publication filter buttons

    const buttons = filters.querySelectorAll("button");


    // Select all publication entries

    const entries = works.querySelectorAll(":scope > li");


    // Function to filter publications

    function showEntries(category) {

        let visible = 0;


        // Loop through all publications

        for (const entry of entries) {

            const matches =
                category === "all" ||
                entry.dataset.type === category;


            // Hide entries that do not match

            entry.hidden = !matches;


            // Count visible publications

            if (matches) {

                visible++;

            }

        }


        // Highlight the selected filter button

        for (const button of buttons) {

            button.setAttribute(
                "aria-pressed",
                button.dataset.filter === category
            );

        }


        // Display a message for empty categories

        count.classList.toggle(
            "empty",
            visible === 0
        );


        count.textContent = visible === 0

            ? "No entries have been added to this category yet."

            : visible + " of " +
              entries.length + " entries";

    }


    // Activate the publication filter buttons

    for (const button of buttons) {

        button.addEventListener("click", () => {

            showEntries(button.dataset.filter);

        });

    }


    // Display the publication filters

    filters.hidden = false;


    // Display all publications by default

    showEntries("all");


    // Restore an entry hidden by a filter

    window.addEventListener("hashchange", () => {

        const target = document.getElementById(
            location.hash.slice(1)
        );

        if (target && target.hidden && works.contains(target)) {

            showEntries("all");

            target.scrollIntoView();

        }

    });

}
/* ===================================================== */
/* DOMEABRA PHOTO CAROUSEL                              */
/* ===================================================== */

document.querySelectorAll(".story-carousel").forEach((carousel) => {


    /* ================================================= */
    /* 1. SELECT CAROUSEL ELEMENTS                       */
    /* ================================================= */

    const slides = carousel.querySelectorAll(".carousel-slide");

    const previousButton = carousel.querySelector(".carousel-prev");

    const nextButton = carousel.querySelector(".carousel-next");

    const dotsContainer = carousel.querySelector(".carousel-dots");

    const toggleButton = carousel.querySelector(".carousel-toggle");

    const carouselWindow = carousel.querySelector(".carousel-window");

    const details = carousel.closest("details");


    /* Stop if there are no photographs */

    if (slides.length === 0) return;


    /* ================================================= */
    /* 2. SLIDESHOW SETTINGS                            */
    /* ================================================= */

    let currentSlide = 0;

    let timer = null;

    let isHovering = false;

    let isPlaying = !window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;


    /* Change photographs every 5 seconds */

    const slideDuration = 5000;


    /* ================================================= */
    /* 3. CREATE NAVIGATION DOTS                        */
    /* ================================================= */

    slides.forEach((slide, index) => {

        const dot = document.createElement("button");

        dot.type = "button";

        dot.classList.add("carousel-dot");

        dot.setAttribute(
            "aria-label",
            `Show photograph ${index + 1}`
        );


        /* Display photograph when dot is clicked */

        dot.addEventListener("click", () => {

            showSlide(index);

            startSlideshow();

        });


        dotsContainer.appendChild(dot);

    });


    const dots = dotsContainer.querySelectorAll(".carousel-dot");


    /* ================================================= */
    /* 4. DISPLAY SELECTED PHOTOGRAPH                    */
    /* ================================================= */

    function showSlide(index) {

        currentSlide = (index + slides.length) % slides.length;


        /* Update photographs */

        slides.forEach((slide, i) => {

            const isActive = i === currentSlide;

            slide.classList.toggle("active", isActive);

            slide.setAttribute(
                "aria-hidden",
                String(!isActive)
            );

        });


        /* Update navigation dots */

        dots.forEach((dot, i) => {

            const isActive = i === currentSlide;

            dot.classList.toggle("active", isActive);

            dot.setAttribute(
                "aria-pressed",
                String(isActive)
            );

        });

    }


    /* ================================================= */
    /* 5. PREVIOUS PHOTOGRAPH                           */
    /* ================================================= */

    previousButton.addEventListener("click", () => {

        showSlide(currentSlide - 1);

        startSlideshow();

    });


    /* ================================================= */
    /* 6. NEXT PHOTOGRAPH                               */
    /* ================================================= */

    nextButton.addEventListener("click", () => {

        showSlide(currentSlide + 1);

        startSlideshow();

    });


    /* ================================================= */
    /* 7. AUTOMATIC SLIDESHOW                           */
    /* ================================================= */

    function startSlideshow() {

        stopSlideshow();


        /* Check whether slideshow should run */

        if (
            !isPlaying ||
            isHovering ||
            document.hidden ||
            slides.length < 2 ||
            (details && !details.open)
        ) {
            return;
        }


        /* Advance to next photograph */

        timer = setInterval(() => {

            showSlide(currentSlide + 1);

        }, slideDuration);

    }


    /* Stop automatic slideshow */

    function stopSlideshow() {

        clearInterval(timer);

        timer = null;

    }


    /* ================================================= */
    /* 8. PLAY AND PAUSE BUTTON                         */
    /* ================================================= */

    function updateToggleButton() {

        toggleButton.textContent = isPlaying ? "❚❚" : "▶";

        toggleButton.setAttribute(
            "aria-label",
            isPlaying ? "Pause slideshow" : "Play slideshow"
        );

    }


    toggleButton.addEventListener("click", () => {

        isPlaying = !isPlaying;

        updateToggleButton();

        startSlideshow();

    });


    /* ================================================= */
    /* 9. PAUSE WHEN MOUSE IS OVER PHOTOGRAPH            */
    /* ================================================= */

    carouselWindow.addEventListener("mouseenter", () => {

        isHovering = true;

        stopSlideshow();

    });


    carouselWindow.addEventListener("mouseleave", () => {

        isHovering = false;

        startSlideshow();

    });


    /* ================================================= */
    /* 10. KEYBOARD NAVIGATION                          */
    /* ================================================= */

    carousel.addEventListener("keydown", (event) => {

        if (event.key === "ArrowLeft") {

            event.preventDefault();

            showSlide(currentSlide - 1);

            startSlideshow();

        }


        if (event.key === "ArrowRight") {

            event.preventDefault();

            showSlide(currentSlide + 1);

            startSlideshow();

        }

    });


    /* Pause automatic movement during keyboard navigation */

    carousel.addEventListener("focusin", (event) => {

        if (event.target.matches(":focus-visible")) {

            isPlaying = false;

            updateToggleButton();

            stopSlideshow();

        }

    });


    /* ================================================= */
    /* 11. PERSONAL STORY EXPANSION                     */
    /* ================================================= */

    /* Only run when the personal story is expanded */

    if (details) {

        details.addEventListener("toggle", () => {

            startSlideshow();

        });

    }


    /* ================================================= */
    /* 12. PAUSE WHEN BROWSER TAB IS INACTIVE           */
    /* ================================================= */

    document.addEventListener("visibilitychange", () => {

        startSlideshow();

    });


    /* ================================================= */
    /* 13. INITIALIZE CAROUSEL                          */
    /* ================================================= */

    showSlide(0);

    updateToggleButton();

    startSlideshow();


});
/* ===================================================== */
/* RESEARCH AREA VIDEOS — HOVER TO PLAY                 */
/* ===================================================== */

document.querySelectorAll("#research .research-card")
    .forEach((card) => {


        /* ============================================= */
        /* 1. SELECT RESEARCH VIDEO                     */
        /* ============================================= */

        const video = card.querySelector(".research-video");


        /* Ignore cards containing photographs */

        if (!video) return;


        /* ============================================= */
        /* 2. VIDEO SETTINGS                            */
        /* ============================================= */

        video.muted = true;

        video.loop = true;

        video.playsInline = true;


        /* Detect devices that support hovering */

        const canHover = window.matchMedia(
            "(hover: hover) and (pointer: fine)"
        ).matches;


        /* Respect reduced-motion preferences */

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;


        /* ============================================= */
        /* 3. MOBILE AND TOUCHSCREEN DEVICES            */
        /* ============================================= */

        if (!canHover || reducedMotion) {

            video.controls = true;

            return;

        }


        /* ============================================= */
        /* 4. DESKTOP VIDEO PLAYBACK                    */
        /* ============================================= */

        video.controls = false;


        /* Allow keyboard access */

        video.tabIndex = 0;


        /* Play video when cursor enters card */

        card.addEventListener("mouseenter", () => {

            video.muted = true;

            video.play().catch(() => {

                video.controls = true;

            });

        });


        /* Stop video when cursor leaves card */

        card.addEventListener("mouseleave", () => {

            video.pause();

            video.currentTime = 0;

        });


        /* ============================================= */
        /* 5. KEYBOARD ACCESSIBILITY                     */
        /* ============================================= */

        video.addEventListener("focus", () => {

            if (video.matches(":focus-visible")) {

                video.controls = true;

            }

        });


        video.addEventListener("blur", () => {

            video.pause();

            video.currentTime = 0;

            video.controls = false;

        });


        /* ============================================= */
        /* 6. PAUSE VIDEO WHEN BROWSER TAB IS INACTIVE  */
        /* ============================================= */

        document.addEventListener("visibilitychange", () => {

            if (document.hidden) {

                video.pause();

            }

        });

    });
    /* ===================================================== */
/* GALLERY — PHOTOGRAPH COLLECTIONS AND LIGHTBOX        */
/* ===================================================== */

(() => {


    /* ================================================= */
    /* 1. CHECK WHETHER GALLERY PAGE IS OPEN             */
    /* ================================================= */

    const lightbox =
        document.getElementById("gallery-lightbox");


    /* Stop on other website pages */

    if (!lightbox) return;


    /* ================================================= */
    /* 2. PHOTOGRAPH COLLECTIONS                         */
    /* ================================================= */


    const galleryData = {


        /* ============================================= */
        /* 2026 PHOTOGRAPHS                              */
        /* ============================================= */

        2026: [


            /* Photograph 1 */

            {
                file: "26-1.JPG",
                caption: "The 2026 Miranda Lab with a Zasso representative."
            },


            /* Photograph 2 */

            {
                file: "26-2.jpeg",
                caption: "Apple blossom."
            },


            /* Photograph 3 */

            {
                file: "26-4.jpeg",
                caption: "San Francisco, CA."
            },


            /* Photograph 4 */

            {
                file: "26-5.jpeg",
                caption: "More from San Francisco."
            },

            /* Photograph 5 */

            {
                file: "26-6.jpeg",
                caption: "I love San Francisco."
            },
            /* Photograph 6 */

            {
                file: "26-7.JPG",
                caption: "New Jersey."
            },
            /* Photograph 7 */

            {
                file: "26-8.JPG",
                caption: "New York."
            },
            /* Photograph 8b */

            {
                file: "26-8b.jpeg",
                caption: "Apple Harvest."
            },
            /* Photograph 9 */

            {
                file: "26-9.JPG",
                caption: "New Haven, CT."
            },
            /* Photograph 10 */

            {
                file: "26-10.jpeg",
                caption: "More Apple Harvest."
            },
            /* Photograph 11 */

            {
                file: "26-11.jpeg",
                caption: "More 2026 Apple Harvest."
            },
            /* Photograph 12 */

            {
                file: "26-12.jpeg",
                caption: "Fire from electrical weeding on dried vegetation."
            }


        ],


        /* ============================================= */
        /* 2025 PHOTOGRAPHS                              */
        /* ============================================= */

        2025: [


            /* Photograph 1 */

            {
                file: "25-1.JPG",
                caption: "M.S. defense."
            },


            /* Photograph 2 */

            {
                file: "25-2.JPG",
                caption: "M.S. Graduation Photo."
            },


            /* Photograph 3 */

            {
                file: "25-3.jpeg",
                caption: "Field day 25."
            },


            /* Photograph 4 */

            {
                file: "25-4.jpeg",
                caption: "Post M.S. defense celebration."
            },

            /* Photograph 5 */

            {
                file: "25-5.JPG",
                caption: "25 Field at Nebraska."
            },

            /* Photograph 6 */

            {
                file: "25-6.JPG",
                caption: "Aftermath of hail storm in western Nebraska."
            },

            /* Photograph 7 */

            {
                file: "25-7.jpeg",
                caption: "More destruction from hail storm in western Nebraska."
            },

            /* Photograph 8 */

            {
                file: "25-8.JPG",
                caption: "Carhenge, Alliance, NE."
            },

            /* Photograph 9 */

            {
                file: "25-9.JPG",
                caption: "More from Carhenge, Alliance, NE."
            },

            /* Photograph 10 */

            {
                file: "25-10.JPG",
                caption: "More from Carhenge, Alliance, NE."
            },

            /* Photograph 11 */

            {
                file: "25-11.JPG",
                caption: "More from Carhenge, Alliance, NE."
            },

            /* Photograph 13 */

            {
                file: "25-13.JPG",
                caption: "More from Carhenge, Alliance, NE."
            },

            /* Photograph 14 */

            {
                file: "25-14.jpeg",
                caption: "Dry edible bean harvest, Nebraska."
            },


        ],


        /* ============================================= */
        /* 2024 PHOTOGRAPHS                              */
        /* ============================================= */

        2024: [


            /* Photograph 1 */

            {
                file: "24-1.jpeg",
                caption: "My first conference presentation, Denver, CO."
            },


            /* Photograph 2 */

            {
                file: "24-2.jpeg",
                caption: "My first Extension talk, Scottsbluff, NE."
            },


            /* Photograph 3 */

            {
                file: "24-3.JPG",
                caption: "The Scottsbluff Monument, Scottsbluff, NE."
            },


            /* Photograph 4 */

            {
                file: "24-4.JPG",
                caption: "More from Scottsbluff Monument, Scottsbluff, NE."
            },
            
            /* Photograph 5 */

            {
                file: "24-5.JPG",
                caption: "Hot air balloon, Scottsbluff, NE."
            },

            /* Photograph 6 */

            {
                file: "24-6.jpeg",
                caption: "Omaha's Henry Doorly Zoo, Omaha, NE."
            },


        ]


    };


    /* ================================================= */
    /* 3. SELECT LIGHTBOX ELEMENTS                      */
    /* ================================================= */

    const lightboxImage =
        document.getElementById("lightbox-image");


    const lightboxCaption =
        document.getElementById("lightbox-caption");


    const counter =
        document.getElementById("lightbox-counter");


    const closeButton =
        document.getElementById("lightbox-close");


    const previousButton =
        document.getElementById("lightbox-prev");


    const nextButton =
        document.getElementById("lightbox-next");


    /* Current photograph information */

    let currentIndex = 0;

    const allPhotos = [];


    /* ================================================= */
    /* 4. ARRANGE PHOTOGRAPHS FROM NEWEST TO OLDEST     */
    /* ================================================= */

    const years = Object.keys(galleryData)
        .sort((a, b) => Number(b) - Number(a));


    /* ================================================= */
    /* 5. GENERATE PHOTOGRAPH TILES                     */
    /* ================================================= */

    years.forEach((year) => {


        const grid =
            document.getElementById("photos-" + year);


        if (!grid) return;


        const photos = galleryData[year];


        /* Generate photographs for each year */

        photos.forEach((photo, index) => {


            /* Photograph file path */

            const imagePath =
                "gallery/" +
                year +
                "/" +
                encodeURIComponent(photo.file);


            const photoIndex = allPhotos.length;


            /* Store photograph information */

            allPhotos.push({

                src: imagePath,

                caption: photo.caption,

                year: year,

                position: index + 1,

                total: photos.length

            });


            /* Create clickable photograph tile */

            const tile =
                document.createElement("button");


            tile.className = "gallery-tile";

            tile.type = "button";


            tile.setAttribute(
                "aria-label",
                "Enlarge photograph: " +
                (photo.caption || year + " photograph " + (index + 1))
            );


            /* Create photograph */

            const image =
                document.createElement("img");


            image.src = imagePath;


            image.alt =
                photo.caption ||
                year + " photograph " + (index + 1);


            image.loading = "lazy";

            image.decoding = "async";


            /* Report missing photographs */

            image.addEventListener("error", () => {

                console.warn(
                    "Gallery photograph could not be loaded:",
                    imagePath
                );

            });


            /* Insert photograph into tile */

            tile.appendChild(image);


            /* Open photograph when clicked */

            tile.addEventListener("click", () => {

                openLightbox(photoIndex);

            });


            /* Insert tile into year grid */

            grid.appendChild(tile);


        });


    });


    /* ================================================= */
    /* 6. DISPLAY ENLARGED PHOTOGRAPH                   */
    /* ================================================= */

    function displayPhoto(index) {


        if (allPhotos.length === 0) return;


        /* Loop through photographs */

        currentIndex =
            (index + allPhotos.length) %
            allPhotos.length;


        const photo = allPhotos[currentIndex];


        /* Display original photograph */

        lightboxImage.src = photo.src;


        lightboxImage.alt =
            photo.caption ||
            photo.year + " photograph " + photo.position;


        /* Display photograph caption */

        lightboxCaption.textContent = photo.caption;


        /* Hide empty captions */

        lightboxCaption.hidden = !photo.caption;


        /* Display year and photograph counter */

        counter.textContent =
            photo.year +
            "  ·  " +
            photo.position +
            " / " +
            photo.total;


        /* Hide arrows if only one photograph exists */

        previousButton.hidden = allPhotos.length < 2;

        nextButton.hidden = allPhotos.length < 2;


    }


    /* ================================================= */
    /* 7. OPEN LIGHTBOX                                 */
    /* ================================================= */

    function openLightbox(index) {


        displayPhoto(index);


        lightbox.showModal();


        /* Prevent background scrolling */

        document.body.classList.add(
            "lightbox-open"
        );


    }


    /* ================================================= */
    /* 8. CLOSE LIGHTBOX                                */
    /* ================================================= */

    function closeLightbox() {

        lightbox.close();

    }


    /* Close button */

    closeButton.addEventListener(
        "click",
        closeLightbox
    );


    /* Restore background scrolling */

    lightbox.addEventListener("close", () => {

        document.body.classList.remove(
            "lightbox-open"
        );


        lightboxImage.removeAttribute("src");

    });


    /* Close when clicking the dark background */

    lightbox.addEventListener("click", (event) => {

        if (event.target === lightbox) {

            closeLightbox();

        }

    });


    /* ================================================= */
    /* 9. PREVIOUS PHOTOGRAPH                           */
    /* ================================================= */

    previousButton.addEventListener("click", () => {

        displayPhoto(currentIndex - 1);

    });


    /* ================================================= */
    /* 10. NEXT PHOTOGRAPH                              */
    /* ================================================= */

    nextButton.addEventListener("click", () => {

        displayPhoto(currentIndex + 1);

    });


    /* ================================================= */
    /* 11. KEYBOARD NAVIGATION                          */
    /* ================================================= */

    lightbox.addEventListener("keydown", (event) => {


        /* Previous photograph */

        if (event.key === "ArrowLeft") {

            event.preventDefault();

            displayPhoto(currentIndex - 1);

        }


        /* Next photograph */

        if (event.key === "ArrowRight") {

            event.preventDefault();

            displayPhoto(currentIndex + 1);

        }


        /* Escape is handled by the native dialog */


    });


    /* ================================================= */
    /* 12. MOBILE SWIPE NAVIGATION                      */
    /* ================================================= */

    let touchStartX = 0;

    let touchStartY = 0;

    let trackingSwipe = false;


    /* Detect beginning of swipe */

    lightboxImage.addEventListener("touchstart", (event) => {


        trackingSwipe = event.touches.length === 1;


        if (!trackingSwipe) return;


        touchStartX = event.touches[0].clientX;

        touchStartY = event.touches[0].clientY;


    }, { passive: true });


    /* Detect end of swipe */

    lightboxImage.addEventListener("touchend", (event) => {


        if (!trackingSwipe) return;


        trackingSwipe = false;


        const touchEndX =
            event.changedTouches[0].clientX;


        const touchEndY =
            event.changedTouches[0].clientY;


        const differenceX = touchStartX - touchEndX;

        const differenceY = touchStartY - touchEndY;


        /* Ignore short or vertical gestures */

        if (

            Math.abs(differenceX) < 50 ||

            Math.abs(differenceX) <= Math.abs(differenceY)

        ) {

            return;

        }


        /* Swipe left */

        if (differenceX > 0) {

            displayPhoto(currentIndex + 1);

        }


        /* Swipe right */

        else {

            displayPhoto(currentIndex - 1);

        }


    }, { passive: true });


    /* Cancel interrupted gestures */

    lightboxImage.addEventListener("touchcancel", () => {

        trackingSwipe = false;

    });


})();