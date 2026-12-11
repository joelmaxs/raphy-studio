const logos = document.querySelectorAll(".logos-aleatorias img");

// logos do hero em sequência (cada visita mostra a próxima)
if (logos.length > 0) {
    let li = 0;
    try {
        li = (parseInt(localStorage.getItem("rpLogoSeq") || "-1", 10) + 1) % logos.length;
        if (isNaN(li)) li = 0;
        localStorage.setItem("rpLogoSeq", String(li));
    } catch (e) {}
    logos[li].style.display = "block";
}

document.addEventListener("DOMContentLoaded", () => {
    const mainImage = document.querySelector(".main-image");

    if (mainImage) {
        const classes = [
            "about1",
            "about2",
            "about3",
            "about4"
        ];

        // imagens do hero do about em sequência
        let ai = 0;
        try {
            ai = (parseInt(localStorage.getItem("rpAboutSeq") || "-1", 10) + 1) % classes.length;
            if (isNaN(ai)) ai = 0;
            localStorage.setItem("rpAboutSeq", String(ai));
        } catch (e) {}

        mainImage.classList.add(classes[ai]);
    }
});

function setupGallery(images) {
    const gallery = document.querySelector(".synopsis-gallery");
    const modal = document.getElementById("image-modal");
    const modalImg = document.getElementById("modal-img");

    if (!gallery || !modal || !modalImg) {
        return;
    }

    gallery.innerHTML = "";

    if (!images || !images.length) {
        gallery.style.display = "none";
        return;
    }

    images.forEach(image => {
        const img = document.createElement("img");

        img.src = image;
        img.classList.add("gallery-img");
        img.alt = "Imagem do projeto";
        img.loading = "lazy";

        gallery.appendChild(img);
    });

    gallery.addEventListener("click", function (e) {
        if (window.innerWidth < 1366) {
            return;
        }

        if (!e.target.classList.contains("gallery-img")) {
            return;
        }

        modalImg.src = e.target.src;
        modal.style.display = "flex";
    });

    modal.addEventListener("click", function () {
        modal.style.display = "none";
        modalImg.src = "";
    });
}

function setupSliderBehavior(sliderSection) {
    const container = sliderSection.querySelector(
        ".project-slider-container"
    );

    const track = sliderSection.querySelector(
        ".project-slider-track"
    );

    if (!container || !track) {
        console.error("Estrutura do slider incompleta.");
        return;
    }

    const originalSlides = Array.from(
        track.querySelectorAll(".project-slide:not(.is-clone)")
    );

    const slideCount = originalSlides.length;

    if (slideCount === 0) {
        return;
    }

    if (slideCount === 1) {
        track.style.transform = "translateX(0)";
        return;
    }

    const fragmentBefore = document.createDocumentFragment();
    const fragmentAfter = document.createDocumentFragment();

    originalSlides.forEach(slide => {
        const cloneBefore = slide.cloneNode(true);
        cloneBefore.classList.add("is-clone");

        fragmentBefore.appendChild(cloneBefore);

        const cloneAfter = slide.cloneNode(true);
        cloneAfter.classList.add("is-clone");

        fragmentAfter.appendChild(cloneAfter);
    });

    track.insertBefore(fragmentBefore, track.firstChild);
    track.appendChild(fragmentAfter);

    let slideWidth = 0;
    let currentIndex = slideCount;
    let currentTranslate = 0;
    let prevTranslate = 0;

    let isDragging = false;
    let startX = 0;

    let autoplayTimer = null;
    let isTransitioning = false;

    const AUTOPLAY_DELAY = 3500;

    function getSlideWidth() {
        const slide = track.querySelector(".project-slide");

        if (!slide) {
            return 0;
        }

        const style = window.getComputedStyle(track);
        const gap = parseFloat(style.gap) || 0;

        return slide.getBoundingClientRect().width + gap;
    }

    function setPositionByIndex(animate = true) {
        slideWidth = getSlideWidth();

        if (!slideWidth) {
            return;
        }

        currentTranslate = -currentIndex * slideWidth;

        track.style.transition = animate
            ? "transform 0.5s ease"
            : "none";

        track.style.transform =
            `translate3d(${currentTranslate}px, 0, 0)`;

        prevTranslate = currentTranslate;
        isTransitioning = animate;
    }

    function checkLoopReset() {
        isTransitioning = false;

        if (currentIndex >= slideCount * 2) {
            currentIndex -= slideCount;
            setPositionByIndex(false);
            return;
        }

        if (currentIndex < slideCount) {
            currentIndex += slideCount;
            setPositionByIndex(false);
        }
    }

    function goToNext() {
        if (isDragging || isTransitioning) {
            return;
        }

        currentIndex++;
        setPositionByIndex(true);
    }

    function startAutoplay() {
        stopAutoplay();

        autoplayTimer = setInterval(
            goToNext,
            AUTOPLAY_DELAY
        );
    }

    function stopAutoplay() {
        if (autoplayTimer !== null) {
            clearInterval(autoplayTimer);
            autoplayTimer = null;
        }
    }

    function getPositionX(e) {
        return e.clientX;
    }

    function dragStart(e) {
        if (
            e.pointerType === "mouse" &&
            e.button !== 0
        ) {
            return;
        }

        isDragging = true;
        startX = getPositionX(e);

        stopAutoplay();

        track.style.transition = "none";
        container.classList.add("dragging");

        container.setPointerCapture?.(e.pointerId);
    }

    function dragMove(e) {
        if (!isDragging) {
            return;
        }

        const currentX = getPositionX(e);
        const diff = currentX - startX;

        currentTranslate = prevTranslate + diff;

        track.style.transform =
            `translate3d(${currentTranslate}px, 0, 0)`;
    }

    function dragEnd(e) {
        if (!isDragging) {
            return;
        }

        isDragging = false;

        container.classList.remove("dragging");

        container.releasePointerCapture?.(e.pointerId);

        const movedBy = currentTranslate - prevTranslate;

        slideWidth = getSlideWidth();

        const threshold = slideWidth * 0.15;

        if (movedBy < -threshold) {
            currentIndex++;
        } else if (movedBy > threshold) {
            currentIndex--;
        }

        setPositionByIndex(true);
        startAutoplay();
    }

    function handleResize() {
        setPositionByIndex(false);
    }

    container.addEventListener(
        "pointerdown",
        dragStart
    );

    container.addEventListener(
        "pointermove",
        dragMove
    );

    container.addEventListener(
        "pointerup",
        dragEnd
    );

    container.addEventListener(
        "pointercancel",
        dragEnd
    );

    track.addEventListener(
        "transitionend",
        checkLoopReset
    );

    window.addEventListener(
        "resize",
        handleResize
    );

    sliderSection._sliderInstance = {
        container,
        track,
        stopAutoplay,
        dragStart,
        dragMove,
        dragEnd,
        checkLoopReset,
        handleResize
    };

    sliderSection.dataset.sliderInitialized = "true";

    setPositionByIndex(false);
    startAutoplay();
}

// Textos em linhas fixas (.ln): mantém a fonte do CSS e só reduz se alguma linha não couber
(function () {
    const maxLine = (el) => { let w = 0; el.querySelectorAll(".ln").forEach((l) => { w = Math.max(w, l.scrollWidth); }); return w; };
    const shrink = (el, avail) => {
        el.style.fontSize = "";
        const base = parseFloat(getComputedStyle(el).fontSize) || 20, w = maxLine(el);
        if (w > avail && avail > 0) el.style.fontSize = Math.floor(base * avail / w * 10) / 10 + "px";
    };
    const fit = () => {
        const W = window.innerWidth;
        // home
        [["about-top-text", ".about-top", ".section-header", 40], ["about-bottom-text", ".about-bottom", ".about-btn", 70]].forEach((c) => {
            const el = document.getElementById(c[0]);
            if (!el || el.closest(".about-top-texts")) return;
            if (W < 1366) { el.style.fontSize = ""; return; }
            const box = el.closest(c[1]), side = box && box.querySelector(c[2]);
            shrink(el, (box ? box.clientWidth : el.clientWidth) - (side ? side.offsetWidth : 0) - c[3]);
        });
        // about
        const tx = document.querySelector(".about-top-texts"), box = document.querySelector(".about-top");
        if (tx && box) {
            if (W < 1024) tx.style.fontSize = "";
            else { const hd = box.querySelector(".section-header"); shrink(tx, box.clientWidth - (hd ? hd.offsetWidth : 0) - 40); }
            const bt = document.getElementById("about-bottom-text"), bb = document.querySelector(".about-bottom");
            if (bt && bb) {
                if (W < 1366) bt.style.fontSize = "";
                else { const btn = bb.querySelector(".about-btn"); shrink(bt, bb.clientWidth - (btn ? btn.offsetWidth : 0) - 90); }
            }
        }
        // projects: filtro no celular ocupa a largura de borda a borda
        const pf = document.querySelector(".projects-container-texts.pf");
        if (pf) {
            pf.style.fontSize = "";
            if (W < 768) {
                const cont = pf.parentElement, cs = getComputedStyle(cont);
                const avail = cont.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
                let w = 0; pf.querySelectorAll(".pf-i").forEach((b) => { w = Math.max(w, b.scrollWidth + parseFloat(getComputedStyle(b).marginLeft)); });
                const base = parseFloat(getComputedStyle(pf).fontSize) || 40;
                if (w > 0 && avail > 0) pf.style.fontSize = Math.floor(base * avail / w * 10) / 10 + "px";
            }
        }
    };
    let raf = 0;
    const run = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
    window.addEventListener("resize", run);
})();

// projetos da home: aparecem uma vez só ao entrar na tela (sem sumir/voltar)
(function () {
    const els = document.querySelectorAll(".pj-in");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-in")); return; }
    const io = new IntersectionObserver((ents) => {
        ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0 });
    els.forEach((e) => io.observe(e));
})();
